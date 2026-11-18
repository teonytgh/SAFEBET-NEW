import { solveCaseChances } from '../shared/cases';
import { num, tx } from './db';
import { broadcast } from './live';
import { setSetting } from './settings';

/**
 * One-off (2026-11-06, the owner: «во всех кейсах Garama and Madundung замени на Cash Or Card, шансы вообще не
 * трогай»). In every case holding FROM, the item becomes TO with the very chance it had:
 * - same price, TO not in the case yet, the case's chances come from prices → just the id changes (every chance is
 *   computed from the same prices, so none moves);
 * - otherwise every item of that case gets its current chance written down as a hand-set one (`fixed_chance`), then the
 *   row moves to TO (if TO is already there, the two chances are added on TO's row). The case keeps exactly the odds it
 *   had; a floating-price case is only re-labelled (its chances belong to several prices).
 * Runs once from the tick (setting `case_swap_garama`), under an advisory lock.
 */
const FROM = 'garama-and-madundung';
const TO = 'cash-or-card';
const KEY = 'case_swap_garama';

export async function swapGaramaForCash(): Promise<number | null> {
  const n = await tx(async (c) => {
    const { rows: lock } = await c.query<{ ok: boolean }>('SELECT pg_try_advisory_xact_lock(4207014) AS ok');
    if (!lock[0]?.ok) return null;
    if ((await c.query(`SELECT 1 FROM settings WHERE key = $1`, [KEY])).rows.length) return null;
    const { rows: to } = await c.query<{ price: string }>(`SELECT price FROM brainrots WHERE id = $1`, [TO]);
    if (!to[0]) {
      await setSetting(c, KEY as never, { at: Date.now(), skipped: 'no target' });
      return 0;
    }
    const { rows: cases } = await c.query<{ id: string; price: string; price_cycle: string[] | null }>(
      `SELECT k.id, k.price, k.price_cycle FROM cases k WHERE EXISTS (SELECT 1 FROM case_items ci WHERE ci.case_id = k.id AND ci.brainrot_id = $1)`,
      [FROM],
    );
    for (const k of cases) {
      const { rows: items } = await c.query<{ brainrot_id: string; price: string; fixed_chance: string | null }>(
        `SELECT ci.brainrot_id, b.price, ci.fixed_chance FROM case_items ci JOIN brainrots b ON b.id = ci.brainrot_id
         WHERE ci.case_id = $1 AND b.status IN ('active', 'hidden') ORDER BY b.price`,
        [k.id],
      );
      const hasTo = (await c.query(`SELECT 1 FROM case_items WHERE case_id = $1 AND brainrot_id = $2`, [k.id, TO])).rows.length > 0;
      const fromRow = items.find((i) => i.brainrot_id === FROM);
      const samePrice = fromRow && num(fromRow.price) === num(to[0].price);
      const floating = !!k.price_cycle?.length;
      if ((!hasTo && (samePrice || floating)) || !fromRow) {
        await c.query(`UPDATE case_items SET brainrot_id = $3 WHERE case_id = $1 AND brainrot_id = $2`, [k.id, FROM, TO]);
        if (hasTo) await c.query(`DELETE FROM case_items WHERE case_id = $1 AND brainrot_id = $2`, [k.id, FROM]);
        continue;
      }
      // Write down the chances the case rolls today (the base model, as stored hand-set chances are).
      const s = solveCaseChances(items.map((i) => num(i.price)), items.map((i) => (i.fixed_chance === null ? null : Number(i.fixed_chance))), num(k.price));
      const chance = new Map(items.map((i, n) => [i.brainrot_id, s.probs[n] ?? 0]));
      for (const [id, p] of chance) {
        if (id === FROM) continue;
        const add = id === TO ? (chance.get(FROM) ?? 0) : 0;
        await c.query(`UPDATE case_items SET fixed_chance = $3 WHERE case_id = $1 AND brainrot_id = $2`, [k.id, id, Math.round((p + add) * 1e10) / 1e10]);
      }
      if (hasTo) await c.query(`DELETE FROM case_items WHERE case_id = $1 AND brainrot_id = $2`, [k.id, FROM]);
      else
        await c.query(`UPDATE case_items SET brainrot_id = $3, fixed_chance = $4 WHERE case_id = $1 AND brainrot_id = $2`, [
          k.id,
          FROM,
          TO,
          Math.round((chance.get(FROM) ?? 0) * 1e10) / 1e10,
        ]);
    }
    await setSetting(c, KEY as never, { at: Date.now(), cases: cases.length });
    return cases.length;
  });
  if (n) broadcast('catalog');
  return n;
}

/**
 * One-off (2026-11-17, the owner: «во всех кейсах мутационные брейнроты замени на обычные той же цены или ближе, шанс
 * тот же — скоро передел мутаций»). In every case each mutated item (`brainrots.base_id` set) becomes the regular
 * brainrot closest in price that the case doesn't hold yet, with the very chance it had: the case's current chances
 * are written down as hand-set ones first (as above), so no case's odds move. A floating-price case is only relabelled.
 * Every tick while any case holds a mutant (2026-11-17: the test server re-copies production's cases, and the owner
 * wants none anywhere until the mutation rework), under an advisory lock. The setting `case_unmutate` keeps the last log;
 * its value "tests" (the API tests) or {"off": true} switches it off.
 */
const UNMUTATE_KEY = 'case_unmutate';

export async function unmutateCases(): Promise<number | null> {
  const n = await tx(async (c) => {
    const { rows: lock } = await c.query<{ ok: boolean }>('SELECT pg_try_advisory_xact_lock(4207015) AS ok');
    if (!lock[0]?.ok) return null;
    const { rows: st } = await c.query<{ value: unknown }>(`SELECT value FROM settings WHERE key = $1`, [UNMUTATE_KEY]);
    const v = st[0]?.value as { off?: boolean } | string | undefined;
    // 2026-11-18, the owner: it re-ran every minute and rewrote cases he was setting up by hand — once only again.
    if (st.length && v !== null && v !== undefined) return null;
    const { rows: any } = await c.query(`SELECT 1 FROM case_items ci JOIN brainrots b ON b.id = ci.brainrot_id WHERE b.base_id IS NOT NULL LIMIT 1`);
    if (!any.length) return null;
    const { rows: pool } = await c.query<{ id: string; price: string }>(
      `SELECT id, price FROM brainrots WHERE base_id IS NULL AND kind = 'brainrot' AND status = 'active' ORDER BY price`,
    );
    const { rows: cases } = await c.query<{ id: string; price: string; price_cycle: string[] | null }>(
      `SELECT k.id, k.price, k.price_cycle FROM cases k WHERE EXISTS (
         SELECT 1 FROM case_items ci JOIN brainrots b ON b.id = ci.brainrot_id WHERE ci.case_id = k.id AND b.base_id IS NOT NULL)`,
    );
    const log: { case: string; from: string; to: string }[] = [];
    for (const k of cases) {
      const { rows: items } = await c.query<{ brainrot_id: string; price: string; fixed_chance: string | null; mutant: boolean; live: boolean }>(
        `SELECT ci.brainrot_id, b.price, ci.fixed_chance, b.base_id IS NOT NULL AS mutant, b.status IN ('active', 'hidden') AS live
         FROM case_items ci JOIN brainrots b ON b.id = ci.brainrot_id WHERE ci.case_id = $1 ORDER BY b.price`,
        [k.id],
      );
      const taken = new Set(items.map((i) => i.brainrot_id));
      const swap = new Map<string, string>();
      for (const m of items.filter((i) => i.mutant)) {
        const p = num(m.price);
        let best: { id: string; d: number } | null = null;
        for (const b of pool) {
          if (taken.has(b.id)) continue;
          const d = Math.abs(num(b.price) - p);
          if (!best || d < best.d) best = { id: b.id, d };
        }
        if (!best) continue;
        taken.add(best.id);
        swap.set(m.brainrot_id, best.id);
        log.push({ case: k.id, from: m.brainrot_id, to: best.id });
      }
      if (!swap.size) continue;
      if (!k.price_cycle?.length) {
        // Write down today's chances (the base model, as for every hand-set chance) before any id moves.
        const live = items.filter((i) => i.live);
        const s = solveCaseChances(live.map((i) => num(i.price)), live.map((i) => (i.fixed_chance === null ? null : Number(i.fixed_chance))), num(k.price));
        for (const [n2, i] of live.entries())
          await c.query(`UPDATE case_items SET fixed_chance = $3 WHERE case_id = $1 AND brainrot_id = $2`, [k.id, i.brainrot_id, Math.round((s.probs[n2] ?? 0) * 1e10) / 1e10]);
      }
      for (const [from, to] of swap) await c.query(`UPDATE case_items SET brainrot_id = $3 WHERE case_id = $1 AND brainrot_id = $2`, [k.id, from, to]);
    }
    await setSetting(c, UNMUTATE_KEY as never, { at: Date.now(), cases: cases.length, swaps: log });
    return cases.length;
  });
  if (n) broadcast('catalog');
  return n;
}
