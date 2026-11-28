/**
 * «Честная игра» — the player's seed pairs (shared/fair.ts). `fairRoll` is called inside the game's transaction: it
 * locks the active pair, uses the next nonce and, after the 20th game, reveals the pair and starts a new one.
 */
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { CLIENT_SEED_MAX, FAIR_GAMES_PER_PAIR, fairMessage, rollFromHex, validClientSeed } from '../shared/fair';
import type { Rng } from '../shared/random';
import type { Viewer } from './auth';
import { ms, num, q, tx, type Queryable } from './db';
import { bad } from './errors';

interface PairRow {
  id: string;
  server_seed: string;
  server_hash: string;
  client_seed: string;
  nonce: number;
  created_at: string;
  revealed_at: string | null;
}

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
const newServerSeed = () => randomBytes(32).toString('hex');
const newClientSeed = () => randomBytes(10).toString('hex');

/** Tests: outcomes forced through crypto.getRandomValues (their fixRandom) instead of the pair. Never set in the Worker. */
let override: Rng | null = null;
export function useFairOverride(rng: Rng | null) {
  override = rng;
}

async function insertPair(c: Queryable, userId: number, clientSeed = newClientSeed()) {
  const seed = newServerSeed();
  const { rows } = await c.query<PairRow>(
    `INSERT INTO fair_seeds (user_id, server_seed, server_hash, client_seed) VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) WHERE revealed_at IS NULL DO NOTHING RETURNING *`,
    [userId, seed, sha256(seed), clientSeed],
  );
  return rows[0];
}

async function activePair(c: Queryable, userId: number, lock: boolean): Promise<PairRow> {
  const sql = `SELECT * FROM fair_seeds WHERE user_id = $1 AND revealed_at IS NULL${lock ? ' FOR UPDATE' : ''}`;
  let row = (await c.query<PairRow>(sql, [userId])).rows[0];
  if (!row) row = (await insertPair(c, userId)) ?? (await c.query<PairRow>(sql, [userId])).rows[0];
  return row!;
}

async function reveal(c: Queryable, pairId: string) {
  await c.query('UPDATE fair_seeds SET revealed_at = now() WHERE id = $1 AND revealed_at IS NULL', [pairId]);
}

/** The next number of the player's active pair (and what to keep in the drop's meta to check it later). */
export async function fairRoll(c: Queryable, userId: number): Promise<{ r: number; fair: { p: number; n: number } | null }> {
  if (override) return { r: override(), fair: null };
  const pair = await activePair(c, userId, true);
  const nonce = pair.nonce + 1;
  const r = rollFromHex(createHmac('sha256', pair.server_seed).update(fairMessage(pair.client_seed, nonce)).digest('hex'));
  await c.query('UPDATE fair_seeds SET nonce = $2 WHERE id = $1', [pair.id, nonce]);
  if (nonce >= FAIR_GAMES_PER_PAIR) {
    await reveal(c, pair.id);
    await insertPair(c, userId, pair.client_seed);
  }
  return { r, fair: { p: num(pair.id), n: nonce } };
}

/** `pickWeighted`/`rollUpgrade` take a synchronous rng: hand them the number rolled above. */
export const fixedRng = (r: number): Rng => () => r;

/** Settings → «Честная игра». */
export async function fairState(v: Viewer) {
  const active = await tx((c) => activePair(c, v.id, false));
  const past = await q<PairRow>(
    `SELECT * FROM fair_seeds WHERE user_id = $1 AND revealed_at IS NOT NULL ORDER BY id DESC LIMIT 5`,
    [v.id],
  );
  // The last games rolled by the pairs (2026-11-28, the owner: «честную игру понятнее, изи чекать»): each one can be
  // checked with one tap once its pair is revealed.
  const games = await q<{ id: string; game: string; result: string; meta: { p: number; n: number; r: number; chance?: number }; name: string | null; image: string | null; at: string }>(
    `SELECT d.id, d.game, d.result, jsonb_build_object('p', d.meta->'fair'->'p', 'n', d.meta->'fair'->'n', 'r', COALESCE(d.meta->'fair'->'r', d.meta->'r'),
                               'chance', CASE WHEN d.game = 'upgrade' THEN d.meta->'chance' END) AS meta,
            b.name, b.image, d.created_at AS at
       FROM drops d LEFT JOIN brainrots b ON b.id = COALESCE(d.brainrot_id, d.meta->>'to')
      WHERE d.user_id = $1 AND jsonb_typeof(d.meta->'fair') = 'object'
      ORDER BY d.created_at DESC LIMIT 15`,
    [v.id],
  );
  return {
    games: games.map((g) => ({
      id: num(g.id),
      game: g.game,
      win: g.result === 'win',
      pair: Number(g.meta.p),
      nonce: Number(g.meta.n),
      r: Number(g.meta.r),
      chance: g.meta.chance == null ? null : Number(g.meta.chance),
      name: g.name,
      image: g.image,
      at: ms(g.at)!,
    })),
    active: { id: num(active.id), hash: active.server_hash, clientSeed: active.client_seed, games: active.nonce, of: FAIR_GAMES_PER_PAIR },
    revealed: past.map((p) => ({
      id: num(p.id),
      seed: p.server_seed,
      hash: p.server_hash,
      clientSeed: p.client_seed,
      games: p.nonce,
      from: ms(p.created_at)!,
      to: ms(p.revealed_at)!,
    })),
  };
}

/** «Сменить пару сидов»: the active seed is revealed, a new one starts (with the same or a new client seed). */
export async function rotateFair(v: Viewer, body: { clientSeed?: unknown }) {
  const clientSeed = body.clientSeed === undefined || body.clientSeed === null || body.clientSeed === '' ? null : body.clientSeed;
  if (clientSeed !== null && !validClientSeed(clientSeed)) {
    throw bad('invalid', `Client seed — от 1 до ${CLIENT_SEED_MAX} символов, латиница, цифры и знаки, без пробелов`);
  }
  await tx(async (c) => {
    const pair = await activePair(c, v.id, true);
    await reveal(c, pair.id);
    await insertPair(c, v.id, (clientSeed as string | null) ?? pair.client_seed);
  });
  return fairState(v);
}
