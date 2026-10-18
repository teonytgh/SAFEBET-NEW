type NetlifyGlobal = { env: { get(key: string): string | undefined } };

export function env(key: string): string | undefined {
  const netlify = (globalThis as { Netlify?: NetlifyGlobal }).Netlify;
  return netlify?.env.get(key) ?? process.env[key];
}

/** The app's public address: Netlify sets URL to the primary domain. */
export const siteUrl = () => (env('URL') ?? 'https://brainzone-app.netlify.app').replace(/\/$/, '');

/** Owners always have admin access and can never be removed, banned or frozen. */
export const OWNER_IDS: readonly number[] = [7263901569, 5283820522];

export function isOwnerId(id: number): boolean {
  return OWNER_IDS.includes(id);
}
