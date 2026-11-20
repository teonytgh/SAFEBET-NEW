/** PIN for admins, owners and media partners (2026-11-20). */
export const PIN_LENGTH = 4;
/** Wrong tries in a row (PIN or recovery keyword) before an admin / media partner loses the role (owners only pause). */
export const PIN_MAX_FAILS = 3;
/** Owners can't lose their role: 3 wrong tries pause them for this long. */
export const PIN_OWNER_LOCK_MS = 15 * 60_000;
/** A session unlock lives at most this long; the app drops it as soon as it is minimised. */
export const PIN_TOKEN_TTL_MS = 12 * 3_600_000;
/** «Не спрашивать на этом устройстве»: a device unlock kept in the device's storage. */
export const PIN_DEVICE_TTL_MS = 30 * 86_400_000;
export const PIN_MAX_IPS = 10;
export const PIN_WORD_MIN = 3;
export const PIN_WORD_MAX = 64;
export const PIN_HINT_MAX = 100;
export const isPin = (s: unknown): s is string => typeof s === 'string' && /^\d{4}$/.test(s);
/** The keyword is compared without case and surrounding / repeated spaces: «Мама Птичка» = «мама  птичка». */
export const normWord = (s: string) => s.trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
export const isIp = (s: string) => /^(\d{1,3}\.){3}\d{1,3}$/.test(s) || (/^[0-9a-f:]+$/i.test(s) && s.includes(':') && s.length <= 39);
