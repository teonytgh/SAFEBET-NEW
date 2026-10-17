import { num, q, type Queryable } from './db';
import type { Brainrot, BrainrotStatus, CaseDef } from '../shared/types';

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

export async function allCases(includeHidden: boolean): Promise<CaseDef[]> {
  const cases = await q<{ id: string; name: string; price: string; image: string; kind: 'paid' | 'free'; status: 'active' | 'hidden'; sort: number }>(
    `SELECT * FROM cases ${includeHidden ? '' : `WHERE status = 'active'`} ORDER BY sort, price`,
  );
  const items = await q<{ case_id: string; brainrot_id: string; weight: number }>(
    `SELECT ci.case_id, ci.brainrot_id, ci.weight FROM case_items ci
     JOIN brainrots b ON b.id = ci.brainrot_id
     ${includeHidden ? '' : `WHERE b.status IN ('active', 'hidden')`}`,
  );
  return cases.map((c) => ({
    id: c.id,
    name: c.name,
    price: num(c.price),
    image: c.image,
    kind: c.kind,
    status: c.status,
    sort: c.sort,
    items: items.filter((i) => i.case_id === c.id).map((i) => ({ brainrotId: i.brainrot_id, weight: i.weight })),
  }));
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
