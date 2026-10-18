/** Withdrawal rules shared by the server (enforces them) and the app (explains them before sending). */

export interface WithdrawRules {
  /** A request is fine with this much in total… */
  minValue: number;
  /** …or with at least this many brainrots. */
  minItems: number;
  /** Brainrots cheaper than this («хлам») never go out. */
  minItemPrice: number;
}

/** Defaults (the admin changes them in the panel): 100 B or 2 brainrots; cheaper than Garama And Madundung is junk. */
export const DEFAULT_WITHDRAW_RULES: WithdrawRules = { minValue: 100, minItems: 2, minItemPrice: 45 };

export const MAX_WITHDRAW_ITEMS = 20;
/** Time the player has to send the trade once it is their turn. */
export const WITHDRAW_TRADE_MS = 5 * 60 * 1000;
/** Both sides get a heads-up this long before the scheduled time. */
export const WITHDRAW_REMIND_MS = 5 * 60 * 1000;

export type WithdrawStatus = 'pending' | 'scheduled' | 'trading' | 'expired' | 'done' | 'rejected' | 'cancelled';
export const OPEN_WITHDRAW_STATUSES: readonly WithdrawStatus[] = ['pending', 'scheduled', 'trading', 'expired'];
/** Before the first trade window the player may take the items back; after it only an admin closes the request. */
export const CANCELLABLE_WITHDRAW_STATUSES: readonly WithdrawStatus[] = ['pending', 'scheduled'];

export const WITHDRAW_STATUS_LABEL: Record<WithdrawStatus, string> = {
  pending: 'На подборе',
  scheduled: 'Назначен',
  trading: 'Трейд',
  expired: 'Время вышло',
  done: 'Выведено',
  rejected: 'Отклонён',
  cancelled: 'Отменён',
};

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 2 });

/** Why this brainrot can't be withdrawn at all, or null. */
export function withdrawBlock(b: { price: number; withdrawable: boolean; status?: string }, rules: WithdrawRules): string | null {
  if (b.status === 'deleted' || !b.withdrawable) return 'Этот брейнрот не выводится';
  if (b.price < rules.minItemPrice) return `Хлам дешевле ${fmt(rules.minItemPrice)} B не выводится`;
  return null;
}

/** Why this selection can't be sent, or null when it is fine. */
export function withdrawProblem(selected: readonly { name: string; price: number }[], rules: WithdrawRules): string | null {
  if (!selected.length) return 'Выбери брейнротов для вывода';
  if (selected.length > MAX_WITHDRAW_ITEMS) return `За один вывод — не больше ${MAX_WITHDRAW_ITEMS} брейнротов`;
  const total = selected.reduce((s, b) => s + b.price, 0);
  if (total >= rules.minValue || selected.length >= rules.minItems) return null;
  const example = selected.length === 1 ? ` (например, ${rules.minItems} × ${selected[0]!.name})` : '';
  return `Вывод — от ${rules.minItems} брейнротов${example} или на сумму от ${fmt(rules.minValue)} B`;
}

const MSK_OFFSET_MS = 3 * 60 * 60 * 1000;

/**
 * An admin's date in Moscow time: «19.10 18:30», «19.10.2026 18:30» or just «18:30» (today, or tomorrow if that
 * time has passed). Returns ms, or null when it can't be read or isn't within the next 30 days.
 */
export function parseMskDate(text: string, now = Date.now()): number | null {
  const m = /^\s*(?:(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\s+)?(\d{1,2})[:.](\d{2})\s*$/.exec(text);
  if (!m) return null;
  const msk = new Date(now + MSK_OFFSET_MS);
  const hours = Number(m[4]);
  const minutes = Number(m[5]);
  if (hours > 23 || minutes > 59) return null;
  let year = msk.getUTCFullYear();
  let month = msk.getUTCMonth();
  let day = msk.getUTCDate();
  if (m[1]) {
    day = Number(m[1]);
    month = Number(m[2]) - 1;
    if (m[3]) year = Number(m[3].length === 2 ? `20${m[3]}` : m[3]);
    if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  }
  let at = Date.UTC(year, month, day, hours, minutes) - MSK_OFFSET_MS;
  const check = new Date(at + MSK_OFFSET_MS);
  if (check.getUTCDate() !== day || check.getUTCMonth() !== month) return null;
  if (!m[1] && at < now - 60_000) at += 24 * 60 * 60 * 1000;
  // A date without a year that has already passed means next year.
  if (m[1] && !m[3] && at < now - 60_000) at = Date.UTC(year + 1, month, day, hours, minutes) - MSK_OFFSET_MS;
  if (at < now - 60_000 || at > now + 30 * 24 * 60 * 60 * 1000) return null;
  return at;
}

const mskFormat = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

/** «19 октября, 18:30 МСК». */
export const formatMsk = (at: number) => `${mskFormat.format(at)} МСК`;
