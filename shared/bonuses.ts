/** Rules of the referral programme and the bonus section, shared by the server and the UI. */

/**
 * RevShare (2026-11-06, the owner's rules: «сделай такой реферал такими правилами»): every Friday at 17:00 MSK the
 * referrer gets REF_REVSHARE_PERCENT of each friend's net loss of the week in REVSHARE_GAMES — paid stakes minus what
 * they dropped — counted at most ± what that friend deposited that week (no deposits: nothing; a win, capped the same
 * way, lowers the income). A week the friends end up ahead takes the referral balance below zero (`users.ref_carry`)
 * and the next income pays it off. It replaced the instant share of every deposit (iteration 23 → 2026-11-06).
 *
 * Why the house stays ahead: it is a share of what the house actually won from those friends. Even a referrer
 * colluding with a friend who walks away from every losing week can't take more than 15 % of a stake, while the
 * upgrader keeps 20 % and cases keep 12 % of a stake on average with most of a stake back as the drop — and the
 * referral income is wagered ×bonus before it can leave. Never raise it above 15 % with the upgrader in the list.
 */
export const REF_REVSHARE_PERCENT = 15;
/** The upgrader left on 2026-11-16: it keeps nothing since UPGRADE_RTP = 1, so a share of its «loss» would be a pure gift. */
export const REVSHARE_GAMES = ['case', 'battle'] as const;

/** A friend becomes active (counts towards the level) with a first real deposit of at least this many coins. */
export const REF_DEPOSIT_MIN = 10;

/**
 * A Stars deposit made with the payer's partner code gets this much more (iteration 35, the owner's «+15 % от кода
 * партнёра»). Stars only: brainrots can be deposited and withdrawn again, so a bonus on them would pay for the round
 * trip. The partner earns from the friend's losses as any referrer (RevShare above), never from the bonus.
 */
export const PARTNER_DEPOSIT_PERCENT = 15;

/**
 * «Крупные приглашения»: when a friend's net deposits since binding (deposits − finished withdrawals) pass a
 * threshold, the referrer gets 10 % of it on the referral balance, once per friend and threshold (1 000 → 100 B …) —
 * on top of RevShare. The owner asked for big rewards; what keeps them from bankrupting the house is the second
 * condition: the friend has also played REF_MILESTONE_TURNOVER × the threshold in cases and battles (HOUSE_GAMES)
 * since binding. Those keep 12 %, so 3× the threshold played earns the house ~36 % of it on average — more than this
 * 10 % plus RevShare (15 % of a net loss that can't pass the deposits), and two accounts depositing and withdrawing
 * can't farm it (withdrawals take the net back down, turnover costs them 12 % of everything played).
 */
export const REF_MILESTONE_TURNOVER = 3;
export const REF_MILESTONES = [
  { step: 1, from: 1_000, reward: 100 },
  { step: 2, from: 5_000, reward: 500 },
  { step: 3, from: 20_000, reward: 2_000 },
  { step: 4, from: 50_000, reward: 5_000 },
] as const;

/** The first threshold not paid yet (`paidStep` = the highest step paid for this friend, 0 if none). */
export const nextMilestone = (paidStep: number) => {
  const m = REF_MILESTONES.find((x) => x.step > paidStep);
  return m ? { step: m.step, from: m.from, reward: m.reward, turnover: m.from * REF_MILESTONE_TURNOVER } : null;
};

/** A personal referral code can be changed once a day; old codes keep pointing at their owner. */
export const REF_CODE_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/**
 * Games whose house result feeds cashback, the big-invite turnover and the media loss share: cases and battles, so a
 * rebate on losses can't turn a high-multiplier bet (crash, mines) into a sure profit. RevShare has its own list.
 */
export const HOUSE_GAMES = ['case', 'battle'] as const;

/** «Кейс за ник»: the Telegram name has to end with this tag. */
export const NICK_TAG = '@BrainrotCrash1';
export const NICK_CASE_COOLDOWN_MS = 12 * 60 * 60 * 1000;

export function hasNickTag(first: string, last?: string | null): boolean {
  const name = [first, last].filter(Boolean).join(' ').trim();
  return name.toLowerCase().endsWith(NICK_TAG.toLowerCase());
}

/** Weekly cashback: this share of a week's net loss on paid cases and battles, handed out on Fridays. */
/** Weekly cashback of a player without a rank; ranks raise it (shared/ranks.ts). */
export const CASHBACK_PERCENT = 3;
/** On a Friday the player collects every finished week they haven't collected yet, up to this many back. */
export const CASHBACK_WEEKS_BACK = 4;

/** Losing an upgrade with a stake of at least this much gives a consolation spin, at most once a day. */
export const CONSOLATION_MIN_STAKE = 300;
export const CONSOLATION_COOLDOWN_MS = 24 * 60 * 60 * 1000;
/** The consolation spin pays coins only; brainrots on its reel are decoration. */
export const CONSOLATION_PRIZES: readonly { coins: number; weight: number }[] = [
  { coins: 1, weight: 20 },
  { coins: 2, weight: 18 },
  { coins: 3, weight: 15 },
  { coins: 5, weight: 13 },
  { coins: 7, weight: 10 },
  { coins: 10, weight: 9 },
  { coins: 12, weight: 6 },
  { coins: 15, weight: 4 },
  { coins: 20, weight: 3 },
  { coins: 25, weight: 1.5 },
  { coins: 30, weight: 0.5 },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const MSK = 3 * HOUR;

/** Week number (weeks start on Monday 00:00 Moscow time). */
export function weekIndex(ms: number): number {
  const day = Math.floor((ms + MSK) / DAY); // day 0 = Thursday 1970-01-01
  return Math.floor((day + 3) / 7);
}

/** UTC ms when week `w` starts (Monday 00:00 MSK). */
export function weekStart(w: number): number {
  return (w * 7 - 3) * DAY - MSK;
}

/** RevShare is credited on Fridays at 17:00 MSK: the latest such moment at or before `ms`. */
export function lastRevShareMoment(ms: number): number {
  const friday = weekStart(weekIndex(ms)) + 4 * DAY + 17 * HOUR;
  return friday <= ms ? friday : friday - 7 * DAY;
}

/** The first crediting strictly after `ms`. */
export const nextRevShareMoment = (ms: number) => lastRevShareMoment(ms) + 7 * DAY;

/** Cashback is collected on Fridays (Moscow time) only. */
export const isCashbackDay = (ms: number) => new Date(ms + MSK).getUTCDay() === 5;

/** The Friday (00:00 MSK) when cashback can be collected next: today's when it is Friday already. */
export function cashbackDayStart(ms: number): number {
  const friday = weekStart(weekIndex(ms)) + 4 * DAY;
  return ms < friday + DAY ? friday : friday + 7 * DAY;
}

/** A media partner's code at a deposit (Stars or brainrots): +20 % (2026-11-04). */
export const MEDIA_PROMO_PERCENT = 20;
