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
}

export async function getSettings(): Promise<Settings> {
  const row = await one<{ maintenance: Maintenance | null; demo: { enabled: boolean } | null; stars: { rate?: unknown } | null }>(
    `SELECT (SELECT value FROM settings WHERE key = 'maintenance') AS maintenance,
            (SELECT value FROM settings WHERE key = 'demo_deposits') AS demo,
            (SELECT value FROM settings WHERE key = 'stars') AS stars`,
  );
  const rate = Number(row?.stars?.rate);
  return {
    maintenance: { enabled: !!row?.maintenance?.enabled, message: row?.maintenance?.message ?? '' },
    demoDeposits: row?.demo?.enabled !== false,
    starRate: Number.isFinite(rate) && rate >= STAR_RATE_MIN && rate <= STAR_RATE_MAX ? rate : DEFAULT_STAR_RATE,
  };
}

export async function setSetting(db: Queryable, key: 'maintenance' | 'demo_deposits' | 'stars', value: unknown) {
  await db.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)],
  );
}
