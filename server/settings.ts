import { one, type Queryable } from './db';

export interface Maintenance {
  enabled: boolean;
  message: string;
}

export interface Settings {
  maintenance: Maintenance;
  demoDeposits: boolean;
}

export async function getSettings(): Promise<Settings> {
  const row = await one<{ maintenance: Maintenance | null; demo: { enabled: boolean } | null }>(
    `SELECT (SELECT value FROM settings WHERE key = 'maintenance') AS maintenance,
            (SELECT value FROM settings WHERE key = 'demo_deposits') AS demo`,
  );
  return {
    maintenance: { enabled: !!row?.maintenance?.enabled, message: row?.maintenance?.message ?? '' },
    demoDeposits: row?.demo?.enabled !== false,
  };
}

export async function setSetting(db: Queryable, key: 'maintenance' | 'demo_deposits', value: unknown) {
  await db.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [key, JSON.stringify(value)],
  );
}
