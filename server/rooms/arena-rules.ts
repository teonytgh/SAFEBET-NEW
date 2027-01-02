import data from './arena-data.json';

/**
 * «Admin Abuse» island: the rules of the room — shows, story, challenges, votes, movement — restored one to one from the
 * game's own build (2027-01-02; the archive with its sources wasn't handed over) and checked against it command by
 * command in arena.test.ts. What the server does differently on purpose is marked [site].
 */
export type HostRole = 'owner' | 'mouse';
export interface Mods { [key: string]: number }
export interface ArenaPlayer {
  id: string; name: string; photo?: string; face?: number; admin: boolean; role?: HostRole; slot: number;
  x: number; z: number; yaw: number; air: number; warp: number;
  mods: Mods; bag: number[]; bot: boolean;
  mutation?: { key: string; end: number } | null; gift?: { key: number; n: number };
}
interface Sender { name: string; photo?: string; face?: number; id?: string; admin?: boolean; role?: string }
export interface Fx { seq: number; start: number; end: number; power: number; sender: Sender }
interface Try { last: number; round: number; chain: number; choice?: number }
export interface Game {
  key: string; start: number; end: number; seed: number; question: string; options: string[];
  scores: Record<string, number>; tries: Record<string, Try>; target: number; taken: number[];
}
type Line = [number, string, string, number];
export interface ArenaState {
  players: Record<string, ArenaPlayer>;
  fx: Record<string, Fx>;
  world: Record<string, string | number | boolean>;
  history: unknown[];
  chat: { id: string; admin: boolean; name: string; text: string; at: number; n: number }[];
  pinned: ArenaState['chat'][number] | null;
  poll: { key: string; until: number; votes: Record<string, number>; actor: Sender } | null;
  verdict: { text: string; until: number } | null;
  phase: string;
  sound: { key: string; n: number } | null;
  audioStop: number;
  volume: number;
  story: { index: number; owner: string; start: number; global: boolean; end: number; pauseAt?: number } | null;
  show: { start: number; actor: Sender; lines: Line[]; index: number; lights: boolean; won?: boolean } | null;
  game: Game | null;
  result: { key: string; winners: string[]; points: number | undefined; answer?: string; end: number } | null;
  countUntil: number;
  notice: { sender: Sender; text: string; color: string; style: string; bell: boolean; pin: boolean; until: number; n: number } | null;
  seq: number;
  revealed?: boolean;
  /** The quiz's right answer. [site] never leaves the server (`wire`). */
  answer?: number;
}
/** What a command did besides changing the state; the room turns it into the journal and closed sockets. */
export interface Outcome { disconnect?: string; ban?: boolean; gift?: { item: number; to: string[] }; mute?: string }
type Cmd = Record<string, unknown> & { type?: unknown };

const D = data as unknown as {
  stories: { title: string; at?: number; game?: string; length: number }[];
  events: string[]; games: string[]; mutations: string[]; gifts: string[]; skies: string[]; world: Record<string, string | number | boolean>;
  sounds: string[]; playerActions: string[]; phases: string[];
  polls: Record<string, { title: string; options: [string, string][] }>;
  autoShows: Record<string, unknown[][]>; endings: Record<string, string[][]>;
  pads: [number, number][]; ring: [number, number][];
};
export const ARENA_GIFTS = D.gifts;
/** The badge every winner of a challenge gets. */
export const WINNER_ITEM = 5;
const SECONDS = 1000;
const START_LOCKED = ['freeze', 'tiles', 'milk', 'cheese', 'rescue'];
const TEAM = ['charge', 'rescue', 'cheese'];

const has = (o: object, k: unknown): k is string => typeof k === 'string' && Object.hasOwn(o, k);
const among = (list: string[], k: unknown): k is string => typeof k === 'string' && list.includes(k);
const text = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const clamp = (v: unknown, min: number, max: number, fallback = min) => {
  const n = Number(v);
  return v !== null && v !== '' && Number.isFinite(n) ? Math.max(min, Math.min(n, max)) : v === null || v === '' ? Math.max(min, Math.min(0, max)) : fallback;
};
const colour = (v: unknown, fallback: string) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v) : fallback);
function must(ok: unknown, message = 'Команда недоступна'): asserts ok {
  if (!ok) throw new ArenaError(message);
}
export class ArenaError extends Error {}

// ---------- The map ----------

const STATIONS = [[-6.15, 9.15, 0.82], [6.15, 9.15, -0.82], [-13.85, -2.15, 1.22], [13.85, -2.15, -1.22], [-6.85, -9.6, 0.42]] as const;
const inStation = (x: number, z: number) =>
  STATIONS.some(([sx, sz, yaw]) => {
    const dx = x - sx, dz = z - sz;
    if (Math.abs(dx) > 2.4 || Math.abs(dz) > 2.4) return false;
    const a = dx * Math.cos(yaw) - dz * Math.sin(yaw), b = dx * Math.sin(yaw) + dz * Math.cos(yaw);
    return Math.abs(a) < 1.55 && b > -1.23 && b < 1.56;
  });

/** The floor's height at a place, null = nobody can stand there. */
export function ground(x: number, z: number): number | null {
  const e = Math.abs(x), i = Math.abs(z);
  if (e > 24.53 || i > 18.56 || (e > 22.55 && i > 14.56) || (e > 20.55 && i > 16.55) || (Math.abs(e - 19.5) < 3.19 && Math.abs(i - 13.35) < 3.16) || (Math.abs(e - 3.1) < 0.93 && z > 16.58) || inStation(x, z)) return null;
  if (z < -11.73 && e < 14.75) return z < -14.34 || e > 8.07 || (e < 4.84 && z < -12.47) || Math.abs(e - 6.14) < 0.9 ? null : 1.62;
  if (z < -9 && e < 3.08) return 0.26 * Math.ceil((-z - 9) * 2) + 0.07;
  if (e >= 15 && e <= 22.22 && i < 7.18) return i > 6.57 || e > 21.67 ? null : i > 5 ? 0.285 * (1 + Math.floor((e - 15) * 2)) + 0.06 : 0.57 * (1 + Math.floor(e - 15)) + 0.14;
  if (Math.abs(e - 11.5) < 1.88 && Math.abs(i - 9.1) < 1.88) return 0.75;
  return Math.max(e, i) < 5.48 && e + i < 7.74 ? 0.81 : e < 2.5 ? 0.14 : 0.075;
}

/** Where the n-th guest stands: rows before the stage, the stands, or a challenge's start line. */
export function seat(n: number, game?: string): [number, number] {
  if (game === 'tiles') return [((n % 8) - 3.5) * 1.16, (Math.floor(n / 8) - 3) * 1.35];
  const col = n % 9, row = Math.floor(n / 9), x = Math.ceil(col / 2) * (col % 2 ? 1 : -1) * 2.19;
  if (game === 'freeze') {
    const c = n % 13;
    return [Math.ceil(c / 2) * (c % 2 ? 1 : -1) * 2.35, 14.3 + Math.floor(n / 13) * 0.73];
  }
  if (game && row === 2 && col >= 3 && col <= 6) return [Math.sign(x) * (Math.abs(x) < 5 ? 10.9 : 13.5), 12.5];
  if (game === 'milk') return [x, 6 + row * 1.72];
  if (!game && n >= 9) {
    const a = n - 9, side = a % 2 ? 1 : -1, r = Math.floor(a / 2);
    return r < 9 ? [side * (5.4 + (r % 3) * 3), -5.4 + Math.floor(r / 3) * 5.3] : r < 18 ? [side * (16.35 + Math.floor((r - 9) / 3) * 2.08), ((r % 3) - 1) * 3.55] : r === 19 ? [side * 13.86, 12.7] : [side * 13.86, -6 + (r - 18) * 3.55];
  }
  return [x, 14.3 - row * 2.5];
}

// ---------- Clocks of the challenges ----------

const arrow = (g: { seed: number }, n: number) => (Math.imul(g.seed + 173 + n * 1291, 2654435761) >>> 23) % 4;
function beat(g: Game, now: number) {
  const t = Math.max(0, now - g.start), round = Math.floor(t / 3e3), pos = t % 3e3;
  return { round, go: pos > 1e3 + arrow(g, round) * 330 && pos < 2860, green: t % 5400 < 3250, jump: pos > 1860 && pos < 2720 };
}
function waves(g: Game, now: number) {
  const t = Math.max(0, now - g.start);
  return { wave: (t % 4e3) * 0.011 - 22, pass: Math.floor(t / 4e3), cycle: Math.floor(t / 3e3), gone: t % 3e3 >= 2200 };
}
const padOf = (g: Game, now: number) => (Math.floor(Math.max(0, now - g.start) / 8e3) * 3 + g.seed) % 4;
const CHEESE = Array.from({ length: 25 }, (_, t) => [((t % 5) - 2) * 4, (Math.floor(t / 5) - 2) * 4 + 2] as const);
const TILES = Array.from({ length: 9 }, (_, t) => [((t % 3) - 1) * 2.95, (Math.floor(t / 3) - 1) * 2.95] as const);
const tileAt = (x: number, z: number) => TILES.findIndex(([a, b]) => Math.abs(x - a) < 1.51 && Math.abs(z - b) < 1.51);
const tileHolds = (n: number, g: Game, cycle: number) => n >= 0 && (n + g.seed + cycle) % 3 === 0;

// ---------- State ----------

export function newArena(): ArenaState {
  return { players: {}, fx: {}, world: { ...D.world }, history: [], chat: [], pinned: null, poll: null, verdict: null, phase: 'open', sound: null, audioStop: 0, volume: 0.65, story: null, show: null, game: null, result: null, countUntil: 0, notice: null, seq: 0 };
}
const card = (p: Sender): Sender => ({ name: p.name, photo: p.photo, face: p.face, id: p.id, admin: p.admin, role: p.role });

export function enter(s: ArenaState, who: { id: string; name: string; photo?: string; admin: boolean; role?: HostRole; face?: number; bag?: number[] }): ArenaPlayer {
  must(who.admin || s.phase === 'open', 'Вход временно закрыт');
  const taken = new Set(Object.values(s.players).map((p) => p.slot));
  let slot = 0;
  while (taken.has(slot)) slot++;
  const [x, z] = seat(slot, s.game?.key);
  const p: ArenaPlayer = {
    ...(card(who) as Pick<ArenaPlayer, 'photo' | 'face' | 'role'>), id: who.id, admin: who.admin,
    name: who.admin && who.role === 'owner' ? 'GLITCH' : who.admin && who.role === 'mouse' ? 'ТЕОНИТ' : who.name,
    slot, x, z, yaw: !s.game && Math.abs(x) > 15 ? Math.sign(x) * 1.17 : 0, air: 0, warp: 0, mods: {}, bag: [...(who.bag ?? [])], bot: false,
  };
  s.players[p.id] = p;
  return p;
}
function warp(s: ArenaState, p: ArenaPlayer, x: number, z: number) {
  Object.assign(p, { x, z, air: 0, warp: ++s.seq });
}
/** [site] Puts a player back where the server last saw them. */
export const pullBack = (s: ArenaState, p: ArenaPlayer) => warp(s, p, p.x, p.z);
function toSeat(s: ArenaState, p: ArenaPlayer, game?: string) {
  const [x, z] = seat(p.slot, game);
  warp(s, p, x, z);
}

function say(s: ArenaState, by: Sender, e: Cmd, now: number) {
  const body = text(e.text, 180);
  must(body, 'Напиши сообщение');
  const n = { sender: card(by), text: body, color: colour(e.color, '#ffffff'), style: among(['slide', 'pop', 'fade'], e.style) ? e.style : 'pop', bell: e.bell !== false, pin: !!e.pin, until: now + SECONDS * clamp(e.duration, 2, 60, 7), n: ++s.seq };
  s.notice = n;
  s.history.unshift(n);
  s.history.length = Math.min(20, s.history.length);
}
function fire(s: ArenaState, key: unknown, e: Cmd, now: number, by: Sender) {
  must(among(D.events, key));
  if (!e.stack) s.fx = {};
  if (key === 'bang' || key === 'collapse') { delete s.fx.bang; delete s.fx.collapse; }
  if (key === 'ufo' || key === 'tornado') { delete s.fx.ufo; delete s.fx.tornado; }
  if (key === 'giant') s.revealed = true;
  s.fx[key] = { seq: ++s.seq, start: now, end: now + SECONDS * clamp(e.duration, 3, 300, 150), power: clamp(e.power, 1, 3, 2), sender: card(by) };
}
function startGame(s: ArenaState, key: unknown, e: Cmd, now: number) {
  must(among(D.games, key));
  const options = key === 'quiz' && Array.isArray(e.options) ? e.options.slice(0, 4).map((o) => text(o, 42)) : [];
  if (key === 'quiz') must(options.length === 4 && options.every(Boolean) && text(e.question), 'Нужны вопрос и четыре ответа');
  s.answer = Math.floor(clamp(e.answer, 0, 3));
  const g: Game = { key, start: now + 3e3, end: now + 3e3 + SECONDS * clamp(e.duration, 10, 300, 30), seed: Math.floor(Math.random() * 4), question: text(e.question), options, scores: {}, tries: {}, target: Math.max(20, 15 * Object.values(s.players).filter((p) => !p.bot).length), taken: [] };
  s.game = g;
  s.result = null;
  if (key === 'cheese') g.target = 100;
  if (key === 'rescue') g.target = 4;
  if (START_LOCKED.includes(key)) for (const p of Object.values(s.players)) { toSeat(s, p, key); p.yaw = 0; }
}
const score = (g: Game, id: string, n: number) => (g.scores[id] = Math.max(0, (g.scores[id] || 0) + n));
const total = (g: Game) => Object.values(g.scores).reduce((a, b) => a + b, 0);
const tryOf = (g: Game, id: string): Try => (g.tries[id] ??= { last: 0, round: -1, chain: 0 });

function answer(s: ArenaState, p: ArenaPlayer, e: Cmd, now: number): string[] {
  const g = s.game;
  if (!g || now < g.start || now >= g.end) return [];
  const t = tryOf(g, p.id);
  if (now - t.last < 85) return [];
  t.last = now;
  const { round, go, jump } = beat(g, now);
  if (g.key === 'quiz') {
    if (t.choice == null && [0, 1, 2, 3].includes(e.choice as number)) t.choice = e.choice as number;
  } else if (g.key === 'charge') {
    score(g, p.id, 1);
    if (total(g) >= g.target) return finish(s, now);
  } else if (g.key === 'rhythm') {
    const right = e.choice === arrow(g, t.chain);
    t.chain = right ? t.chain + 1 : 0;
    score(g, p.id, right ? 1 : -1);
  } else if ((g.key === 'reaction' || g.key === 'jump') && t.round !== round) {
    t.round = round;
    score(g, p.id, (g.key === 'jump' ? jump : go) ? 1 : -1);
  }
  return [];
}

function move(s: ArenaState, p: ArenaPlayer, e: Cmd, now: number): string[] {
  const x = Number(e.x), z = Number(e.z);
  if (!Number.isFinite(x + z) || ground(x, z) === null || p.mods.freeze) return [];
  const g = s.game;
  if ((s.story && (!g || s.story.pauseAt != null)) || (g && START_LOCKED.includes(g.key) && now < g.start)) return [];
  const dist = Math.hypot(x - p.x, z - p.z), air = clamp(e.air, 0, 10);
  let won: string[] = [];
  if (g && now >= g.start && now < g.end) {
    const t = tryOf(g, p.id);
    if (g.key === 'cheese' || g.key === 'rescue') {
      const cheese = g.key === 'cheese';
      const i = (cheese ? CHEESE : D.pads).findIndex(([a, b]) => Math.hypot(a - x, b - z) < (cheese ? 1.56 : 2.1));
      if (i !== -1 && !g.taken.includes(i)) {
        g.taken.push(i);
        score(g, p.id, cheese ? 5 : 1);
        if (total(g) >= g.target) won = finish(s, now);
      }
    } else if (g.key === 'milk') {
      const { wave, pass } = waves(g, now);
      if (t.round !== pass && wave >= z - 0.58) {
        t.round = pass;
        if (air > 0.59 && Math.abs(z - wave) < 2.5) score(g, p.id, 1);
        else { toSeat(s, p, 'milk'); return []; }
      }
    } else if (g.key === 'tiles') {
      const { cycle, gone } = waves(g, now);
      if (gone && t.round !== cycle) {
        t.round = cycle;
        if (tileHolds(tileAt(x, z), g, cycle)) score(g, p.id, 1);
        else { toSeat(s, p, 'tiles'); return []; }
      }
    } else if (g.key === 'freeze') {
      if (!beat(g, now).green && dist > 0.06 && (now - g.start) % 5400 > 3500) {
        toSeat(s, p, g.key);
        g.scores[p.id] = 0;
        return [];
      }
      g.scores[p.id] = Math.max(0, Math.min(100, Math.floor(((14.3 - z) * 100) / 23.3)));
      if (g.scores[p.id] === 100) won = finish(s, now);
    } else if (g.key === 'sprint') {
      const [a, b] = D.ring[(g.scores[p.id] || 0) % 4]!;
      if (Math.hypot(x - a, z - b) < 2) score(g, p.id, 1);
    } else if (g.key === 'pads') {
      const round = Math.floor((now - g.start) / 8e3), [a, b] = D.pads[padOf(g, now)]!;
      if (t.round !== round && Math.hypot(x - a, z - b) < 2.15) { t.round = round; score(g, p.id, 1); }
    }
  }
  Object.assign(p, { x, z, yaw: clamp(e.yaw, -1e5, 1e5, 0), air });
  return won;
}

/** Ends the challenge; returns who earned the winner's badge just now. */
export function finish(s: ArenaState, now: number): string[] {
  const g = s.game;
  if (!g) return [];
  if (g.key === 'quiz') for (const [id, t] of Object.entries(g.tries)) g.scores[id] = +(t.choice === s.answer);
  const places = Object.entries(g.scores).filter(([id, n]) => s.players[id] && n > 0).sort((a, b) => b[1] - a[1]);
  const team = TEAM.includes(g.key), won = team ? total(g) >= g.target : g.key === 'freeze' ? places[0]?.[1] === 100 : places.length > 0;
  if (s.show) s.show.won = won;
  const winners = won ? places.filter(([, n]) => team || n === places[0]![1]).map(([id]) => s.players[id]!) : [];
  const fresh: string[] = [];
  for (const p of winners) if (!p.bag.includes(WINNER_ITEM)) { p.bag.push(WINNER_ITEM); fresh.push(p.id); }
  s.result = { key: g.key, winners: winners.map((p) => p.name), points: team ? total(g) : places[0]?.[1], answer: g.options[s.answer ?? 0], end: now + 7500 };
  if (won && !((s.fx.fireworks?.end ?? 0) > now + 6e3)) fire(s, 'fireworks', { duration: 6, stack: true }, now, { name: 'Финал', admin: true });
  s.game = null;
  if (s.story) { s.story.end = now + 3200; s.result.end = s.story.end; }
  return fresh;
}
export function clearScene(s: ArenaState) {
  if (s.show) s.world.lights = s.show.lights;
  Object.assign(s, { fx: {}, poll: null, verdict: null, game: null, story: null, show: null, result: null, countUntil: 0, notice: null, audioStop: ++s.seq });
}
function startShow(s: ArenaState, by: Sender, lines: unknown, now: number) {
  must(Array.isArray(lines) && lines.length > 0 && lines.length <= 50, 'Добавь от 1 до 50 шагов');
  const clean = lines.map((l): Line => {
    must(Array.isArray(l));
    const [at, kind, arg, len] = l as unknown[];
    must(among(D.events, kind) || among(['say', 'blackout', 'light', 'game', 'poll', 'ending'], kind));
    if (kind === 'ending') must(has(D.endings, arg));
    if (kind === 'poll') must(has(D.polls, arg));
    if (kind === 'say') must(text(arg), 'Впиши текст объявления');
    if (kind === 'game') must(among(D.games, arg) && arg !== 'quiz');
    return [clamp(at, 0, 3600), kind, text(arg), clamp(len, 3, 300, 15)];
  });
  clean.sort((a, b) => a[0] - b[0]);
  s.show = { start: now, actor: card(by), lines: clean, index: 0, lights: s.show?.lights ?? !!s.world.lights };
}
function chapter(s: ArenaState, index: number, now: number, owner: string, global: boolean, skip = 0) {
  const c = D.stories[index];
  s.game = null;
  s.result = null;
  if (index >= 1) s.revealed = true;
  if (!c) { s.story = null; return; }
  const start = now - skip * SECONDS;
  s.story = { index, owner, start, global, end: start + c.length * SECONDS };
  if (c.game) { startGame(s, c.game, { duration: c.length }, now); s.story.end = s.game!.end; }
}
function story(s: ArenaState, e: Cmd, now: number) {
  const st = s.story;
  if (e.key === 'stop') {
    if (st) { s.story = null; s.game = null; s.result = null; }
  } else if (e.key === 'start') {
    must(Number.isInteger(e.index) && D.stories[e.index as number]);
    clearScene(s);
    if (e.index === 0) s.revealed = false;
    chapter(s, e.index as number, now, 'GLITCH', !!e.global, e.index === 0 && e.guest ? 53 : 0);
  } else if (st) {
    if (e.key === 'next') chapter(s, st.index + 1, now, st.owner, st.global);
    else if (e.key === 'pause' && st.pauseAt == null) st.pauseAt = now;
    else if (e.key === 'resume' && st.pauseAt != null) {
      const gap = now - st.pauseAt;
      st.start += gap;
      st.end += gap;
      if (s.game) { s.game.start += gap; s.game.end += gap; }
      if (s.result) s.result.end += gap;
      delete st.pauseAt;
    }
  }
}
function openPoll(s: ArenaState, key: unknown, duration: unknown, by: Sender, now: number) {
  must(has(D.polls, key));
  s.poll = { key, until: now + clamp(duration, 10, 90, 25) * 1e3, votes: {}, actor: card(by) };
  s.verdict = null;
}
function closePoll(s: ArenaState, now: number) {
  const { key, votes, actor } = s.poll!;
  const a = Object.values(votes).filter((v) => v === 0).length, b = Object.keys(votes).length - a, names: string[] = [];
  for (const i of a === b ? (a ? [0, 1] : []) : [a > b ? 0 : 1]) {
    const [title, event] = D.polls[key]!.options[i]!;
    names.push(title);
    if (!((s.fx[event]?.end ?? 0) > now + 15e4)) fire(s, event, { stack: true }, now, actor);
  }
  s.verdict = { text: names.length ? `${names.join(' + ')} · ${a} — ${b}` : 'Голосов пока нет', until: now + 6500 };
  s.poll = null;
}

/** Everything that happens by the clock. Returns the ids that earned the winner's badge. */
export function advance(s: ArenaState, now: number): string[] {
  const won: string[] = [];
  if (s.poll && now >= s.poll.until) closePoll(s, now);
  if (s.verdict && now >= s.verdict.until) s.verdict = null;
  for (const [k, f] of Object.entries(s.fx)) if (now >= f.end) delete s.fx[k];
  for (const p of Object.values(s.players)) {
    for (const [k, end] of Object.entries(p.mods)) if (now >= end) delete p.mods[k];
    if (p.mutation && p.mutation.end <= now) p.mutation = null;
  }
  if (s.story?.pauseAt != null) return won;
  if (s.story && !s.game && now >= s.story.end) chapter(s, s.story.index + 1, now, s.story.owner, s.story.global);
  if (s.game && s.game.end <= now) won.push(...finish(s, now));
  if (s.notice && !s.notice.pin && s.notice.until <= now) s.notice = null;
  if (s.result && s.result.end <= now) s.result = null;
  if (s.countUntil && s.countUntil <= now) s.countUntil = 0;
  const show = s.show;
  while (show && show.index < show.lines.length) {
    const [at, kind, arg, len] = show.lines[show.index]!;
    if (now < show.start + at * 1e3) break;
    show.index++;
    if (kind === 'ending') {
      const [line, ...events] = D.endings[arg]![show.won ? 0 : 1]!;
      say(s, show.actor, { text: line, duration: 8 }, now);
      for (const ev of events) fire(s, ev, { stack: true, duration: len }, now, show.actor);
    } else if (kind === 'poll') openPoll(s, arg, len, show.actor, now);
    else if (kind === 'say') say(s, show.actor, { text: arg, duration: len }, now);
    else if (kind === 'game') { show.won = false; startGame(s, arg, { duration: len }, now); }
    else if (kind === 'light' || kind === 'blackout') s.world.lights = kind === 'light';
    else fire(s, kind, { stack: true, duration: len }, now, show.actor);
    if (show.index === show.lines.length) s.show = null;
  }
  return won;
}

function targets(s: ArenaState, who: unknown, me: ArenaPlayer): ArenaPlayer[] {
  const all = Object.values(s.players);
  if (!who || who === 'all') return all;
  if (who === 'random') return all.length ? [all[Math.floor(Math.random() * all.length)]!] : [];
  const id = who === 'self' ? me.id : who;
  must(has(s.players, id), 'Игрок вышел');
  return [s.players[id]!];
}

/** One message of a player. Viewers move, answer, vote and chat; everything below the admin line is a host's. */
export function command(s: ArenaState, me: ArenaPlayer, e: Cmd, now: number): { won: string[] } & Outcome {
  const done = (o: Outcome = {}, won: string[] = []) => ({ won, ...o });
  must(me && e && typeof e === 'object');
  if (e.type === 'move') return done({}, move(s, me, e, now));
  if (e.type === 'answer') return done({}, answer(s, me, e, now));
  if (e.type === 'vote') {
    must(s.poll && now < s.poll.until && (e.choice === 0 || e.choice === 1) && !me.mods.mute, 'Голосование недоступно');
    s.poll.votes[me.id] = e.choice;
    return done();
  }
  if (e.type === 'chat') {
    must(!me.mods.mute, 'Чат временно отключён');
    const body = text(e.text);
    must(body);
    s.chat.push({ id: me.id, admin: me.admin, name: me.name, text: body, at: now, n: ++s.seq });
    if (s.chat.length > 80) s.chat.shift();
    return done();
  }
  must(me.admin, 'Нужны права ведущего');
  switch (e.type) {
    case 'floor':
      must(!s.story && !s.game, 'Дождись конца раунда');
      toSeat(s, me);
      me.yaw = 0;
      break;
    case 'stage':
      must(!s.story && !s.game, 'Дождись конца раунда');
      warp(s, me, me.role === 'owner' ? -1.56 : 1.56, -12.1);
      me.yaw = Math.PI;
      break;
    case 'auto':
      must(has(D.autoShows, e.key));
      clearScene(s);
      startShow(s, me, D.autoShows[e.key], now);
      return done({}, advance(s, now));
    case 'moderate': {
      if (e.key === 'unpin') { s.pinned = null; break; }
      const m = s.chat.find((c) => c.n === e.n);
      must(m, 'Сообщение уже удалено');
      if (e.key === 'pin') s.pinned = m;
      else if (e.key === 'delete') { s.chat = s.chat.filter((c) => c !== m); if (s.pinned === m) s.pinned = null; }
      else must(false);
      break;
    }
    case 'poll':
      if (e.key === 'finish') { if (s.poll) closePoll(s, now); } else openPoll(s, e.key, e.duration, me, now);
      break;
    case 'story': story(s, e, now); break;
    case 'say': say(s, me, e, now); break;
    case 'clear': s.notice = null; break;
    case 'event': fire(s, e.key, e, now, me); break;
    case 'off': must(among(D.events, e.key)); delete s.fx[e.key]; break;
    case 'stop': clearScene(s); break;
    case 'game': s.story = null; startGame(s, e.key, e, now); break;
    case 'finish': return done({}, finish(s, now));
    case 'show':
      if (s.story) clearScene(s);
      startShow(s, me, e.lines, now);
      return done({}, advance(s, now));
    case 'world': {
      const w = e.world as Record<string, unknown> | undefined;
      if (!w) { s.world = { ...D.world }; break; }
      must(among(D.skies, w.sky));
      const world: ArenaState['world'] = { sky: w.sky, grass: colour(w.grass, String(D.world.grass)), stage: colour(w.stage, String(D.world.stage)) };
      for (const k of ['lights', 'beams', 'islands', 'fog']) world[k] = !!w[k];
      for (const k of ['speed', 'gravity', 'jump']) world[k] = clamp(w[k], 0.25, 3, 1);
      s.world = world;
      break;
    }
    case 'mutation': {
      must(e.key === '' || among(D.mutations, e.key));
      const key = e.key;
      for (const p of targets(s, e.target, me)) p.mutation = key ? { key, end: now + 1e3 * clamp(e.duration, 3, 600, 30) } : null;
      break;
    }
    case 'give': {
      must(Number.isInteger(e.key) && D.gifts[e.key as number]);
      const item = e.key as number, list = targets(s, e.target, me), fresh: string[] = [];
      for (const p of list) {
        if (!p.bag.includes(item)) { p.bag.push(item); fresh.push(p.id); }
        p.gift = { key: item, n: ++s.seq };
      }
      return done({ gift: { item, to: fresh } });
    }
    case 'player': {
      must(among(D.playerActions, e.key));
      const p = targets(s, e.target, me)[0];
      must(p && (!p.admin || !['mute', 'kick', 'ban'].includes(e.key)), 'Нельзя ограничить ведущего');
      if (e.key === 'goto') warp(s, me, p.x, p.z);
      else if (e.key === 'bring') warp(s, p, me.x, me.z);
      else if (e.key === 'reset') { p.mods = {}; p.mutation = null; toSeat(s, p, s.game?.key); }
      else if (e.key === 'kick' || e.key === 'ban') { delete s.players[p.id]; return done({ disconnect: p.id, ban: e.key === 'ban' }); }
      else if (['fly', 'freeze', 'dance', 'giant', 'mini', 'mute'].includes(e.key)) {
        if (e.key === 'giant') delete p.mods.mini;
        if (e.key === 'mini') delete p.mods.giant;
        if (p.mods[e.key]) delete p.mods[e.key];
        else {
          p.mods[e.key] = now + 1e3 * clamp(e.duration, 3, 3600, 30);
          if (e.key === 'mute') return done({ mute: p.id });
        }
      }
      break;
    }
    case 'phase':
      must(among(D.phases, e.key));
      s.phase = e.key;
      if (e.key === 'ended') clearScene(s);
      break;
    case 'count': s.countUntil = now + 1e3 * clamp(e.duration, 3, 300, 10); break;
    case 'volume': s.volume = clamp(e.value, 0, 1); break;
    case 'sound': must(among(D.sounds, e.key)); s.sound = { key: e.key, n: ++s.seq }; break;
    case 'silence': s.audioStop = ++s.seq; break;
    default: throw new ArenaError('Неизвестное действие');
  }
  return done();
}
