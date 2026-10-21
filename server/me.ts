import { ms, num, one, q } from './db';
import { halloweenActive } from '../shared/halloween';
import { tacosActive } from '../shared/tacos';
import { currentPromo } from '../shared/promo';
import type { Viewer } from './auth';
import type { UserRow } from './users';
import { resolveStaleCrash } from './crash';
import { getSettings } from './settings';

export interface TitleView {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  grantedAt: number;
  holders: number;
}

export async function userTitles(userId: number): Promise<TitleView[]> {
  const rows = await q<{ id: string; name: string; description: string; icon: string; color: string; created_at: string; holders: string }>(
    `SELECT t.id, t.name, t.description, t.icon, t.color, ut.created_at,
       (SELECT count(*) FROM user_titles x WHERE x.title_id = t.id) AS holders
     FROM user_titles ut JOIN titles t ON t.id = ut.title_id
     WHERE ut.user_id = $1 ORDER BY ut.created_at`,
    [userId],
  );
  return rows.map((r) => ({
    id: num(r.id),
    name: r.name,
    description: r.description,
    icon: r.icon,
    color: r.color,
    grantedAt: ms(r.created_at)!,
    holders: num(r.holders),
  }));
}

export async function buildMe(v: Viewer) {
  await resolveStaleCrash(v.id);
  const [user, inventory, titles, bonus, crash, settings, best, keys, consolations] = await Promise.all([
    one<UserRow>('SELECT * FROM users WHERE id = $1', [v.id]),
    q<{ id: string; brainrot_id: string; withdrawal_id: string | null }>('SELECT id, brainrot_id, withdrawal_id FROM inventory WHERE user_id = $1 ORDER BY id DESC', [v.id]),
    userTitles(v.id),
    one<{ status: string; percent: number }>('SELECT status, percent FROM auto_promo_uses WHERE user_id = $1 AND window_index = $2', [
      v.id,
      currentPromo().windowIndex,
    ]),
    one<{ id: string; brainrot_id: string; stake_value: string; auto_cashout: string | null; started_at: string }>(
      `SELECT id, brainrot_id, stake_value, auto_cashout, started_at FROM crash_rounds WHERE user_id = $1 AND status = 'flying'`,
      [v.id],
    ),
    getSettings(),
    one<{ brainrot_id: string }>(
      `SELECT d.brainrot_id FROM drops d JOIN brainrots b ON b.id = d.brainrot_id
       WHERE d.user_id = $1 AND d.result = 'win' ORDER BY b.price DESC, d.created_at DESC LIMIT 1`,
      [v.id],
    ),
    q<{ case_id: string; count: number }>('SELECT case_id, count FROM case_keys WHERE user_id = $1 AND count > 0', [v.id]),
    q<{ id: string }>('SELECT id FROM consolations WHERE user_id = $1 AND opened_at IS NULL ORDER BY id LIMIT 10', [v.id]),
  ]);
  if (!user) throw new Error('user vanished');
  const promo = currentPromo();
  return {
    user: {
      id: num(user.id),
      publicId: user.public_id,
      username: user.username,
      name: [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || 'Игрок',
      photoUrl: user.photo_url,
      balance: num(user.balance),
      isAdmin: v.isAdmin,
      isOwner: v.isOwner,
      media: user.media_platform,
      frozen: v.frozen,
      freeCaseAt: ms(user.free_case_at),
      nickCaseAt: ms(user.nick_case_at),
      refBalance: num(user.ref_balance),
      bestDrop: best?.brainrot_id ?? null,
      stats: {
        casesOpened: user.cases_opened,
        upgrades: user.upgrades,
        diceRolls: user.dice_rolls,
        crashRounds: user.crash_rounds,
        withdrawn: num(user.withdrawn_value),
      },
      titles,
    },
    /** `withdrawalId`: the item is locked on that withdrawal («НА ВЫВОДЕ»). */
    inventory: inventory.map((i) => ({ id: num(i.id), brainrotId: i.brainrot_id, withdrawalId: i.withdrawal_id === null ? null : num(i.withdrawal_id) })),
    /** Unopened consolation spins (from big upgrade losses). */
    consolations: consolations.map((c) => num(c.id)),
    promo: {
      code: promo.code,
      percent: promo.percent,
      endsAt: promo.endsAt,
      bonus: bonus ? { status: bonus.status as 'active' | 'used', percent: bonus.percent } : null,
    },
    crash: crash
      ? {
          roundId: num(crash.id),
          brainrotId: crash.brainrot_id,
          stakeValue: num(crash.stake_value),
          auto: crash.auto_cashout === null ? null : Number(crash.auto_cashout),
          startedAt: ms(crash.started_at)!,
        }
      : null,
    // Test top-ups mint coins: shown to admins only (the server refuses them for everyone else).
    starRate: settings.starRate,
    withdrawRules: settings.withdrawRules,
    luckUntil: settings.luckUntil,
    /** The Halloween event while it runs (its end), else null. */
    halloween: halloweenActive(settings.halloween) ? { endsAt: settings.halloween.endsAt } : null,
    /** The «Raining Tacos» party while it runs (its end), else null. */
    tacos: tacosActive(settings.tacos) ? { endsAt: settings.tacos.endsAt } : null,
    caseKeys: Object.fromEntries(keys.map((k) => [k.case_id, k.count])) as Record<string, number>,
    maintenance: v.isAdmin ? settings.maintenance : { enabled: false, message: '' },
    serverNow: Date.now(),
  };
}

export type Me = Awaited<ReturnType<typeof buildMe>>;
