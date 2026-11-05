import type { Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { healCases } from './caseHealth';
import { num, one, q, tx, type Queryable } from './db';
import { bad, forbidden } from './errors';
import { setSetting } from './settings';
import { MAX_MUTATION_POWER, MIN_MUTATION_POWER, MUTATIONS, MUTATION_IDS, isMutation, readMutationPower, type MutationId, type MutationPower } from '../shared/mutations';

/**
 * Mutated brainrots on the server (shared/mutations.ts): the 15 copies of every regular brainrot are catalog rows
 * (`base_id`, `mutation`, `price_manual`), so cases, inventories, upgrades, sales and history treat them like any
 * brainrot. This file keeps them in step with their base: created with it, renamed / re-priced / re-pictured with it
 * (only where the admin didn't set their own), deleted with it.
 */

/** Base × multiplier with the rounding of `mutantPrice`: whole coins from 100 B, cents below, never zero. */
const priceSql = (expr: string) => `(CASE WHEN ${expr} >= 100 THEN round(${expr}) ELSE greatest(0.01, round(${expr}, 2)) END)`;

export async function mutationPower(c?: Queryable): Promise<MutationPower> {
  const sql = `SELECT value FROM settings WHERE key = 'mutation_power'`;
  const row = c ? (await c.query<{ value: unknown }>(sql)).rows[0] : await one<{ value: unknown }>(sql);
  return readMutationPower(row?.value);
}

/** The 15 mutations as three parallel arrays for `unnest` (id, label, the admin's correction). */
function table(power: MutationPower) {
  return [MUTATIONS.map((m) => m.id), MUTATIONS.map((m) => m.label), MUTATIONS.map((m) => power[m.id])] as const;
}

/** A copy's automatic price in SQL: base × the market curve at the base's price (`mutation_mult`) × the correction. */
const autoPriceSql = (base: string, mutation: string, power: string) => priceSql(`${base} * mutation_mult(${mutation}, ${base}) * ${power}`);

/** Copies for regular brainrots that don't have them yet (a new brainrot; any gap). Existing copies stay as they are. */
export async function createMutants(c: Queryable, baseIds: string[]): Promise<number> {
  if (!baseIds.length) return 0;
  const [ids, labels, mults] = table(await mutationPower(c));
  const r = await c.query(
    `INSERT INTO brainrots (id, name, price, image, status, withdrawable, kind, base_id, mutation)
     SELECT b.id || '--' || m.id, m.label || ' ' || b.name, ${autoPriceSql('b.price', 'm.id', 'm.mult')}, b.image, b.status, false, 'brainrot', b.id, m.id
     FROM brainrots b CROSS JOIN unnest($2::text[], $3::text[], $4::numeric[]) AS m (id, label, mult)
     WHERE b.id = ANY($1::text[]) AND b.base_id IS NULL AND b.kind = 'brainrot' AND b.status <> 'deleted' AND NOT b.no_mutations
     ON CONFLICT (id) DO UPDATE SET status = EXCLUDED.status, name = EXCLUDED.name, price = EXCLUDED.price, price_manual = false, updated_at = now()
       WHERE brainrots.status = 'deleted'`,
    [baseIds, ids, labels, mults],
  );
  return r.rowCount ?? 0;
}

export interface BaseBefore {
  name: string;
  image: string;
  status: string;
}

/**
 * After a regular brainrot was edited: its copies follow. The price only where it isn't hand-set; the name, the
 * picture and the status only where they still were the base's (an admin's own name, photo or status for one copy
 * stays).
 */
export async function syncMutants(c: Queryable, baseId: string, before: BaseBefore): Promise<number> {
  const [ids, labels, mults] = table(await mutationPower(c));
  const r = await c.query(
    `UPDATE brainrots m SET
       price = CASE WHEN m.price_manual THEN m.price ELSE ${autoPriceSql('b.price', 'x.id', 'x.mult')} END,
       name = CASE WHEN m.name = x.label || ' ' || $5 THEN x.label || ' ' || b.name ELSE m.name END,
       image = CASE WHEN m.image = $6 THEN b.image ELSE m.image END,
       status = CASE WHEN m.status = $7 THEN b.status ELSE m.status END,
       updated_at = now()
     FROM brainrots b, unnest($2::text[], $3::text[], $4::numeric[]) AS x (id, label, mult)
     WHERE b.id = $1 AND m.base_id = b.id AND m.mutation = x.id AND m.status <> 'deleted'
       AND (m.price IS DISTINCT FROM (CASE WHEN m.price_manual THEN m.price ELSE ${autoPriceSql('b.price', 'x.id', 'x.mult')} END)
         OR m.name = x.label || ' ' || $5 AND $5 <> b.name
         OR m.image = $6 AND $6 <> b.image
         OR m.status = $7 AND $7 <> b.status)`,
    [baseId, ids, labels, mults, before.name, before.image, before.status],
  );
  return r.rowCount ?? 0;
}

/** A copy back on its multiplier («Вернуть авто-цену»). */
export async function autoPriceMutant(c: Queryable, id: string): Promise<boolean> {
  const power = await mutationPower(c);
  const { rows } = await c.query<{ mutation: string }>(`SELECT mutation FROM brainrots WHERE id = $1 AND base_id IS NOT NULL`, [id]);
  const mutation = rows[0]?.mutation;
  if (!isMutation(mutation)) return false;
  await c.query(
    `UPDATE brainrots m SET price = ${autoPriceSql('b.price', 'm.mutation', '$2::numeric')}, price_manual = false, updated_at = now()
     FROM brainrots b WHERE m.id = $1 AND b.id = m.base_id`,
    [id, power[mutation]],
  );
  return true;
}

/** The base is deleted: so are its copies (players keep theirs — soft delete), and they leave every case. */
export async function deleteMutants(c: Queryable, baseId: string): Promise<number> {
  const { rows } = await c.query<{ id: string }>(
    `UPDATE brainrots SET status = 'deleted', updated_at = now() WHERE base_id = $1 AND status <> 'deleted' RETURNING id`,
    [baseId],
  );
  if (rows.length) await c.query('DELETE FROM case_items WHERE brainrot_id = ANY($1::text[])', [rows.map((r) => r.id)]);
  return rows.length;
}

// ---------- Admin «Мутационные брейнроты» ----------

/** The 15 sections: multiplier and how many copies there are, are on and are in cases / with players. */
export async function adminMutations() {
  await ensureSchema();
  const [power, rows] = await Promise.all([
    mutationPower(),
    q<{ mutation: string; total: string; active: string; in_stock: string; manual: string }>(
      `SELECT mutation, count(*) AS total, count(*) FILTER (WHERE status = 'active') AS active,
              count(*) FILTER (WHERE withdrawable) AS in_stock, count(*) FILTER (WHERE price_manual) AS manual
       FROM brainrots WHERE base_id IS NOT NULL AND status <> 'deleted' GROUP BY mutation`,
    ),
  ]);
  const by = new Map(rows.map((r) => [r.mutation, r]));
  return MUTATIONS.map((m) => {
    const r = by.get(m.id);
    return {
      id: m.id,
      label: m.label,
      power: power[m.id],
      // The market multiplier on a cheap, a middle and a dear brainrot (×1.45 → ×2.85 → ×5.25 for Lava).
      curve: m.curve.map((x) => Math.round(x * power[m.id] * 100) / 100),
      total: num(r?.total), active: num(r?.active), inStock: num(r?.in_stock), manual: num(r?.manual) };
  });
}

/** One section: its copies with the same usage counters as the regular catalog. */
export async function adminMutants(mutationParam: string) {
  if (!isMutation(mutationParam)) throw bad('invalid', 'Нет такой мутации');
  await ensureSchema();
  const rows = await q<{
    id: string;
    name: string;
    price: string;
    image: string;
    status: 'active' | 'hidden' | 'disabled';
    withdrawable: boolean;
    base_id: string;
    price_manual: boolean;
    base_name: string;
    base_price: string;
    owned: string;
    in_cases: string;
  }>(
    `SELECT b.id, b.name, b.price, b.image, b.status, b.withdrawable, b.base_id, b.price_manual,
            p.name AS base_name, p.price AS base_price,
            (SELECT count(*) FROM inventory i WHERE i.brainrot_id = b.id) AS owned,
            (SELECT count(*) FROM case_items ci WHERE ci.brainrot_id = b.id) AS in_cases
     FROM brainrots b JOIN brainrots p ON p.id = b.base_id
     WHERE b.mutation = $1 AND b.status <> 'deleted' ORDER BY b.price, b.name`,
    [mutationParam],
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    price: num(r.price),
    image: r.image,
    status: r.status,
    withdrawable: r.withdrawable,
    kind: 'brainrot' as const,
    base: r.base_id,
    mutation: mutationParam as MutationId,
    priceManual: r.price_manual,
    baseName: r.base_name,
    basePrice: num(r.base_price),
    owned: num(r.owned),
    inCases: num(r.in_cases),
  }));
}

/** A new correction for a mutation (1 = the market curve): every copy with an automatic price is re-priced, then the cases heal. */
export async function setMutationPower(admin: Viewer, mutationParam: string, body: Record<string, unknown>) {
  if (!admin.isAdmin) throw forbidden('Только для админов');
  if (!isMutation(mutationParam)) throw bad('invalid', 'Нет такой мутации');
  const raw = Number(String(body.power ?? body.mult ?? '').replace(',', '.'));
  if (!Number.isFinite(raw) || raw < MIN_MUTATION_POWER || raw > MAX_MUTATION_POWER) {
    throw bad('invalid', `Поправка — от ${MIN_MUTATION_POWER} до ${MAX_MUTATION_POWER}`);
  }
  const value = Math.round(raw * 1000) / 1000;
  const repriced = await tx(async (c) => {
    const power = { ...(await mutationPower(c)), [mutationParam]: value };
    await setSetting(c, 'mutation_power', Object.fromEntries(MUTATION_IDS.map((id) => [id, power[id]])));
    const r = await c.query(
      `UPDATE brainrots m SET price = ${autoPriceSql('b.price', 'm.mutation', '$2::numeric')}, updated_at = now()
       FROM brainrots b WHERE m.base_id = b.id AND m.mutation = $1 AND NOT m.price_manual AND m.status <> 'deleted'`,
      [mutationParam, value],
    );
    await c.query('INSERT INTO admin_log (admin_id, action, details) VALUES ($1, $2, $3::jsonb)', [
      admin.id,
      'mutation_power',
      JSON.stringify({ mutation: mutationParam, power: value, repriced: r.rowCount ?? 0 }),
    ]);
    return r.rowCount ?? 0;
  });
  const healed = await healCases({ adminId: admin.id });
  return { ok: true, power: value, repriced, healed };
}

/** Copies for every regular brainrot that lacks some (after a config load, a restore…). */
export async function fillMutants(admin: Viewer) {
  if (!admin.isAdmin) throw forbidden('Только для админов');
  return tx(async (c) => {
    const { rows } = await c.query<{ id: string }>(`SELECT id FROM brainrots WHERE base_id IS NULL AND kind = 'brainrot' AND status <> 'deleted' AND NOT no_mutations`);
    const created = await createMutants(c, rows.map((r) => r.id));
    await c.query('INSERT INTO admin_log (admin_id, action, details) VALUES ($1, $2, $3::jsonb)', [admin.id, 'mutants_fill', JSON.stringify({ created })]);
    return { created };
  });
}
