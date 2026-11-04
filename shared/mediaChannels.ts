/**
 * Media channels (2026-11-04, the owner: «чтоб ютуберы могли подключить свои аккаунты, проект чекал стату и действовал»).
 * A channel is linked by a code the media puts in the channel's description for a minute; YouTube and Twitch are
 * checked through their official APIs (YOUTUBE_API_KEY, TWITCH_CLIENT_ID/SECRET), TikTok — and any platform while its
 * key is missing — by an admin.
 */
export type ChannelPlatform = 'youtube' | 'twitch' | 'tiktok';
export const CHANNEL_PLATFORMS: ChannelPlatform[] = ['youtube', 'twitch', 'tiktok'];
export const CHANNEL_PLATFORM_NAME: Record<ChannelPlatform, string> = { youtube: 'YouTube', twitch: 'Twitch', tiktok: 'TikTok' };

/** Subscribers (followers) that reach a media level by themselves: level 2 / 3 / 4. */
export const SUBS_LEVELS: [number, 2 | 3 | 4][] = [
  [1_000, 2],
  [10_000, 3],
  [100_000, 4],
];
export function levelBySubs(subs: number): 1 | 2 | 3 | 4 {
  let l: 1 | 2 | 3 | 4 = 1;
  for (const [n, lvl] of SUBS_LEVELS) if (subs >= n) l = lvl;
  return l;
}

/** What an admin may give for one video. */
export const VIDEO_REWARD_MAX = { tickets: 2_000, coins: 1_000 };
export const VIDEO_REWARD_PRESETS = [
  { label: '100 билетов', tickets: 100, coins: 0 },
  { label: '300 билетов', tickets: 300, coins: 0 },
  { label: '50 B', tickets: 0, coins: 50 },
  { label: '150 B + 300 билетов', tickets: 300, coins: 150 },
];
/** Videos a media can hand in by hand a day. */
export const VIDEO_SUBMITS_PER_DAY = 5;

export interface ParsedChannel {
  platform: ChannelPlatform;
  /** @handle / login / channel id as written in the link. */
  handle: string;
  /** YouTube «UC…» id when the link has it. */
  id?: string;
  url: string;
}

/** A channel link → platform and handle; null for anything else. */
export function parseChannelUrl(raw: string): ParsedChannel | null {
  const s = raw.trim().replace(/^@/, '');
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, '').toLowerCase();
  const parts = u.pathname.split('/').filter(Boolean);
  if (host === 'youtube.com') {
    if (parts[0] === 'channel' && /^UC[\w-]{22}$/.test(parts[1] ?? '')) return { platform: 'youtube', handle: parts[1]!, id: parts[1]!, url: `https://www.youtube.com/channel/${parts[1]}` };
    const h = parts[0]?.startsWith('@') ? parts[0].slice(1) : parts[0] === 'c' || parts[0] === 'user' ? parts[1] : undefined;
    if (h && /^[\w.-]{3,40}$/.test(h)) return { platform: 'youtube', handle: h, url: `https://www.youtube.com/@${h}` };
    return null;
  }
  if (host === 'twitch.tv') {
    const h = parts[0];
    if (h && /^\w{3,25}$/.test(h)) return { platform: 'twitch', handle: h.toLowerCase(), url: `https://www.twitch.tv/${h.toLowerCase()}` };
    return null;
  }
  if (host === 'tiktok.com') {
    const h = parts[0]?.startsWith('@') ? parts[0].slice(1) : undefined;
    if (h && /^[\w.]{2,24}$/.test(h)) return { platform: 'tiktok', handle: h, url: `https://www.tiktok.com/@${h}` };
    return null;
  }
  return null;
}

/** A video link → platform and video id. */
export function parseVideoUrl(raw: string): { platform: ChannelPlatform; id: string; url: string } | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www|m)\./, '').toLowerCase();
  const parts = u.pathname.split('/').filter(Boolean);
  if (host === 'youtu.be' && parts[0]) return { platform: 'youtube', id: parts[0], url: `https://youtu.be/${parts[0]}` };
  if (host === 'youtube.com') {
    const id = u.searchParams.get('v') ?? (parts[0] === 'shorts' || parts[0] === 'live' ? parts[1] : undefined);
    if (id && /^[\w-]{6,20}$/.test(id)) return { platform: 'youtube', id, url: `https://youtu.be/${id}` };
  }
  if (host === 'twitch.tv' && parts[0] === 'videos' && /^\d+$/.test(parts[1] ?? '')) return { platform: 'twitch', id: parts[1]!, url: `https://www.twitch.tv/videos/${parts[1]}` };
  if (host === 'tiktok.com' && parts[1] === 'video' && /^\d+$/.test(parts[2] ?? '')) return { platform: 'tiktok', id: parts[2]!, url: `https://www.tiktok.com/${parts[0]}/video/${parts[2]}` };
  return null;
}
