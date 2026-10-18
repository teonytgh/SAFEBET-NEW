import { ms, num, one, q } from './db';
import { notFound } from './errors';
import { publicName } from './catalog';
import { userTitles } from './me';
import type { UserRow } from './users';

/** What any player may see about another one: no balance, no Telegram ID. */
export async function publicProfile(publicId: string) {
  if (!/^[A-Z2-9]{10}$/.test(publicId)) throw notFound('Игрок не найден');
  const user = await one<UserRow>('SELECT * FROM users WHERE public_id = $1', [publicId]);
  if (!user) throw notFound('Игрок не найден');
  const id = num(user.id);
  const [titles, best, inventory] = await Promise.all([
    userTitles(id),
    one<{ brainrot_id: string; created_at: string }>(
      `SELECT d.brainrot_id, d.created_at FROM drops d JOIN brainrots b ON b.id = d.brainrot_id
       WHERE d.user_id = $1 AND d.result = 'win' ORDER BY b.price DESC, d.created_at DESC LIMIT 1`,
      [id],
    ),
    q<{ brainrot_id: string; count: string }>(
      `SELECT i.brainrot_id, count(*) AS count FROM inventory i JOIN brainrots b ON b.id = i.brainrot_id
       WHERE i.user_id = $1 GROUP BY i.brainrot_id, b.price ORDER BY b.price DESC LIMIT 60`,
      [id],
    ),
  ]);
  return {
    publicId: user.public_id,
    // Other players never get the @username — only the name the player set in Telegram.
    name: publicName(user),
    photoUrl: user.photo_url,
    media: user.media_platform,
    titles,
    joinedAt: ms(user.created_at)!,
    bestDrop: best ? { brainrotId: best.brainrot_id, at: ms(best.created_at)! } : null,
    stats: {
      casesOpened: user.cases_opened,
      upgrades: user.upgrades,
      diceRolls: user.dice_rolls,
      crashRounds: user.crash_rounds,
      withdrawn: num(user.withdrawn_value),
    },
    inventory: inventory.map((i) => ({ brainrotId: i.brainrot_id, count: num(i.count) })),
  };
}

export type PublicProfile = Awaited<ReturnType<typeof publicProfile>>;
