import { currentPromo } from '../shared/promo';
import { one, type Queryable } from './db';
import { bad } from './errors';
import { promoKey } from './games';

export interface DepositPromo {
  code: string;
  percent: number;
  window: number;
}

/** The 2-hour auto promo as a deposit bonus (Stars or brainrots); null when the field is empty. */
export async function resolveDepositPromo(userId: number, input: unknown): Promise<DepositPromo | null> {
  const typed = typeof input === 'string' ? input.trim().slice(0, 64) : '';
  if (!typed) return null;
  const auto = currentPromo();
  if (promoKey(typed) !== auto.code.toLowerCase()) throw bad('promo_invalid', 'Этот промокод не даёт бонус к пополнению');
  const use = await one<{ status: string }>('SELECT status FROM auto_promo_uses WHERE user_id = $1 AND window_index = $2', [userId, auto.windowIndex]);
  if (use?.status === 'used') throw bad('promo_used', 'Бонус этого промокода ты уже получил');
  return { code: auto.code, percent: auto.percent, window: auto.windowIndex };
}

/**
 * Claims the window's bonus when a deposit is actually credited. Several deposits may carry the same bonus
 * (made before any was credited): only the first one to claim it gets it — false means pay without the bonus.
 */
export async function spendDepositPromo(c: Queryable, userId: number, window: number, percent: number): Promise<boolean> {
  const { rows } = await c.query(
    `INSERT INTO auto_promo_uses (user_id, window_index, percent, status) VALUES ($1, $2, $3, 'used')
     ON CONFLICT (user_id, window_index) DO UPDATE SET status = 'used' WHERE auto_promo_uses.status <> 'used'
     RETURNING 1`,
    [userId, window, percent],
  );
  return rows.length > 0;
}
