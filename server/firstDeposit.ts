import type { Queryable } from './db';
import { addCoins, addWager } from './economy';
import { isStaffId } from './referrals';
import { firstDepositBonus } from '../shared/firstDeposit';

/** Pays the first-deposit bonus inside the deposit's own transaction; returns what was paid (0 = not this time). */
export async function payFirstDepositBonus(c: Queryable, userId: number, paid: number): Promise<number> {
  const bonus = firstDepositBonus(paid);
  if (bonus <= 0) return 0;
  if (await isStaffId(c, userId)) return 0;
  // Claimed once, first come: the row lock of the UPDATE settles two deposits credited at the same moment.
  const { rowCount } = await c.query(`UPDATE users SET first_bonus_at = now(), first_bonus = $2 WHERE id = $1 AND first_bonus_at IS NULL`, [userId, bonus]);
  if (!rowCount) return 0;
  await addCoins(c, userId, bonus);
  await addWager(c, userId, bonus, 'bonus');
  return bonus;
}
