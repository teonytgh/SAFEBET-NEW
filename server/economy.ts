import { num, type Queryable } from './db';
import { bad } from './errors';
import { noteDrop, touch } from './live';
import type { Payout } from '../shared/payout';
import { round2 } from '../shared/money';

export async function spendCoins(c: Queryable, userId: number, amount: number) {
  touch(userId, 'me');
  const { rows } = await c.query<{ balance: string }>(
    'UPDATE users SET balance = balance - $2 WHERE id = $1 AND balance >= $2 RETURNING balance',
    [userId, amount],
  );
  if (!rows[0]) throw bad('no_money', 'Недостаточно монет');
}

export async function addCoins(c: Queryable, userId: number, amount: number) {
  if (amount <= 0) return;
  await c.query('UPDATE users SET balance = balance + $2 WHERE id = $1', [userId, amount]);
  touch(userId, 'me');
}

/**
 * Removes an item the user owns; DELETE…RETURNING makes double-spending the same item impossible. Items on a
 * withdrawal are locked (and a database trigger refuses to delete them anyway).
 */
export async function takeItem(c: Queryable, userId: number, itemId: number) {
  touch(userId, 'me');
  const { rows } = await c.query<{ brainrot_id: string; price: string }>(
    `DELETE FROM inventory i USING brainrots b
     WHERE i.id = $1 AND i.user_id = $2 AND i.withdrawal_id IS NULL AND b.id = i.brainrot_id
     RETURNING i.brainrot_id, b.price`,
    [itemId, userId],
  );
  const row = rows[0];
  if (!row) {
    const locked = await c.query('SELECT 1 FROM inventory WHERE id = $1 AND user_id = $2 AND withdrawal_id IS NOT NULL', [itemId, userId]);
    if (locked.rows[0]) throw bad('on_withdrawal', 'Этот брейнрот на выводе — его нельзя поставить или продать');
    throw bad('no_item', 'Этого предмета уже нет в инвентаре');
  }
  return { brainrotId: row.brainrot_id, price: num(row.price) };
}

export async function giveItems(c: Queryable, userId: number, brainrotId: string, source: string, count = 1): Promise<number[]> {
  touch(userId, 'me');
  const { rows } = await c.query<{ id: string }>(
    `INSERT INTO inventory (user_id, brainrot_id, source)
     SELECT $1, $2, $3 FROM generate_series(1, $4) RETURNING id`,
    [userId, brainrotId, source, count],
  );
  return rows.map((r) => num(r.id));
}

/** A case drop: a brainrot goes to the inventory, a coin prize (`brainrots.kind = 'coins'`) straight to the balance. */
export async function deliverDrop(c: Queryable, userId: number, brainrotId: string, source: string): Promise<{ itemId: number | null; coins: number }> {
  const { rows } = await c.query<{ kind: string; price: string }>('SELECT kind, price FROM brainrots WHERE id = $1', [brainrotId]);
  if (rows[0]?.kind === 'coins') {
    const coins = num(rows[0].price);
    await addCoins(c, userId, coins);
    return { itemId: null, coins };
  }
  const [itemId] = await giveItems(c, userId, brainrotId, source);
  return { itemId: itemId ?? null, coins: 0 };
}

/**
 * One bet in the history. `payoutValue` (what it paid back: items + coins) drives RevShare and cashback;
 * by default it is the dropped item's current price plus the coins.
 */
export async function recordDrop(
  c: Queryable,
  d: { userId: number; game: string; win: boolean; stakeValue: number; brainrotId?: string | null; coins?: number; payoutValue?: number; meta?: unknown },
) {
  let payout = d.payoutValue;
  if (payout === undefined) {
    const item = d.brainrotId ? (await c.query<{ price: string }>('SELECT price FROM brainrots WHERE id = $1', [d.brainrotId])).rows[0] : undefined;
    payout = round2(num(item?.price) + (d.coins ?? 0));
  }
  const { rows } = await c.query<{ id: string }>(
    `INSERT INTO drops (user_id, game, result, stake_value, brainrot_id, coins, payout_value, meta)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb) RETURNING id`,
    [d.userId, d.game, d.win ? 'win' : 'lose', d.stakeValue, d.brainrotId ?? null, d.coins ?? 0, payout, d.meta ? JSON.stringify(d.meta) : null],
  );
  if (d.win && d.brainrotId && rows[0]) noteDrop(num(rows[0].id));
}

/** Pays a payout (brainrot + coin change) and returns the new inventory item id, if any. */
export async function payOut(c: Queryable, userId: number, payout: Payout, source: string): Promise<number | null> {
  const itemId = payout.brainrot ? (await giveItems(c, userId, payout.brainrot.id, source))[0] : undefined;
  await addCoins(c, userId, payout.coins);
  return itemId ?? null;
}
