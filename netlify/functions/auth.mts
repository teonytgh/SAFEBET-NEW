import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Config } from '@netlify/functions';

const MAX_AGE_SECONDS = 24 * 60 * 60;

/** Validates Telegram Mini App initData: https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app */
export function verifyInitData(initData: string, botToken: string, nowSeconds = Math.floor(Date.now() / 1000)) {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(dataCheckString).digest();
  const given = Buffer.from(hash, 'hex');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!Number.isFinite(authDate) || nowSeconds - authDate > MAX_AGE_SECONDS) return null;

  const user = JSON.parse(params.get('user') ?? 'null') as {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    photo_url?: string;
  } | null;
  return user && typeof user.id === 'number' ? user : null;
}

export default async (req: Request) => {
  const botToken = Netlify.env.get('BOT_TOKEN');
  if (!botToken) return Response.json({ error: 'not_configured' }, { status: 500 });

  let initData = '';
  try {
    initData = String(((await req.json()) as { initData?: unknown }).initData ?? '');
  } catch {
    return Response.json({ error: 'bad_request' }, { status: 400 });
  }
  if (!initData || initData.length > 4096) return Response.json({ error: 'bad_request' }, { status: 400 });

  const user = verifyInitData(initData, botToken);
  if (!user) return Response.json({ error: 'invalid_signature' }, { status: 401 });

  return Response.json({
    user: {
      id: user.id,
      name: [user.first_name, user.last_name].filter(Boolean).join(' '),
      handle: user.username ? `@${user.username}` : null,
      photoUrl: user.photo_url ?? null,
    },
  });
};

export const config: Config = {
  path: '/api/auth',
  method: 'POST',
};
