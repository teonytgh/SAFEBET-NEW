import { num, q, type Queryable } from './db';
import { solveChances } from '../shared/cases';
import { bad } from './errors';
import type { Brainrot, BrainrotStatus, CaseDef, CaseItem } from '../shared/types';
import { getSettings, luckMultiplier } from './settings';

interface BrainrotRow {
  id: string;
  name: string;
  price: string;
  image: string;
  status: BrainrotStatus;
}

export const toBrainrot = (r: BrainrotRow): Brainrot => ({ id: r.id, name: r.name, price: num(r.price), image: r.image, status: r.status });

export async function allBrainrots(db?: Queryable): Promise<Brainrot[]> {
  const sql = 'SELECT id, name, price, image, status FROM brainrots ORDER BY price, name';
  const rows = db ? (await db.query<BrainrotRow>(sql)).rows : await q<BrainrotRow>(sql);
  return rows.map(toBrainrot);
}

export async function activeBrainrots(db: Queryable): Promise<Brainrot[]> {
  const { rows } = await db.query<BrainrotRow>(`SELECT id, name, price, image, status FROM brainrots WHERE status = 'active'`);
  return rows.map(toBrainrot);
}

interface CaseRow {
  id: string;
  name: string;
  price: string;
  image: string;
  kind: 'paid' | 'free';
  status: 'active' | 'hidden';
  sort: number;
  mystery: boolean;
}

/** Chances come from current prices (solveChances), so a price edit in the catalog re-balances every case. */
function withChances(items: { brainrotId: string; price: number }[], casePrice: number, luck: number) {
  const solution = solveChances(
    items.map((i) => i.price),
    casePrice,
    luck,
  );
  return { solution, items: items.map((i, k): CaseItem => ({ brainrotId: i.brainrotId, weight: solution.probs[k]! })) };
}

/**
 * Players never get the real chances: only a flattened weight for the reel filler, so a case dominated by
 * one cheap item still shows variety while spinning (the drop itself always comes from the server).
 */
function reelWeights(items: CaseItem[]): CaseItem[] {
  const flat = items.map((i) => Math.pow(i.weight, 0.35));
  const total = flat.reduce((a, b) => a + b, 0) || 1;
  return items.map((i, k) => ({ brainrotId: i.brainrotId, weight: Math.round((flat[k]! / total) * 10_000) / 10_000 }));
}

/** `forAdmin` adds hidden cases and the real chances; players get reel weights only. */
export async function allCases(forAdmin: boolean): Promise<CaseDef[]> {
  const [cases, items, settings] = await Promise.all([
    q<CaseRow>(`SELECT * FROM cases ${forAdmin ? '' : `WHERE status = 'active'`} ORDER BY sort, price`),
    q<{ case_id: string; brainrot_id: string; price: string }>(
      `SELECT ci.case_id, ci.brainrot_id, b.price FROM case_items ci
       JOIN brainrots b ON b.id = ci.brainrot_id
       WHERE b.status IN ('active', 'hidden') ORDER BY b.price`,
    ),
    getSettings(),
  ]);
  const luck = luckMultiplier(settings);
  return cases.map((c) => {
    const price = num(c.price);
    const own = items.filter((i) => i.case_id === c.id).map((i) => ({ brainrotId: i.brainrot_id, price: num(i.price) }));
    const table = withChances(own, price, luck).items;
    return {
      id: c.id,
      name: c.name,
      price,
      image: c.image,
      kind: c.kind,
      status: c.status,
      sort: c.sort,
      mystery: c.mystery,
      items: forAdmin ? table : reelWeights(table),
    };
  });
}

/** Everything needed to roll one case inside a transaction. */
export async function caseDropTable(c: Queryable, caseId: string) {
  const { rows } = await c.query<CaseRow>(`SELECT * FROM cases WHERE id = $1 AND status = 'active'`, [caseId]);
  const kase = rows[0];
  if (!kase) return null;
  const items = (
    await c.query<{ brainrot_id: string; price: string }>(
      `SELECT ci.brainrot_id, b.price FROM case_items ci JOIN brainrots b ON b.id = ci.brainrot_id
       WHERE ci.case_id = $1 AND b.status IN ('active', 'hidden') ORDER BY b.price`,
      [caseId],
    )
  ).rows.map((i) => ({ brainrotId: i.brainrot_id, price: num(i.price) }));
  const price = num(kase.price);
  const luck = luckMultiplier(await getSettings(c));
  const priceOf = new Map(items.map((i) => [i.brainrotId, i.price]));
  const { solution, items: table } = withChances(items, price, luck);
  // A case whose every item costs more than the case would pay out at a loss; the healer fixes it within a minute.
  const losing = price > 0 && solution.rtp > 1;
  return { id: kase.id, name: kase.name, kind: kase.kind, price, mystery: kase.mystery, items: table, priceOf, losing };
}

export async function topDrop24h() {
  const rows = await q<{ brainrot_id: string; username: string | null; first_name: string; public_id: string; created_at: string }>(
    `SELECT d.brainrot_id, u.username, u.first_name, u.public_id, d.created_at FROM drops d
     JOIN brainrots b ON b.id = d.brainrot_id JOIN users u ON u.id = d.user_id
     WHERE d.result = 'win' AND d.created_at > now() - interval '24 hours'
     ORDER BY b.price DESC, d.created_at DESC LIMIT 1`,
  );
  const r = rows[0];
  return r
    ? { brainrotId: r.brainrot_id, player: r.username ? `@${r.username}` : r.first_name || 'Игрок', playerId: r.public_id, at: new Date(r.created_at).getTime() }
    : null;
}

export const rebalancing = () => bad('case_rebalancing', 'Кейс обновляется под новые цены — загляни через минуту');
