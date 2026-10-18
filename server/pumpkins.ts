import { createHash, randomBytes, randomInt } from 'node:crypto';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  MAX_PUMPKIN_ITEMS,
  PUMPKIN_CELLS,
  PUMPKIN_GHOSTS_MAX,
  PUMPKIN_GHOSTS_MIN,
  pumpkinCommit,
  pumpkinMultiplier,
  type PumpkinRound,
} from '../shared/pumpkins';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots } from './catalog';
import { num, q, tx, type Queryable } from './db';
import { payOut, recordDrop, takeItem } from './economy';
import { bad, notFound } from './errors';
import { ids, int, type Body } from './validate';

interface RoundRow {
  id: string;
  user_id: string;
  stake: string[];
  stake_value: string;
  ghosts: number;
  cells: number[];
  seed: string;
  hash: string;
  picks: number[];
  status: PumpkinRound['status'];
  multiplier: string;
  payout: PumpkinRound['payout'];
}

function view(r: RoundRow): PumpkinRound {
  const picks = r.picks ?? [];
  const over = r.status !== 'active';
  return {
    roundId: num(r.id),
    status: r.status,
    ghosts: r.ghosts,
    stake: r.stake,
    stakeValue: num(r.stake_value),
    picks,
    multiplier: num(r.multiplier),
    next: !over && picks.length < PUMPKIN_CELLS - r.ghosts ? pumpkinMultiplier(r.ghosts, picks.length + 1) : null,
    hash: r.hash,
    ...(over ? { cells: r.cells, seed: r.seed, payout: r.payout ?? null } : {}),
  };
}

/** `count` distinct random cells. */
function ghostCells(count: number): number[] {
  const all = Array.from({ length: PUMPKIN_CELLS }, (_, i) => i);
  for (let i = all.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all.slice(0, count).sort((a, b) => a - b);
}

async function lockRound(c: Queryable, userId: number, roundId: number) {
  const { rows } = await c.query<RoundRow>('SELECT * FROM pumpkin_rounds WHERE id = $1 AND user_id = $2 FOR UPDATE', [roundId, userId]);
  if (!rows[0]) throw notFound('Раунд не найден');
  if (rows[0].status !== 'active') throw bad('round_over', 'Эта ночь уже закончилась');
  return rows[0];
}

/** The round in progress (to continue after a reload) and the last finished ones. */
export async function currentPumpkins(v: Viewer) {
  const rows = await q<RoundRow>(
    `(SELECT * FROM pumpkin_rounds WHERE user_id = $1 AND status = 'active')
     UNION ALL
     (SELECT * FROM pumpkin_rounds WHERE user_id = $1 AND status <> 'active' ORDER BY id DESC LIMIT 12)`,
    [v.id],
  );
  const active = rows.find((r) => r.status === 'active');
  return {
    round: active ? view(active) : null,
    recent: rows.filter((r) => r.status !== 'active').map((r) => ({ roundId: num(r.id), status: r.status, multiplier: num(r.multiplier), ghosts: r.ghosts })),
  };
}

export async function startPumpkins(v: Viewer, body: Body) {
  assertActive(v);
  const itemIds = ids(body.itemIds, 'ставка', MAX_PUMPKIN_ITEMS);
  const ghosts = int(body.ghosts, 'призраки', PUMPKIN_GHOSTS_MIN, PUMPKIN_GHOSTS_MAX);
  try {
    return await tx(async (c) => {
      const open = await c.query(`SELECT 1 FROM pumpkin_rounds WHERE user_id = $1 AND status = 'active'`, [v.id]);
      if (open.rows.length) throw bad('active_round', 'Сначала закончи текущую ночь');
      const stakes = [];
      for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
      const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0));
      const cells = ghostCells(ghosts);
      const seed = randomBytes(16).toString('hex');
      const hash = createHash('sha256').update(pumpkinCommit(cells, seed)).digest('hex');
      const { rows } = await c.query<RoundRow>(
        `INSERT INTO pumpkin_rounds (user_id, stake, stake_value, ghosts, cells, seed, hash)
         VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7) RETURNING *`,
        [v.id, JSON.stringify(stakes.map((x) => x.brainrotId)), stakeValue, ghosts, cells, seed, hash],
      );
      return view(rows[0]!);
    });
  } catch (e) {
    // Two starts at once: the unique index lets only one through.
    if ((e as { code?: string }).code === '23505') throw bad('active_round', 'Сначала закончи текущую ночь');
    throw e;
  }
}

async function cashOut(c: Queryable, r: RoundRow, picks: number[], multiplier: number): Promise<PumpkinRound> {
  const userId = num(r.user_id);
  const stake = num(r.stake_value);
  const payout = payoutFor(stake * multiplier, await activeBrainrots(c));
  const itemId = await payOut(c, userId, payout, 'pumpkins');
  const p = { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId };
  const { rows } = await c.query<RoundRow>(
    `UPDATE pumpkin_rounds SET status = 'cashed', picks = $2, multiplier = $3, payout_value = $4, payout = $5::jsonb, finished_at = now()
     WHERE id = $1 RETURNING *`,
    [r.id, picks, multiplier, payout.value, JSON.stringify(p)],
  );
  await recordDrop(c, {
    userId,
    game: 'pumpkins',
    win: true,
    stakeValue: stake,
    brainrotId: p.brainrotId,
    coins: p.coins,
    payoutValue: payout.value,
    meta: { ghosts: r.ghosts, picks: picks.length, multiplier, from: r.stake },
  });
  return view(rows[0]!);
}

export async function pickPumpkin(v: Viewer, body: Body) {
  assertActive(v);
  const roundId = int(body.roundId, 'раунд');
  const cell = int(body.cell, 'тыква', 0, PUMPKIN_CELLS - 1);
  return tx(async (c) => {
    const r = await lockRound(c, v.id, roundId);
    if (r.picks.includes(cell)) throw bad('picked', 'Эта тыква уже открыта');
    const picks = [...r.picks, cell];
    if (r.cells.includes(cell)) {
      const { rows } = await c.query<RoundRow>(
        `UPDATE pumpkin_rounds SET status = 'lost', picks = $2, finished_at = now() WHERE id = $1 RETURNING *`,
        [r.id, picks],
      );
      await recordDrop(c, {
        userId: v.id,
        game: 'pumpkins',
        win: false,
        stakeValue: num(r.stake_value),
        payoutValue: 0,
        meta: { ghosts: r.ghosts, picks: picks.length - 1, multiplier: num(r.multiplier), from: r.stake },
      });
      return view(rows[0]!);
    }
    const multiplier = pumpkinMultiplier(r.ghosts, picks.length);
    // Every safe pumpkin is open: nothing left to risk, the round pays out by itself.
    if (picks.length === PUMPKIN_CELLS - r.ghosts) return cashOut(c, r, picks, multiplier);
    const { rows } = await c.query<RoundRow>(`UPDATE pumpkin_rounds SET picks = $2, multiplier = $3 WHERE id = $1 RETURNING *`, [r.id, picks, multiplier]);
    return view(rows[0]!);
  });
}

export async function cashOutPumpkins(v: Viewer, body: Body) {
  const roundId = int(body.roundId, 'раунд');
  return tx(async (c) => {
    const r = await lockRound(c, v.id, roundId);
    if (!r.picks.length) throw bad('no_picks', 'Открой хотя бы одну тыкву');
    return cashOut(c, r, r.picks, num(r.multiplier));
  });
}
