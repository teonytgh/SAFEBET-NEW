import { round2 } from '../shared/money';
import { MAX_BOTTLE_ITEMS, MIN_BOTTLE_STAKE, bottleBoard, bottlePick, type BottleBoardView, type BottleSpin, type BottleTile } from '../shared/bottle';
import { assertActive, type Viewer } from './auth';
import { activeBrainrots, publicName } from './catalog';
import { db, ms, num, q, tx } from './db';
import { giveItems, recordDrop, stakeDemo, takeItem } from './economy';
import { bad } from './errors';
import { fairRoll } from './fair';
import { ids, int, type Body } from './validate';

/** A board shown longer ago than this is gone (prices may have moved). */
export const BOTTLE_BOARD_TTL_MS = 10 * 60 * 1000;

const sameSet = (a: readonly number[], b: readonly number[]) => a.length === b.length && [...a].sort((x, y) => x - y).every((x, i) => x === [...b].sort((x2, y2) => x2 - y2)[i]);

/** «Бутылочка»: the board for the chosen brainrots (nothing is taken yet). */
export async function bottleBoardFor(v: Viewer, body: Body): Promise<BottleBoardView> {
  assertActive(v);
  if (body.coins) throw bad('items_only', 'Ставка — только брейнроты');
  const itemIds = ids(body.itemIds ?? [], 'брейнроты', MAX_BOTTLE_ITEMS);
  const rows = await q<{ id: string; price: string; demo: boolean }>(
    `SELECT i.id, b.price, i.demo FROM inventory i JOIN brainrots b ON b.id = i.brainrot_id
     WHERE i.user_id = $1 AND i.id = ANY($2::bigint[]) AND i.withdrawal_id IS NULL`,
    [v.id, itemIds],
  );
  if (rows.length !== itemIds.length) throw bad('no_item', 'Этого предмета уже нет в инвентаре');
  stakeDemo(rows);
  const stakeValue = round2(rows.reduce((s, r) => s + num(r.price), 0));
  if (stakeValue < MIN_BOTTLE_STAKE) throw bad('stake_too_small', `Ставка — от ${MIN_BOTTLE_STAKE} B`);
  const board = bottleBoard(stakeValue, await activeBrainrots(db, { mutants: true }));
  if (!board) throw bad('no_board', 'Под такую ставку не собрать честную бутылочку — попробуй другую сумму');
  const saved = await q<{ id: string; created_at: string }>(
    `INSERT INTO bottle_boards (user_id, item_ids, stake_value, tiles) VALUES ($1, $2, $3, $4::jsonb) RETURNING id, created_at`,
    [v.id, itemIds, stakeValue, JSON.stringify(board)],
  );
  return { id: num(saved[0]!.id), stakeValue, tiles: board, expiresAt: ms(saved[0]!.created_at)! + BOTTLE_BOARD_TTL_MS };
}

/** Spins the board the player saw: the stake goes in, the player's «Честная игра» number picks the tile. */
export async function spinBottle(v: Viewer, body: Body): Promise<BottleSpin> {
  assertActive(v);
  const boardId = int(body.boardId, 'доска');
  return tx(async (c) => {
    const b = (
      await c.query<{ item_ids: string[]; stake_value: string; tiles: BottleTile[]; created_at: string }>(
        `SELECT item_ids, stake_value, tiles, created_at FROM bottle_boards
         WHERE id = $1 AND user_id = $2 AND used_at IS NULL AND created_at > now() - make_interval(secs => $3) FOR UPDATE`,
        [boardId, v.id, BOTTLE_BOARD_TTL_MS / 1000],
      )
    ).rows[0];
    if (!b) throw bad('board_stale', 'Доска устарела — обнови бутылочку');
    const itemIds = b.item_ids.map(Number);
    if (body.itemIds !== undefined && !sameSet(itemIds, ids(body.itemIds, 'брейнроты', MAX_BOTTLE_ITEMS))) throw bad('board_stale', 'Ставка поменялась — обнови бутылочку');
    const stakes = [];
    for (const id of itemIds) stakes.push(await takeItem(c, v.id, id));
    const demo = stakeDemo(stakes);
    const stakeValue = round2(stakes.reduce((s, x) => s + x.price, 0));
    // A price moved since the board was built: its chances no longer fit — refuse (the transaction gives the stake back).
    if (Math.abs(stakeValue - num(b.stake_value)) > 0.001) throw bad('board_stale', 'Цены поменялись — обнови бутылочку');
    await c.query('UPDATE bottle_boards SET used_at = now() WHERE id = $1', [boardId]);
    const { r, fair } = await fairRoll(c, v.id);
    const tile = bottlePick(b.tiles, r);
    const won = b.tiles[tile]!;
    const [itemId] = await giveItems(c, v.id, won.brainrotId, 'bottle', 1, demo);
    await recordDrop(c, {
      userId: v.id,
      game: 'bottle',
      win: won.price >= stakeValue,
      stakeValue,
      brainrotId: won.brainrotId,
      payoutValue: won.price,
      meta: { tile, chance: won.chance, tiles: b.tiles.map((t) => [t.brainrotId, t.price, t.chance]), fair, r, from: stakes.map((s) => s.brainrotId) },
      demo,
    });
    return { tile, board: b.tiles, stakeValue, itemId: itemId ?? null, win: won.price >= stakeValue, fair };
  });
}

/** History and the top wins (no demo, names as everywhere). */
export async function bottleState(v: Viewer) {
  const [mine, top] = await Promise.all([
    q<{ result: string; stake_value: string; payout_value: string; brainrot_id: string; created_at: string }>(
      `SELECT result, stake_value, payout_value, brainrot_id, created_at FROM drops WHERE user_id = $1 AND game = 'bottle' ORDER BY id DESC LIMIT 12`,
      [v.id],
    ),
    q<{ stake_value: string; payout_value: string; brainrot_id: string; created_at: string; first_name: string; last_name: string | null; hide_stats: boolean }>(
      `SELECT d.stake_value, d.payout_value, d.brainrot_id, d.created_at, u.first_name, u.last_name, u.hide_stats
       FROM drops d JOIN users u ON u.id = d.user_id
       WHERE d.game = 'bottle' AND d.result = 'win' AND NOT d.demo ORDER BY d.payout_value DESC, d.id LIMIT 10`,
    ),
  ]);
  return {
    mine: mine.map((d) => ({ won: d.result === 'win', value: num(d.payout_value), stakeValue: num(d.stake_value), brainrotId: d.brainrot_id, at: ms(d.created_at)! })),
    top: top.map((d) => ({ name: publicName(d), value: num(d.payout_value), stakeValue: num(d.stake_value), brainrotId: d.brainrot_id, at: ms(d.created_at)! })),
  };
}
