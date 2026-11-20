/** PIN for admins, owners and media partners (2026-11-20). */
export const PIN_LENGTH = 4;
/** Wrong tries in a row before an admin / media partner loses the role (owners only pause). */
export const PIN_MAX_FAILS = 3;
/** Owners can't lose their role: 3 wrong tries pause them for this long. */
export const PIN_OWNER_LOCK_MS = 15 * 60_000;
/** An unlock token lives at most this long; the app drops it as soon as it is minimised. */
export const PIN_TOKEN_TTL_MS = 12 * 3_600_000;
export const isPin = (s: unknown): s is string => typeof s === 'string' && /^\d{4}$/.test(s);
