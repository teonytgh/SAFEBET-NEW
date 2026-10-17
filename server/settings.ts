import { one, type Queryable } from './db';
import { DEFAULT_STAR_RATE, STAR_RATE_MAX, STAR_RATE_MIN } from '../shared/stars';

export interface Maintenance {
  enabled: boolean;
  message: string;
}

export interface Settings {
  maintenance: Maintenance;
  demoDeposits: boolean;
  /** Coins credited per Telegram Star. */
  starRate: number;
  /** x2 luck event end (ms) while it runs, else null. */
  luckUntil: number | null;
  /** Roblox accounts admins send brainrot-deposit trades to, saved from the bot. */
  tradeBots: string[];
}

export type SettingKey = 'maintenance' | 'demo_deposits' | 'stars' | 'luck' | 'trade_bots';

export async function getSettings(db?: Queryable): Promise<Settings> {
  const sql = `SELECT (SELECT value FROM settings WHERE key = 'maintenance') AS maintenance,
            (SELECT value FROM settings WHERE key = 'demo_deposits') AS demo,
            (SELECT value FROM settings WHERE key = 'stars') AS stars,
            (SELECT value FROM settings WHERE key = 'luck') AS luck,
            (SELECT value FROM settings WHERE key = 'trade_bots') AS bots`;
  type Row = { maintenance: Maintenance | null; demo: { enabled: boolean } | null; stars: { rate?: unknown } | null; luck: { until?: unknown } | null; bots: unknown };
  const row = db ? (await db.query<Row>(sql)).rows[0] : await one<Row>(sql);
  const rate = Number(row?.stars?.rate);
  const until = Number(row?.luck?.until);
  return {
    maintenance: { enabled: !!row?.maintenance?.enabled, message: row?.maintenance?.message ?? '' },
    demoDeposits: row?.demo?.enabled !== false,
    starRate: Number.isFinite(rate) && rate >= STAR_RATE_MIN && rate <= STAR_RATE_MAX ? rate : DEFAULT_STAR_RATE,
    luckUntil: Number.isFinite(until) && until > Date.now() ? until : null,
    tradeBots: Array.isArray(row?.bots) ? (row.bots as unknown[]).filter((b): b is string => typeof b === 'string') : [],
  };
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
