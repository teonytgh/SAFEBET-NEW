import { createHash, randomBytes } from 'node:crypto';
import { round2 } from '../shared/money';
import { payoutFor } from '../shared/payout';
import {
  MAX_BUTTON_ITEMS,
  MAX_BUTTON_PAYOUT,
  MIN_BUTTON_STAKE,
  buttonConsolation,
  buttonLadder,
  buttonMessage,
  buttonMultiplier,
  nextPressProblem,
  pressHolds,
  type ButtonRun,
  type ButtonState,
} from '../shared/button';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { ms, num, q, tx, type Queryable } from './db';
import { addCoins, giveItems, payOut, recordDrop, stakeDemo, takeItem } from './economy';
import { bad } from './errors';
import { afterResponse } from './live';
import { notify } from './telegram';
import { ids, type Body } from './validate';

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

/** A round nobody touched for this long is closed by the tick (the win taken for the player, or the stake back). */
export const BUTTON_IDLE_MS = 30 * 60 * 1000;

function newSeed() {
  const seed = randomBytes(32).toString('hex');
  return { seed, hash: sha256(seed) };
}

async function seedRow(c: Queryable, userId: number, lock: boolean) {
  const s = newSeed();
  await c.query('INSERT INTO button_seeds (user_id, seed, hash) VALUES ($1, $2, $3) ON CONFLICT (user_id) DO NOTHING', [userId, s.seed, s.hash]);
  const { rows } = await c.query<{ seed: string; hash: string }>(`SELECT seed, hash FROM button_seeds WHERE user_id = $1${lock ? ' FOR UPDATE' : ''}`, [userId]);
  return rows[0]!;
}

interface RunRow {
  id: string;
  user_id: string;
  stake_value: string;
  stake: string[];
  seed: string;
  hash: string;
  held: number;
  status: ButtonRun['status'];
  payout: ButtonRun['payout'];
  consolation: string;
  demo: boolean;
}

function runView(r: RunRow): ButtonRun {
  const stakeValue = num(r.stake_value);
  return {
    id: num(r.id),
    held: r.held,
    status: r.status,
    stakeValue,
    stake: r.stake,
    multiplier: buttonMultiplier(r.held),
    ladder: buttonLadder(stakeValue),
    hash: r.hash,
    // The presses stay secret while the round runs.
    seed: r.status === 'active' ? null : r.seed,
    payout: r.payout,
    consolation: num(r.consolation),
  };
}

const activeRun = async (c: Queryable, userId: number) =>
  (await c.query<RunRow>(`SELECT * FROM button_runs WHERE user_id = $1 AND status = 'active' FOR UPDATE`, [userId])).rows[0];

interface DropRow {
  result: 'win' | 'lose';
  stake_value: string;
  payout_value: string | null;
  brainrot_id: string | null;
  meta: { held?: number; multiplier?: number } | null;
  created_at: string;
}

export async function buttonState(v: Viewer): Promise<ButtonState> {
  const [seed, run, mine, top] = await Promise.all([
    tx((c) => seedRow(c, v.id, false)),
    q<RunRow>(`SELECT * FROM button_runs WHERE user_id = $1 AND status = 'active'`, [v.id]),
    q<DropRow>(`SELECT result, stake_value, payout_value, brainrot_id, meta, created_at FROM drops WHERE user_id = $1 AND game = 'button' ORDER BY id DESC LIMIT 12`, [v.id]),
    q<DropRow & { first_name: string; last_name: string | null; hide_stats: boolean }>(
      `SELECT d.result, d.stake_value, d.payout_value, d.brainrot_id, d.meta, d.created_at, u.first_name, u.last_name, u.hide_stats
       FROM drops d JOIN users u ON u.id = d.user_id
       WHERE d.game = 'button' AND d.result = 'win' AND NOT d.demo
       ORDER BY d.payout_value DESC, d.id LIMIT 10`,
    ),
  ]);
  return {
    nextHash: seed.hash,
    run: run[0] ? runView(run[0]) : null,
    mine: mine.map((d) => ({
      held: d.meta?.held ?? 0,
      multiplier: Number(d.meta?.multiplier ?? 0),
      won: d.result === 'win',
      value: num(d.payout_value),
      stakeValue: num(d.stake_value),
      at: ms(d.created_at)!,
    })),
    top: top.map((d) => ({
      name: publicName(d),
      held: d.meta?.held ?? 0,
      multiplier: Number(d.meta?.multiplier ?? 0),
      value: num(d.payout_value),
      brainrotId: d.brainrot_id,
      at: ms(d.created_at)!,
    })),
  };
}

/** The stake goes in; the presses are fixed by the key whose hash the player saw. */
export async function startButton(v: Viewer, body: Body): Promise<{ run: ButtonRun; nextHash: string }> {
  assertActive(v);
  if (body.coins) throw bad('items_only', 'Ставка — только брейнроты');
  const raw = body.itemIds ?? [];
  if (Array.isArray(raw) && raw.length === 0) throw bad('invalid', 'Поставь брейнротов');
  const itemIds = ids(raw, 'брейнроты', MAX_BUTTON_ITEMS);
  return tx(async (c) => {
    const key = await seedRow(c, v.id, true);
    if (await activeRun(c, v.id)) throw bad('run_active', 'Сначала закончи раунд');
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    const demo = stakeDemo(stakes);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0));
    if (stakeValue < MIN_BUTTON_STAKE) throw bad('stake_too_small', `Ставка — от ${MIN_BUTTON_STAKE} B`);
    if (nextPressProblem(0, stakeValue)) throw bad('limit', `Слишком большая ставка: выигрыш больше ${MAX_BUTTON_PAYOUT.toLocaleString('ru-RU')} B`);
    const { rows } = await c.query<RunRow>(
      `INSERT INTO button_runs (user_id, stake_value, stake, seed, hash, demo) VALUES ($1, $2, $3::jsonb, $4, $5, $6) RETURNING *`,
      [v.id, stakeValue, JSON.stringify(stakes.map((x) => x.brainrotId)), key.seed, key.hash, demo],
    );
    const next = newSeed();
    await c.query('UPDATE button_seeds SET seed = $2, hash = $3, nonce = nonce + 1 WHERE user_id = $1', [v.id, next.seed, next.hash]);
    return { run: runView(rows[0]!), nextHash: next.hash };
  });
}

/** Takes the current rung: a catalog brainrot + change in coins. */
async function cashOut(c: Queryable, r: RunRow): Promise<RunRow> {
  const userId = num(r.user_id);
  const stakeValue = num(r.stake_value);
  const multiplier = buttonMultiplier(r.held);
  const payout = payoutFor(stakeValue * multiplier, await activeBrainrots(c, { mutants: true }));
  const itemId = await payOut(c, userId, payout, 'button', r.demo);
  const paid = { brainrotId: payout.brainrot?.id ?? null, coins: payout.coins, itemId, value: payout.value };
  const { rows } = await c.query<RunRow>(
    `UPDATE button_runs SET status = 'cashed', payout = $2::jsonb, updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`,
    [r.id, JSON.stringify(paid)],
  );
  await recordDrop(c, {
    userId,
    game: 'button',
    win: true,
    stakeValue,
    brainrotId: paid.brainrotId,
    coins: paid.coins,
    payoutValue: paid.value,
    meta: { held: r.held, multiplier, hash: r.hash, seed: r.seed, from: r.stake },
    demo: r.demo,
  });
  return rows[0]!;
}

/** One press: holds → the next rung (the last one is taken by itself); fails → the stake burns, the consolation comes. */
export async function pressButton(v: Viewer): Promise<{ run: ButtonRun; held: boolean }> {
  assertActive(v);
  return tx(async (c) => {
    const r = await activeRun(c, v.id);
    if (!r) throw bad('no_run', 'Раунд не начат');
    const stakeValue = num(r.stake_value);
    if (nextPressProblem(r.held, stakeValue)) throw bad('limit', 'Дальше жать нельзя — забирай выигрыш');
    const press = r.held + 1;
    if (!pressHolds(sha256(buttonMessage(r.seed, press)))) {
      const consolation = buttonConsolation(stakeValue);
      await addCoins(c, v.id, consolation, r.demo);
      const { rows } = await c.query<RunRow>(
        `UPDATE button_runs SET status = 'busted', consolation = $2, updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`,
        [r.id, consolation],
      );
      await recordDrop(c, {
        userId: v.id,
        game: 'button',
        win: false,
        stakeValue,
        coins: consolation,
        payoutValue: consolation,
        meta: { held: r.held, bust: press, multiplier: 0, consolation, hash: r.hash, seed: r.seed, from: r.stake },
        demo: r.demo,
      });
      return { run: runView(rows[0]!), held: false };
    }
    const { rows } = await c.query<RunRow>(`UPDATE button_runs SET held = held + 1, updated_at = now() WHERE id = $1 RETURNING *`, [r.id]);
    const moved = rows[0]!;
    const done = nextPressProblem(moved.held, stakeValue) ? await cashOut(c, moved) : moved;
    return { run: runView(done), held: true };
  });
}

export async function cashoutButton(v: Viewer): Promise<{ run: ButtonRun }> {
  assertActive(v);
  return tx(async (c) => {
    const r = await activeRun(c, v.id);
    if (!r) throw bad('no_run', 'Раунд не начат');
    if (r.held < 1) throw bad('no_step', 'Сначала нажми кнопку хотя бы раз');
    return { run: runView(await cashOut(c, r)) };
  });
}

/** The tick closes rounds left alone for BUTTON_IDLE_MS: after a held rung the win is taken, before one the stake goes back. */
export async function closeIdleButtons(now = Date.now()) {
  const cutoff = new Date(now - BUTTON_IDLE_MS);
  const stale = await q<{ id: string }>(`SELECT id FROM button_runs WHERE status = 'active' AND updated_at < $1 ORDER BY updated_at LIMIT 20`, [cutoff]);
  let closed = 0;
  for (const { id } of stale) {
    const done = await tx(async (c) => {
      const r = (await c.query<RunRow>(`SELECT * FROM button_runs WHERE id = $1 AND status = 'active' AND updated_at < $2 FOR UPDATE`, [id, cutoff])).rows[0];
      if (!r) return null;
      if (r.held >= 1) return cashOut(c, r);
      for (const brainrotId of r.stake) await giveItems(c, num(r.user_id), brainrotId, 'button_refund', 1, r.demo);
      return (await c.query<RunRow>(`UPDATE button_runs SET status = 'refunded', updated_at = now(), finished_at = now() WHERE id = $1 RETURNING *`, [r.id])).rows[0]!;
    });
    if (!done) continue;
    closed++;
    const value = done.payout?.value ?? 0;
    await afterResponse(() =>
      notify(
        num(done.user_id),
        done.status === 'refunded'
          ? '🔴 Раунд в «Кнопке» простоял 30 минут — ставка вернулась в инвентарь.'
          : `🔴 Ты оставил «Кнопку» на ×${buttonMultiplier(done.held)} — выигрыш <b>${value.toLocaleString('ru-RU')} B</b> уже в инвентаре.`,
      ),
    );
  }
  return closed;
}
