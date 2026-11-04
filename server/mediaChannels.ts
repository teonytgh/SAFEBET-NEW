import { assertActive, type Viewer } from './auth';
import { ensureSchema } from './autoMigrate';
import { bumpCatalogVersion } from './catalog';
import { ms, num, one, q, tx } from './db';
import { addMediaCoins } from './mediaCoins';
import { OWNER_IDS, env } from './env';
import { bad, forbidden, notFound } from './errors';
import { escapeHtml, notify } from './telegram';
import { int, oneOf, str } from './validate';
import { suggestMc } from '../shared/mediaCoins';
import {
  CHANNEL_PLATFORM_NAME,
  VIDEO_REWARD_MAX,
  VIDEO_SUBMITS_PER_DAY,
  parseChannelUrl,
  parseVideoUrl,
  type ChannelPlatform,
} from '../shared/mediaChannels';

/**
 * Media channels (2026-11-04): linking by a code in the channel's description, stats and live status from the official
 * YouTube Data API v3 (YOUTUBE_API_KEY; the uploads come from the channel's free RSS feed, so a check costs 2 quota
 * units) and Twitch Helix (TWITCH_CLIENT_ID + TWITCH_CLIENT_SECRET, an app token). TikTok has no open API: an admin
 * confirms it. Without a key the same platform falls back to an admin. Videos that link to the bot become requests for
 * an admin — a reward is never paid by itself (empty uploads would farm it).
 */

type Fetch = (url: string, init?: RequestInit) => Promise<Response>;
let transport: Fetch | null = null;
/** Tests replace YouTube/Twitch with a fake. */
export function useMediaFetch(fn: Fetch | null) {
  transport = fn;
  twitchToken = null;
}
const http: Fetch = (url, init) => (transport ?? fetch)(url, init);

const ytKey = () => env('YOUTUBE_API_KEY') || '';
const twitchId = () => env('TWITCH_CLIENT_ID') || '';
const twitchSecret = () => env('TWITCH_CLIENT_SECRET') || '';
export const apiReady = (p: ChannelPlatform) => (p === 'youtube' ? !!ytKey() : p === 'twitch' ? !!(twitchId() && twitchSecret()) : false);

/** The words that mark a video as ours: the bot's name or the media's own referral code. */
const BOT_MARK = 'braincrashbot';

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await http(url, init);
  if (!res.ok) throw new Error(`${new URL(url).hostname} ${res.status}`);
  return (await res.json()) as T;
}

// ---------- YouTube ----------

interface YtChannel {
  id: string;
  snippet: { title: string; description: string; thumbnails?: { default?: { url: string } } };
  statistics?: { subscriberCount?: string; viewCount?: string; videoCount?: string; hiddenSubscriberCount?: boolean };
}

async function ytChannel(c: { handle: string; external_id: string | null }): Promise<YtChannel | null> {
  const by = c.external_id ? `id=${encodeURIComponent(c.external_id)}` : /^UC[\w-]{22}$/.test(c.handle) ? `id=${c.handle}` : `forHandle=${encodeURIComponent('@' + c.handle)}`;
  const r = await json<{ items?: YtChannel[] }>(`https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&${by}&key=${ytKey()}`);
  return r.items?.[0] ?? null;
}

interface YtVideo {
  id: string;
  snippet: { title: string; description: string; publishedAt: string; liveBroadcastContent?: string };
  statistics?: { viewCount?: string };
}

/** The newest uploads (free RSS) and their details (1 unit for up to 50 ids). */
async function ytLatest(channelId: string): Promise<YtVideo[]> {
  const res = await http(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  if (!res.ok) return [];
  const xml = await res.text();
  const ids = [...xml.matchAll(/<yt:videoId>([\w-]+)<\/yt:videoId>/g)].map((m) => m[1]!).slice(0, 8);
  if (!ids.length) return [];
  const r = await json<{ items?: YtVideo[] }>(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${ids.join(',')}&key=${ytKey()}`);
  return r.items ?? [];
}

// ---------- Twitch ----------

let twitchToken: { token: string; until: number } | null = null;

async function twitchAuth(): Promise<string> {
  if (twitchToken && twitchToken.until > Date.now() + 60_000) return twitchToken.token;
  const r = await json<{ access_token: string; expires_in: number }>(
    `https://id.twitch.tv/oauth2/token?client_id=${twitchId()}&client_secret=${twitchSecret()}&grant_type=client_credentials`,
    { method: 'POST' },
  );
  twitchToken = { token: r.access_token, until: Date.now() + r.expires_in * 1000 };
  return r.access_token;
}

async function helix<T>(path: string): Promise<T> {
  const token = await twitchAuth();
  return json<T>(`https://api.twitch.tv/helix/${path}`, { headers: { 'Client-Id': twitchId(), Authorization: `Bearer ${token}` } });
}

interface TwUser {
  id: string;
  login: string;
  display_name: string;
  description: string;
  profile_image_url: string;
  view_count?: number;
}

const twUser = async (login: string) => (await helix<{ data: TwUser[] }>(`users?login=${encodeURIComponent(login)}`)).data[0] ?? null;

// ---------- Player: link, verify, submit ----------

interface ChannelRow {
  id: string;
  user_id: string;
  platform: ChannelPlatform;
  handle: string;
  url: string;
  external_id: string | null;
  code: string;
  status: 'pending' | 'review' | 'verified' | 'rejected';
  title: string | null;
  avatar: string | null;
  subscribers: string | null;
  views: string | null;
  videos: number | null;
  live: boolean;
  live_url: string | null;
  live_title: string | null;
  checked_at: string | null;
  verified_at: string | null;
}

export const channelView = (c: ChannelRow) => ({
  id: num(c.id),
  platform: c.platform,
  handle: c.handle,
  url: c.url,
  code: c.code,
  status: c.status,
  title: c.title,
  avatar: c.avatar,
  subscribers: c.subscribers === null ? null : num(c.subscribers),
  views: c.views === null ? null : num(c.views),
  videos: c.videos,
  live: c.live,
  liveUrl: c.live_url,
  liveTitle: c.live_title,
  checkedAt: ms(c.checked_at),
  /** Checked through the platform's API (else an admin confirms it). */
  auto: apiReady(c.platform),
});

const newCode = () => `BC-${Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('')}`;

async function mediaOnly(v: Viewer) {
  await ensureSchema();
  const u = await one<{ media_platform: string | null }>('SELECT media_platform FROM users WHERE id = $1', [v.id]);
  if (!u?.media_platform) throw forbidden('Это доступно только медиа-партнёрам');
}

export async function myChannels(userId: number) {
  const rows = await q<ChannelRow>(`SELECT * FROM media_channels WHERE user_id = $1 AND status <> 'rejected' ORDER BY id`, [userId]);
  const videos = await q<{ id: string; platform: string; url: string; title: string | null; views: string | null; published_at: string | null; status: string; reward_mc: string; kind: string }>(
    `SELECT id, platform, url, title, views, published_at, status, reward_mc, kind FROM media_videos WHERE user_id = $1 ORDER BY coalesce(published_at, created_at) DESC LIMIT 30`,
    [userId],
  );
  return {
    channels: rows.map(channelView),
    videos: videos.map((x) => ({
      id: num(x.id),
      platform: x.platform,
      url: x.url,
      title: x.title,
      views: x.views === null ? null : num(x.views),
      at: ms(x.published_at),
      status: x.status,
      kind: x.kind,
      mc: num(x.reward_mc),
    })),
  };
}

/** Starts linking a channel: it waits for the code in its description. */
export async function linkChannel(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  await mediaOnly(v);
  const p = parseChannelUrl(str(body.url, 'ссылка', 5, 200));
  if (!p) throw bad('bad_url', 'Не похоже на ссылку на канал YouTube, Twitch или TikTok');
  const mine = await one<{ n: string }>(`SELECT count(*) AS n FROM media_channels WHERE user_id = $1 AND status <> 'rejected'`, [v.id]);
  if (num(mine?.n) >= 5) throw bad('too_many', 'Не больше 5 каналов');
  const taken = await one<{ user_id: string }>(`SELECT user_id FROM media_channels WHERE platform = $1 AND lower(handle) = lower($2) AND status <> 'rejected'`, [p.platform, p.handle]);
  if (taken) throw bad('taken', num(taken.user_id) === v.id ? 'Этот канал уже добавлен' : 'Этот канал уже привязан к другому аккаунту — напиши в поддержку');
  const row = await one<ChannelRow>(
    `INSERT INTO media_channels (user_id, platform, handle, url, external_id, code, status) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [v.id, p.platform, p.handle, p.url, p.id ?? null, newCode(), apiReady(p.platform) ? 'pending' : 'review'],
  );
  if (!apiReady(p.platform)) await alertOwners(`🎬 Медиа просит подтвердить канал ${CHANNEL_PLATFORM_NAME[p.platform]}: ${escapeHtml(p.url)}\nКод в описании: <code>${row!.code}</code>\nАдминка → Медиа → Каналы.`);
  return channelView(row!);
}

/** Looks for the code in the channel's description; when found the channel is verified and its stats read. */
export async function verifyChannel(v: Viewer, idParam: string) {
  assertActive(v);
  await mediaOnly(v);
  const id = int(idParam, 'канал');
  const c = await one<ChannelRow>('SELECT * FROM media_channels WHERE id = $1 AND user_id = $2', [id, v.id]);
  if (!c) throw notFound('Канал не найден');
  if (c.status === 'verified') return channelView(c);
  if (!apiReady(c.platform)) {
    if (c.status !== 'review') await q(`UPDATE media_channels SET status = 'review' WHERE id = $1`, [id]);
    throw bad('review', 'Этот канал подтверждает админ — мы уже отправили ему заявку');
  }
  let found = false;
  let externalId = c.external_id;
  try {
    if (c.platform === 'youtube') {
      const ch = await ytChannel(c);
      if (!ch) throw bad('not_found', 'YouTube не нашёл такой канал — проверь ссылку');
      externalId = ch.id;
      found = ch.snippet.description.includes(c.code);
    } else {
      const u = await twUser(c.handle);
      if (!u) throw bad('not_found', 'Twitch не нашёл такой канал — проверь ссылку');
      externalId = u.id;
      found = u.description.includes(c.code);
    }
  } catch (e) {
    if (e instanceof Error && 'status' in e) throw e;
    throw bad('api_down', 'Площадка не ответила — попробуй через минуту');
  }
  if (!found) throw bad('no_code', `Код ${c.code} не найден в описании канала. Описание обновляется до пары минут — попробуй ещё раз.`);
  // Another account can't verify the same channel id under another handle.
  const dup = await one<{ id: string }>(`SELECT id FROM media_channels WHERE platform = $1 AND external_id = $2 AND status = 'verified' AND id <> $3`, [c.platform, externalId, id]);
  if (dup) throw bad('taken', 'Этот канал уже привязан к другому аккаунту');
  await q(`UPDATE media_channels SET status = 'verified', external_id = $2, verified_at = now() WHERE id = $1`, [id, externalId]);
  const fresh = await refreshChannel(id);
  return channelView(fresh!);
}

export async function unlinkChannel(v: Viewer, idParam: string) {
  assertActive(v);
  const id = int(idParam, 'канал');
  const r = await q(`UPDATE media_channels SET status = 'rejected', live = false WHERE id = $1 AND user_id = $2 RETURNING id`, [id, v.id]);
  if (!r.length) throw notFound('Канал не найден');
  await bumpCatalogVersion();
  return { ok: true };
}

/**
 * A video or a stream handed in for review (any platform): it waits for an admin, who sees its stats and what it
 * brought, and pays media coins. Telegram channel partners earn on referrals only.
 */
export async function submitVideo(v: Viewer, body: Record<string, unknown>) {
  assertActive(v);
  await mediaOnly(v);
  const u = await one<{ media_platform: string | null }>('SELECT media_platform FROM users WHERE id = $1', [v.id]);
  if (u?.media_platform === 'telegram') throw bad('telegram_partner', 'Партнёры-каналы зарабатывают на рефералах — ролики не сдаются');
  const kind = body.kind === 'stream' ? 'stream' : 'video';
  const raw = str(body.url, 'ссылка', 8, 300);
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) || null : null;
  let p: { platform: ChannelPlatform; id: string; url: string } | null = parseVideoUrl(raw);
  if (!p && kind === 'stream') {
    const ch = parseChannelUrl(raw);
    if (ch) p = { platform: ch.platform, id: `${ch.handle}:${Date.now()}`, url: ch.url };
  }
  if (!p) throw bad('bad_url', kind === 'stream' ? 'Нужна ссылка на стрим или канал' : 'Нужна ссылка на ролик YouTube, Twitch или TikTok');
  const today = await one<{ n: string }>(`SELECT count(*) AS n FROM media_videos WHERE user_id = $1 AND status <> 'none' AND created_at > now() - interval '24 hours'`, [v.id]);
  if (num(today?.n) >= VIDEO_SUBMITS_PER_DAY) throw bad('daily_cap', `Не больше ${VIDEO_SUBMITS_PER_DAY} ссылок в сутки`);
  let id: number;
  if (kind === 'video') {
    const was = await one<{ status: string; user_id: string }>(`SELECT status, user_id FROM media_videos WHERE platform = $1 AND video_id = $2 AND kind = 'video'`, [p.platform, p.id]);
    if (was && num(was.user_id) !== v.id && was.status !== 'none') throw bad('taken', 'Этот ролик уже сдал другой аккаунт');
    if (was?.status === 'pending') throw bad('already', 'Этот ролик уже на проверке');
    if (was && was.status !== 'none') throw bad('decided', 'Этот ролик уже рассмотрен');
    const row = await one<{ id: string; status: string; user_id: string }>(
      `INSERT INTO media_videos (user_id, platform, video_id, url, status, kind, note, published_at) VALUES ($1, $2, $3, $4, 'pending', 'video', $5, now())
       ON CONFLICT (platform, video_id) WHERE kind = 'video' DO UPDATE SET
         status = CASE WHEN media_videos.status = 'none' AND media_videos.user_id = EXCLUDED.user_id THEN 'pending' ELSE media_videos.status END,
         note = CASE WHEN media_videos.status = 'none' THEN EXCLUDED.note ELSE media_videos.note END
       RETURNING id, status, user_id, (xmax = 0) AS fresh`,
      [v.id, p.platform, p.id, p.url, note],
    );
    if (num(row!.user_id) !== v.id) throw bad('taken', 'Этот ролик уже сдал другой аккаунт');
    if (row!.status !== 'pending') throw bad('decided', 'Этот ролик уже рассмотрен');
    id = num(row!.id);
  } else {
    const row = await one<{ id: string }>(
      `INSERT INTO media_videos (user_id, platform, video_id, url, status, kind, note, published_at) VALUES ($1, $2, $3, $4, 'pending', 'stream', $5, now()) RETURNING id`,
      [v.id, p.platform, p.id, p.url, note],
    );
    id = num(row!.id);
  }
  await alertOwners(`🎬 Медиа сдал ${kind === 'stream' ? 'стрим' : 'ролик'} на проверку: ${escapeHtml(p.url)}\nАдминка → Медиа → «Итоги».`);
  return { id };
}

/** Views and title of a handed-in YouTube video / Twitch VOD (when the key is set); the rest stays as it was. */
async function fillSubmissionStats(rows: { id: string; platform: string; video_id: string; kind: string; checked_at: string | null }[]) {
  const due = rows.filter((x) => x.kind === 'video' && (!x.checked_at || Date.now() - Date.parse(x.checked_at) > 10 * 60_000));
  const yt = due.filter((x) => x.platform === 'youtube').map((x) => x.video_id);
  if (yt.length && apiReady('youtube')) {
    try {
      const r = await json<{ items?: (YtVideo & { liveStreamingDetails?: { concurrentViewers?: string } })[] }>(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${yt.slice(0, 50).join(',')}&key=${ytKey()}`,
      );
      for (const it of r.items ?? []) {
        await q(`UPDATE media_videos SET title = $3, views = $4, published_at = $5, checked_at = now() WHERE platform = 'youtube' AND video_id = $1 AND kind = $2`, [
          it.id,
          'video',
          it.snippet.title,
          it.statistics?.viewCount ? num(it.statistics.viewCount) : null,
          it.snippet.publishedAt,
        ]);
      }
    } catch (e) {
      console.error('yt stats', e);
    }
  }
  const tw = due.filter((x) => x.platform === 'twitch').map((x) => x.video_id);
  if (tw.length && apiReady('twitch')) {
    try {
      const r = await helix<{ data: { id: string; title: string; view_count: number; created_at: string }[] }>(`videos?${tw.slice(0, 20).map((x) => `id=${x}`).join('&')}`);
      for (const it of r.data) {
        await q(`UPDATE media_videos SET title = $2, views = $3, published_at = $4, checked_at = now() WHERE platform = 'twitch' AND video_id = $1 AND kind = 'video'`, [it.id, it.title, it.view_count, it.created_at]);
      }
    } catch (e) {
      console.error('twitch stats', e);
    }
  }
}

// ---------- Tick: stats, live, new videos ----------

/** Re-reads one verified channel; records new uploads that link to us as requests. Returns the fresh row. */
export async function refreshChannel(id: number): Promise<ChannelRow | undefined> {
  const c = await one<ChannelRow>('SELECT * FROM media_channels WHERE id = $1', [id]);
  if (!c || c.status !== 'verified' || !apiReady(c.platform)) return c;
  const ref = await one<{ ref_code: string | null }>('SELECT ref_code FROM users WHERE id = $1', [c.user_id]);
  const marks = [BOT_MARK, ref?.ref_code?.toLowerCase()].filter((x): x is string => !!x);
  let upd: Partial<{ title: string; avatar: string; subscribers: number | null; views: number | null; videos: number | null; live: boolean; live_url: string | null; live_title: string | null }> = {};
  const newVideos: { id: string; url: string; title: string; views: number | null; at: string; ours: boolean }[] = [];
  if (c.platform === 'youtube') {
    const ch = await ytChannel(c);
    if (!ch) return c;
    const latest = await ytLatest(ch.id);
    const live = latest.find((x) => x.snippet.liveBroadcastContent === 'live');
    upd = {
      title: ch.snippet.title,
      avatar: ch.snippet.thumbnails?.default?.url ?? null!,
      subscribers: ch.statistics?.hiddenSubscriberCount ? null : num(ch.statistics?.subscriberCount),
      views: num(ch.statistics?.viewCount),
      videos: num(ch.statistics?.videoCount),
      live: !!live,
      live_url: live ? `https://youtu.be/${live.id}` : null,
      live_title: live?.snippet.title ?? null,
    };
    for (const x of latest) {
      const text = `${x.snippet.title}\n${x.snippet.description}`.toLowerCase();
      newVideos.push({ id: x.id, url: `https://youtu.be/${x.id}`, title: x.snippet.title, views: x.statistics?.viewCount ? num(x.statistics.viewCount) : null, at: x.snippet.publishedAt, ours: marks.some((m) => text.includes(m)) });
    }
  } else {
    const u = await twUser(c.handle);
    if (!u) return c;
    const [streams, followers] = await Promise.all([
      helix<{ data: { title: string }[] }>(`streams?user_id=${u.id}`),
      helix<{ total: number }>(`channels/followers?broadcaster_id=${u.id}`).catch(() => null),
    ]);
    const s = streams.data[0];
    upd = {
      title: u.display_name,
      avatar: u.profile_image_url,
      subscribers: followers ? followers.total : num(c.subscribers) || null,
      live: !!s,
      live_url: s ? `https://www.twitch.tv/${u.login}` : null,
      live_title: s?.title ?? null,
    };
  }
  const wasLive = c.live;
  const row = await one<ChannelRow>(
    `UPDATE media_channels SET title = $2, avatar = $3, subscribers = $4, views = coalesce($5, views), videos = coalesce($6, videos),
       live = $7, live_url = $8, live_title = $9, checked_at = now() WHERE id = $1 RETURNING *`,
    [id, upd.title, upd.avatar ?? null, upd.subscribers ?? null, upd.views ?? null, upd.videos ?? null, upd.live ?? false, upd.live_url ?? null, upd.live_title ?? null],
  );
  // Uploads are kept for the stats only (2026-11-04, the owner: «автоматически не надо — пусть кидает ссылку»):
  // a reward is asked for by handing the link in, then an admin reviews it.
  for (const x of newVideos) {
    await q(
      `INSERT INTO media_videos (channel_id, user_id, platform, video_id, url, title, views, published_at, status, kind)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'none', 'video')
       ON CONFLICT (platform, video_id) WHERE kind = 'video' DO UPDATE SET views = EXCLUDED.views, title = EXCLUDED.title`,
      [id, c.user_id, c.platform, x.id, x.url, x.title, x.views, x.at],
    );
  }
  if (wasLive !== (row?.live ?? false)) await bumpCatalogVersion();
  return row;
}

/** The minute tick: a few channels per run, each at most every 5 minutes (the Worker's subrequest budget). */
export async function mediaChannelsTick() {
  if (!apiReady('youtube') && !apiReady('twitch')) return 0;
  const due = await q<{ id: string }>(
    `SELECT id FROM media_channels WHERE status = 'verified' AND platform = ANY($1) AND (checked_at IS NULL OR checked_at < now() - interval '5 minutes')
     ORDER BY checked_at NULLS FIRST LIMIT 5`,
    [(['youtube', 'twitch'] as const).filter(apiReady)],
  );
  let n = 0;
  for (const d of due) {
    try {
      await refreshChannel(num(d.id));
      n++;
    } catch (e) {
      console.error('media channel', d.id, e);
      await q('UPDATE media_channels SET checked_at = now() WHERE id = $1', [d.id]);
    }
  }
  return n;
}

/** Who is streaming right now (rides with the catalog): checked within the last 15 minutes. */
export async function liveMedia() {
  const rows = await q<{ platform: ChannelPlatform; title: string | null; live_url: string; live_title: string | null; avatar: string | null; first_name: string; last_name: string | null }>(
    `SELECT c.platform, c.title, c.live_url, c.live_title, c.avatar, u.first_name, u.last_name FROM media_channels c JOIN users u ON u.id = c.user_id
     WHERE c.status = 'verified' AND c.live AND c.live_url IS NOT NULL AND c.checked_at > now() - interval '15 minutes' AND u.media_platform IS NOT NULL
     ORDER BY c.subscribers DESC NULLS LAST LIMIT 5`,
  ).catch(() => []);
  return rows.map((r) => ({ platform: r.platform, channel: r.title ?? [r.first_name, r.last_name].filter(Boolean).join(' '), url: r.live_url, title: r.live_title, avatar: r.avatar }));
}

/** The largest verified audience of a media (for the level). */
export async function maxSubscribers(userId: number): Promise<number> {
  const r = await one<{ m: string | null }>(`SELECT max(subscribers) AS m FROM media_channels WHERE user_id = $1 AND status = 'verified'`, [userId]).catch(() => null);
  return num(r?.m);
}

// ---------- Admin ----------

export async function adminMediaChannels() {
  await ensureSchema();
  const pendingRaw = await q<{ id: string; platform: string; video_id: string; kind: string; checked_at: string | null }>(
    `SELECT id, platform, video_id, kind, checked_at FROM media_videos WHERE status = 'pending'`,
  );
  await fillSubmissionStats(pendingRaw);
  const [channels, videos] = await Promise.all([
    q<ChannelRow & { first_name: string; last_name: string | null; username: string | null }>(
      `SELECT c.*, u.first_name, u.last_name, u.username FROM media_channels c JOIN users u ON u.id = c.user_id
       WHERE c.status <> 'rejected' ORDER BY (c.status = 'review') DESC, c.subscribers DESC NULLS LAST LIMIT 200`,
    ),
    // What each submission brought: friends who joined by the media's link within 3 days after it, how many of them
    // deposited and how much — the review's suggestion is built from these and the views.
    q<{ id: string; user_id: string; platform: string; kind: string; url: string; title: string | null; note: string | null; views: string | null; published_at: string | null; status: string; reward_mc: string; first_name: string; last_name: string | null; username: string | null; created_at: string; joined: number; active: number; deposits: string; media_platform: string | null }>(
      `SELECT v.id, v.user_id, v.platform, v.kind, v.url, v.title, v.note, v.views, v.published_at, v.status, v.reward_mc, v.created_at,
              u.first_name, u.last_name, u.username, u.media_platform,
              (SELECT count(*)::int FROM users f WHERE f.referred_by = v.user_id AND f.referred_at BETWEEN coalesce(v.published_at, v.created_at) AND coalesce(v.published_at, v.created_at) + interval '3 days') AS joined,
              (SELECT count(*)::int FROM users f WHERE f.referred_by = v.user_id AND f.ref_bonus_paid AND f.referred_at BETWEEN coalesce(v.published_at, v.created_at) AND coalesce(v.published_at, v.created_at) + interval '3 days') AS active,
              (SELECT coalesce(sum(p.credited), 0) FROM star_payments p JOIN users f ON f.id = p.user_id WHERE f.referred_by = v.user_id AND f.referred_at BETWEEN coalesce(v.published_at, v.created_at) AND coalesce(v.published_at, v.created_at) + interval '3 days')
                + (SELECT coalesce(sum(d.credited), 0) FROM item_deposits d JOIN users f ON f.id = d.user_id WHERE d.status = 'credited' AND f.referred_by = v.user_id AND f.referred_at BETWEEN coalesce(v.published_at, v.created_at) AND coalesce(v.published_at, v.created_at) + interval '3 days') AS deposits
       FROM media_videos v JOIN users u ON u.id = v.user_id WHERE v.status IN ('pending', 'approved', 'rejected')
       ORDER BY (v.status = 'pending') DESC, v.created_at DESC LIMIT 100`,
    ),
  ]);
  const who = (r: { first_name: string; last_name: string | null; username: string | null }) => [r.first_name, r.last_name].filter(Boolean).join(' ') + (r.username ? ` (@${r.username})` : '');
  return {
    keys: { youtube: apiReady('youtube'), twitch: apiReady('twitch') },
    channels: channels.map((c) => ({ ...channelView(c), userId: num(c.user_id), who: who(c) })),
    videos: videos.map((x) => {
      const stats = { views: x.views === null ? null : num(x.views), joined: x.joined, active: x.active, deposits: num(x.deposits) };
      return {
        id: num(x.id),
        userId: num(x.user_id),
        who: who(x),
        mediaPlatform: x.media_platform,
        platform: x.platform,
        kind: x.kind as 'video' | 'stream',
        url: x.url,
        title: x.title,
        note: x.note,
        ...stats,
        at: ms(x.published_at) ?? ms(x.created_at),
        status: x.status,
        mc: num(x.reward_mc),
        /** What the review suggests paying (the admin decides). */
        suggested: suggestMc(stats),
      };
    }),
  };
}

export async function adminChannelAction(admin: Viewer, idParam: string, body: Record<string, unknown>) {
  const id = int(idParam, 'канал');
  const action = oneOf(body.action, 'действие', ['approve', 'reject'] as const);
  const c = await one<ChannelRow>('SELECT * FROM media_channels WHERE id = $1', [id]);
  if (!c) throw notFound('Канал не найден');
  await tx(async (cx) => {
    await cx.query(`UPDATE media_channels SET status = $2, verified_at = CASE WHEN $2 = 'verified' THEN now() ELSE verified_at END WHERE id = $1`, [id, action === 'approve' ? 'verified' : 'rejected']);
    if (action === 'approve' && body.subscribers !== undefined && body.subscribers !== '') {
      await cx.query('UPDATE media_channels SET subscribers = $2 WHERE id = $1', [id, int(body.subscribers, 'подписчики', 0, 1_000_000_000)]);
    }
    await cx.query(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)`, [admin.id, `media_channel_${action}`, c.user_id, JSON.stringify({ id, url: c.url })]);
  });
  await notify(num(c.user_id), action === 'approve' ? `✅ Канал ${escapeHtml(c.url)} подтверждён — статистика в Медиа-панели.` : `❌ Канал ${escapeHtml(c.url)} не подтверждён.`);
  if (action === 'approve') await refreshChannel(id).catch(() => undefined);
  return { ok: true };
}

/** An admin decides on a video/stream: approve pays media coins (0 = approved without pay), once. */
export async function adminVideoAction(admin: Viewer, idParam: string, body: Record<string, unknown>) {
  const id = int(idParam, 'ролик');
  const action = oneOf(body.action, 'действие', ['approve', 'reject'] as const);
  const mc = action === 'approve' ? int(body.mc ?? 0, 'медиа-койны', 0, VIDEO_REWARD_MAX.mc) : 0;
  const r = await tx(async (c) => {
    const { rows } = await c.query<{ user_id: string; url: string; status: string; kind: string }>('SELECT user_id, url, status, kind FROM media_videos WHERE id = $1 FOR UPDATE', [id]);
    const x = rows[0];
    if (!x) throw notFound('Ролик не найден');
    if (x.status !== 'pending') throw bad('decided', 'Уже рассмотрено');
    const uid = num(x.user_id);
    await c.query(`UPDATE media_videos SET status = $2, reward_mc = $3, decided_by = $4, decided_at = now() WHERE id = $1`, [id, action === 'approve' ? 'approved' : 'rejected', mc, admin.id]);
    if (mc > 0) await addMediaCoins(c, uid, mc, x.kind === 'stream' ? 'stream' : 'video', String(id), admin.id);
    await c.query(`INSERT INTO admin_log (admin_id, action, target_user, details) VALUES ($1, $2, $3, $4::jsonb)`, [admin.id, `media_video_${action}`, uid, JSON.stringify({ id, mc })]);
    return { uid, url: x.url, kind: x.kind };
  });
  const what = r.kind === 'stream' ? 'Стрим' : 'Ролик';
  await notify(r.uid, action === 'approve' ? `🎬 ${what} засчитан${mc ? `: <b>+${mc} медиа-койнов</b>` : ''}. Спасибо!\n${escapeHtml(r.url)}` : `${what} не засчитан: ${escapeHtml(r.url)}`);
  return { ok: true, mc };
}

function alertOwners(html: string) {
  return Promise.all(OWNER_IDS.map((uid) => notify(uid, html))).catch(() => undefined);
}
