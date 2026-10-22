import { one, type Queryable } from './db';
import { DEFAULT_STAR_RATE, STAR_RATE_MAX, STAR_RATE_MIN } from '../shared/stars';
import { DEFAULT_HALLOWEEN, type HalloweenEvent } from '../shared/halloween';
import { DEFAULT_TACOS, type TacosEvent } from '../shared/tacos';
import { DEFAULT_WITHDRAW_RULES, type WithdrawRules } from '../shared/withdraw';
import { DEFAULT_DEPOSIT_OPEN, DEPOSIT_SECTIONS, type DepositOpen } from '../shared/deposit';
import { EVENT_IDS, eventOn, type EventId, type EventsState, type Snap } from '../shared/events';
import { tacosActive } from '../shared/tacos';

export interface Maintenance {
  enabled: boolean;
  message: string;
}

export interface Settings {
  maintenance: Maintenance;
  /** Coins credited per Telegram Star. */
  starRate: number;
  /** x2 luck event end (ms) while it runs, else null. */
  luckUntil: number | null;
  /** The FUSE and upgrader events (the look only): their end while they run, else null. */
  fuseEventUntil: number | null;
  upgradeEventUntil: number | null;
  /** The last «Щелчок» while its events run, else null. */
  snap: Snap | null;
  /** Roblox accounts admins send brainrot-deposit trades to, saved from the bot. */
  tradeBots: string[];
  /** Free case conditions: subscription to this channel (null = none) and a share before every opening. */
  freeGate: FreeGate;
  withdrawRules: WithdrawRules;
  /** Хэллоуин-ивент «Ночной забег». */
  halloween: HalloweenEvent;
  /** «Raining Tacos» party event. */
  tacos: TacosEvent;
  /** Brainrot / gears deposits taking new requests. */
  depositOpen: DepositOpen;
  /** A site-wide message from an owner, shown as a banner in the app (null = none). */
  announcement: Announcement | null;
}

/** A global in-app message with the author's Telegram name and photo. */
export interface Announcement {
  text: string;
  authorName: string;
  authorPhoto: string | null;
  /** When it was posted (ms) — doubles as the id the client remembers for «dismissed». */
  at: number;
}


export interface FreeGate {
  channel: string | null;
  share: boolean;
}

export const DEFAULT_FREE_GATE: FreeGate = { channel: '@BrainrotCrash', share: true };

export type SettingKey =
  | 'maintenance'
  | 'stars'
  | 'luck'
  | 'trade_bots'
  | 'free_case_gate'
  | 'ref_settled_until'
  | 'withdraw_rules'
  | 'halloween'
  | 'tacos'
  | 'deposit_open'
  | 'announcement'
  | 'fuse_event'
  | 'upgrade_event'
  | 'snap';

/** Every setting as one row of columns — also folded into the profile query (`buildMe`), saving a round trip. */
export const SETTINGS_COLUMNS = `(SELECT value FROM settings WHERE key = 'maintenance') AS maintenance,
            (SELECT value FROM settings WHERE key = 'stars') AS stars,
            (SELECT value FROM settings WHERE key = 'luck') AS luck,
            (SELECT value FROM settings WHERE key = 'trade_bots') AS bots,
            (SELECT value FROM settings WHERE key = 'free_case_gate') AS gate,
            (SELECT value FROM settings WHERE key = 'withdraw_rules') AS withdraw,
            (SELECT value FROM settings WHERE key = 'halloween') AS halloween,
            (SELECT value FROM settings WHERE key = 'tacos') AS tacos,
            (SELECT value FROM settings WHERE key = 'announcement') AS announcement,
            (SELECT value FROM settings WHERE key = 'deposit_open') AS deposit_open,
            (SELECT value FROM settings WHERE key = 'fuse_event') AS fuse_event,
            (SELECT value FROM settings WHERE key = 'upgrade_event') AS upgrade_event,
            (SELECT value FROM settings WHERE key = 'snap') AS snap`;

export type SettingsRow = {
  maintenance: Maintenance | null;
  stars: { rate?: unknown } | null;
  luck: { until?: unknown } | null;
  bots: unknown;
  gate: { channel?: unknown; share?: unknown } | null;
  withdraw: Partial<Record<keyof WithdrawRules, unknown>> | null;
  halloween: { enabled?: unknown; endsAt?: unknown } | null;
  tacos: { enabled?: unknown; endsAt?: unknown } | null;
  announcement: { text?: unknown; authorName?: unknown; authorPhoto?: unknown; at?: unknown } | null;
  deposit_open: Partial<Record<string, unknown>> | null;
  fuse_event: { until?: unknown } | null;
  upgrade_event: { until?: unknown } | null;
  snap: { at?: unknown; endsAt?: unknown; events?: unknown } | null;
};

export async function getSettings(db?: Queryable): Promise<Settings> {
  const sql = `SELECT ${SETTINGS_COLUMNS}`;
  const row = db ? (await db.query<SettingsRow>(sql)).rows[0] : await one<SettingsRow>(sql);
  return settingsFromRow(row);
}

export function settingsFromRow(row: SettingsRow | undefined | null): Settings {
  const rate = Number(row?.stars?.rate);
  const until = Number(row?.luck?.until);
  return {
    maintenance: { enabled: !!row?.maintenance?.enabled, message: row?.maintenance?.message ?? '' },
    starRate: Number.isFinite(rate) && rate >= STAR_RATE_MIN && rate <= STAR_RATE_MAX ? rate : DEFAULT_STAR_RATE,
    luckUntil: Number.isFinite(until) && until > Date.now() ? until : null,
    fuseEventUntil: untilOf(row?.fuse_event),
    upgradeEventUntil: untilOf(row?.upgrade_event),
    snap: snapOf(row?.snap ?? null),
    tradeBots: Array.isArray(row?.bots) ? (row.bots as unknown[]).filter((b): b is string => typeof b === 'string') : [],
    freeGate: row?.gate
      ? { channel: typeof row.gate.channel === 'string' && row.gate.channel ? row.gate.channel : null, share: row.gate.share !== false }
      : DEFAULT_FREE_GATE,
    withdrawRules: withdrawRulesOf(row?.withdraw ?? null),
    halloween: halloweenOf(row?.halloween ?? null),
    tacos: tacosOf(row?.tacos ?? null),
    announcement: announcementOf(row?.announcement ?? null),
    depositOpen: Object.fromEntries(
      DEPOSIT_SECTIONS.map((s) => [s, row?.deposit_open && typeof row.deposit_open[s] === 'boolean' ? (row.deposit_open[s] as boolean) : DEFAULT_DEPOSIT_OPEN[s]]),
    ) as DepositOpen,
  };
}

const untilOf = (v: { until?: unknown } | null | undefined) => {
  const until = Number(v?.until);
  return Number.isFinite(until) && until > Date.now() ? until : null;
};

function snapOf(v: { at?: unknown; endsAt?: unknown; events?: unknown } | null): Snap | null {
  const at = Number(v?.at);
  const endsAt = Number(v?.endsAt);
  if (!Number.isFinite(at) || !Number.isFinite(endsAt) || endsAt <= Date.now()) return null;
  const events = Array.isArray(v?.events) ? (v.events as unknown[]).filter((e): e is EventId => (EVENT_IDS as readonly unknown[]).includes(e)) : [];
  return { at, endsAt, events };
}

/** Every event's end while it runs (what the app shows). */
export function eventsOf(s: Settings, now = Date.now()): EventsState {
  return {
    cases: eventOn(s.luckUntil, now) ? s.luckUntil : null,
    fuse: eventOn(s.fuseEventUntil, now) ? s.fuseEventUntil : null,
    upgrade: eventOn(s.upgradeEventUntil, now) ? s.upgradeEventUntil : null,
    tacos: tacosActive(s.tacos, now) ? s.tacos.endsAt : null,
  };
}

function halloweenOf(v: { enabled?: unknown; endsAt?: unknown } | null): HalloweenEvent {
  const endsAt = Number(v?.endsAt);
  return { enabled: v ? v.enabled !== false : DEFAULT_HALLOWEEN.enabled, endsAt: Number.isFinite(endsAt) && endsAt > 0 ? endsAt : DEFAULT_HALLOWEEN.endsAt };
}

function tacosOf(v: { enabled?: unknown; endsAt?: unknown } | null): TacosEvent {
  const endsAt = Number(v?.endsAt);
  return { enabled: v ? v.enabled === true : DEFAULT_TACOS.enabled, endsAt: Number.isFinite(endsAt) && endsAt > 0 ? endsAt : DEFAULT_TACOS.endsAt };
}

function announcementOf(v: { text?: unknown; authorName?: unknown; authorPhoto?: unknown; at?: unknown } | null): Announcement | null {
  const text = typeof v?.text === 'string' ? v.text.trim() : '';
  const at = Number(v?.at);
  if (!text || !Number.isFinite(at)) return null;
  return {
    text,
    authorName: typeof v?.authorName === 'string' && v.authorName ? v.authorName : 'BrainrotCrash',
    authorPhoto: typeof v?.authorPhoto === 'string' && v.authorPhoto ? v.authorPhoto : null,
    at,
  };
}

function withdrawRulesOf(v: Partial<Record<keyof WithdrawRules, unknown>> | null): WithdrawRules {
  const pick = (k: keyof WithdrawRules) => {
    const n = Number(v?.[k]);
    return Number.isFinite(n) && n >= 0 ? n : DEFAULT_WITHDRAW_RULES[k];
  };
  return { minValue: pick('minValue'), minItems: Math.round(pick('minItems')), minItemPrice: pick('minItemPrice') };
}

/** The x2 luck multiplier for case drops right now. */
export const luckMultiplier = (s: Pick<Settings, 'luckUntil'>) => (s.luckUntil ? 2 : 1);

export async function setSetting(db: Queryable, key: SettingKey, value: unknown) {
  await db.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)],
  );
}
