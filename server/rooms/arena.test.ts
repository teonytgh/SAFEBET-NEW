import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { advance, ArenaError, command, enter, ground, newArena, seat, type ArenaState } from './arena-rules';
import { ArenaRoom, ARENA_MAX, type ArenaEntry } from './arena';
import type { RoomSocket } from './types';

/** The rules as the game's own build has them (arena/src/game.js), to compare ours with. */
type Theirs = { Rg(): ArenaState; zl(s: ArenaState, u: object): { id: string }; jl(s: ArenaState, now: number): boolean; kg(s: ArenaState, p: unknown, e: object, now: number): unknown; He(x: number, z: number): number | null; dg(n: number, g?: string): [number, number] };
const src = readFileSync('arena/src/game.js', 'utf8');
const between = (a: string, b: string) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
const theirs = new Function(
  [between('  var Hs = [', '  var si = Math.PI'), between('  var mr = ', '  function MU(').replace(/^[\s\S]*?(?=  var mr = )/, '').split('\n  function ')
    .filter((f, i) => i === 0 || /^(ig|ng|He)\(/.test(f)).map((f, i) => (i ? 'function ' : '') + (i ? f : f.split('\n').slice(0, 1).join('\n'))).join('\n'),
  between('  var ls = {', '  /**\n   * [site] The room on'), 'return { Rg, zl, jl, kg, He, dg };'].join('\n'),
)() as Theirs;

const T0 = 1_800_000_000_000;

describe('Admin Abuse: our rules against the game build', () => {
  let seed = 1;
  const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0.37); });
  afterEach(() => vi.restoreAllMocks());

  it('the same floor and the same places', () => {
    for (let x = -26; x <= 26; x += 0.37) for (let z = -20; z <= 20; z += 0.41) expect(ground(x, z)).toBe(theirs.He(x, z));
    for (const g of [undefined, 'freeze', 'tiles', 'milk', 'cheese', 'rescue', 'quiz']) for (let n = 0; n < 60; n++) expect(seat(n, g)).toEqual(theirs.dg(n, g));
  });

  it('40 000 random commands leave the same state', () => {
    const pick = <X,>(a: X[]) => a[Math.floor(rnd() * a.length)]!;
    const games = ['quiz', 'charge', 'rhythm', 'reaction', 'jump', 'freeze', 'sprint', 'pads', 'cheese', 'rescue', 'milk', 'tiles'];
    const kinds: Record<string, number> = {};
    for (let run = 0; run < 10; run++) {
      seed = 77 + run;
      const a = newArena(), b = theirs.Rg();
      expect(a).toEqual(b);
      const people = [{ id: '11', name: 'x', admin: true, role: 'owner' as const }, { id: '12', name: 'y', admin: true, role: 'mouse' as const }, ...Array.from({ length: 6 }, (_, i) => ({ id: String(20 + i), name: `Игрок ${i}`, admin: false }))];
      for (const p of people) { enter(a, p); theirs.zl(b, { ...p }); }
      let now = T0;
      for (let i = 0; i < 4000; i++) {
        now += Math.floor(rnd() * 400);
        const id = pick(Object.keys(a.players)), me = a.players[id]!, d = 5 + Math.floor(rnd() * 40);
        const t = rnd();
        const e: Record<string, unknown> = t < 0.45
          ? { type: 'move', x: me.x + (rnd() - 0.5) * 3, z: me.z + (rnd() - 0.5) * 3, yaw: rnd(), air: rnd() < 0.5 ? 0 : 1.2, warp: me.warp }
          : t < 0.6 ? { type: 'answer', choice: Math.floor(rnd() * 4) }
          : t < 0.65 ? { type: 'vote', choice: Math.floor(rnd() * 3) }
          : t < 0.7 ? { type: 'chat', text: pick(['привет', ' ', 'x'.repeat(200)]) }
          : pick<Record<string, unknown>>([
            { type: 'game', key: pick(games), duration: d, question: 'Что?', options: ['а', 'б', 'в', rnd() < 0.1 ? '' : 'г'], answer: 2 },
            { type: 'game', key: pick(games), duration: d, question: 'Что?', options: ['а', 'б', 'в', 'г'], answer: 1 },
            { type: 'finish' }, { type: 'floor' }, { type: 'stage' }, { type: 'stop' }, { type: 'clear' }, { type: 'silence' },
            { type: 'event', key: pick(['giant', 'bang', 'collapse', 'ufo', 'tornado', 'disco', 'nope']), duration: d, power: 9, stack: rnd() < 0.5 },
            { type: 'off', key: 'disco' }, { type: 'say', text: 'Анонс', duration: d, color: '#ff0000', style: 'slide', pin: rnd() < 0.2 },
            { type: 'poll', key: pick(['party', 'space', 'finish', 'x']), duration: d }, { type: 'auto', key: pick(['night', 'x']) },
            { type: 'story', key: 'start', index: Math.floor(rnd() * 9), global: true }, { type: 'story', key: pick(['next', 'pause', 'resume', 'stop']) },
            { type: 'world', world: { sky: 'day', grass: '#123456', lights: 1, speed: 5, gravity: 0.1, jump: 'z' } }, { type: 'world' },
            { type: 'mutation', key: pick(['', 'gold', 'x']), target: pick(['all', 'self', '20', '999']), duration: d },
            { type: 'give', key: Math.floor(rnd() * 9), target: pick(['all', 'self', '21', 'random']) },
            { type: 'player', key: pick(['goto', 'bring', 'fly', 'giant', 'mini', 'freeze', 'dance', 'mute', 'reset', 'spectate']), target: pick(['self', '11', '22', '23']), duration: d },
            { type: 'phase', key: pick(['open', 'closed', 'maintenance', 'ended', 'x']) }, { type: 'count', duration: d }, { type: 'volume', value: rnd() * 2 },
            { type: 'sound', key: pick(['bell', 'x']) }, { type: 'moderate', key: pick(['pin', 'delete', 'unpin', 'x']), n: a.chat.at(-1)?.n },
            { type: 'show', lines: [[0, 'say', 'Старт', 5], [3, 'disco', '', 9], [5, 'blackout', '', 3], [6, 'game', 'sprint', 12], [9, 'light', '', 3], [20, 'poll', 'party', 10]] }, { type: 'show', lines: [] }, { type: 'zzz' },
          ]);
        const run1 = (f: () => unknown) => { try { f(); return null; } catch (x) { return (x as Error).message; } };
        const ea = run1(() => command(a, me, { ...e }, now)), eb = run1(() => theirs.kg(b, b.players[id], { ...e }, now));
        expect(ea, JSON.stringify(e)).toBe(eb);
        advance(a, now);
        theirs.jl(b, now);
        kinds[String(e.type)] = (kinds[String(e.type)] ?? 0) + 1;
        if (i % 20 === 0 || t > 0.7) expect(JSON.parse(JSON.stringify(a)), `${i} ${JSON.stringify(e)}`).toEqual(JSON.parse(JSON.stringify(b)));
      }
    }
    expect(Object.keys(kinds).length).toBeGreaterThan(22);
  }, 60_000);

  it('a viewer can give no host command', () => {
    const s = newArena(), p = enter(s, { id: '5', name: 'x', admin: false });
    for (const type of ['floor', 'stage', 'auto', 'moderate', 'poll', 'story', 'say', 'clear', 'event', 'off', 'stop', 'game', 'finish', 'show', 'world', 'mutation', 'give', 'player', 'phase', 'count', 'volume', 'sound', 'silence'])
      expect(() => command(s, p, { type, key: 'disco' }, T0), type).toThrow(ArenaError);
  });
});

// ---------- The room ----------

interface Client { id: number; sock: RoomSocket; text: Record<string, any>[]; voice: number; closed: number | null; state: any }
function client(room: ArenaRoom, id: number, arena: { role?: 'owner' | 'mouse'; bag?: number[] } = {}, name = `Игрок ${id}`): Client {
  const c: Client = { id, text: [], voice: 0, closed: null, state: null, sock: null as unknown as RoomSocket };
  c.sock = {
    send: (d) => {
      if (typeof d !== 'string') { c.voice += d.byteLength; return; }
      const m = JSON.parse(d);
      c.text.push(m);
      if (m.s) c.state = m.s;
      else if (m.changed && c.state) {
        Object.assign(c.state, m.changed);
        for (const [k, p] of Object.entries(m.updates)) if (p) c.state.players[k] = p; else delete c.state.players[k];
      }
    },
    close: (code) => { c.closed = code ?? 1000; },
  };
  room.join(id, name, c.sock, { arena });
  return c;
}
const say = (room: ArenaRoom, c: Client, m: object) => room.message(c.id, c.sock, JSON.stringify(m));
const errors = (c: Client) => c.text.filter((m) => m.error).map((m) => m.error);

describe('Admin Abuse: the room', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(T0); });
  afterEach(() => vi.useRealTimers());
  const step = (room: ArenaRoom, ms: number) => { for (let t = 0; t < ms; t += 110) { vi.advanceTimersByTime(110); room.tick(); } };

  it('two hosts and a viewer see one show, by delta', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), t = client(room, 2, { role: 'mouse' }), v = client(room, 3);
    step(room, 200);
    expect(Object.values(g.state.players).map((p: any) => p.name)).toEqual(['GLITCH', 'ТЕОНИТ', 'Игрок 3']);
    say(room, g, { type: 'say', text: 'Всем привет', duration: 5 });
    say(room, t, { type: 'event', key: 'disco', duration: 30 });
    step(room, 200);
    for (const c of [g, t, v]) { expect(c.state.notice.text).toBe('Всем привет'); expect(c.state.fx.disco).toBeTruthy(); }
    say(room, v, { type: 'event', key: 'disco' });
    expect(errors(v)).toEqual(['Нужны права ведущего']);
    // Nothing moves → nothing is sent.
    step(room, 6000);
    const n = v.text.length;
    step(room, 3000);
    expect(v.text.length).toBe(n);
  });

  it('the quiz answer never leaves the server before the end', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), v = client(room, 3);
    say(room, g, { type: 'game', key: 'quiz', question: 'Сколько?', options: ['один', 'два', 'три', 'четыре'], answer: 2, duration: 10 });
    step(room, 4000);
    const late = client(room, 4);
    expect(v.state.game.key).toBe('quiz');
    for (const c of [v, late, g]) expect(JSON.stringify(c.text)).not.toContain('"answer"');
    say(room, v, { type: 'answer', choice: 2 });
    step(room, 10_000);
    expect(v.state.result).toMatchObject({ answer: 'три', winners: ['Игрок 3'] });
    expect((room.call('journal') as ArenaEntry[]).map((e) => [e.kind, e.user, e.item])).toEqual([['win', 3, 5]]);
  });

  it('legs, not coordinates: a teleport is put back, a walk goes through', () => {
    const room = new ArenaRoom();
    const v = client(room, 3);
    step(room, 1000);
    const at = () => v.state.players['3'];
    const from = { x: at().x, z: at().z };
    say(room, v, { type: 'move', x: 12, z: -5, yaw: 0, air: 0, warp: at().warp });
    step(room, 200);
    expect(at()).toMatchObject(from);
    expect(at().warp).toBeGreaterThan(0);
    for (let i = 1; i <= 20; i++) {
      step(room, 110);
      say(room, v, { type: 'move', x: from.x, z: from.z - i * 0.7, yaw: 0, air: 0, warp: at().warp });
    }
    step(room, 200);
    expect(from.z - at().z).toBeGreaterThan(11);
  });

  it('a broken connection comes back to its place; a longer one leaves', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), v = client(room, 3);
    say(room, g, { type: 'auto', key: 'night' });
    say(room, v, { type: 'move', x: v.state.players['3'].x + 1, z: v.state.players['3'].z, yaw: 0, air: 0, warp: 0 });
    step(room, 500);
    const x = v.state.players['3'].x;
    room.leave(3, v.sock);
    step(room, 10_000);
    expect(g.state.players['3']).toBeTruthy();
    const back = client(room, 3);
    expect(back.state.players['3'].x).toBe(x);
    expect(back.state.show.start).toBe(T0);
    room.leave(3, back.sock);
    step(room, 26_000);
    expect(g.state.players['3']).toBeUndefined();
  });

  it('a second window takes the place over', () => {
    const room = new ArenaRoom();
    const a = client(room, 3), b = client(room, 3);
    expect(a.closed).toBe(4009);
    expect(b.closed).toBeNull();
    room.leave(3, a.sock);
    expect(room.size).toBe(1);
  });

  it('kick, ban, rights taken on the site', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), t = client(room, 2, { role: 'mouse' }), v = client(room, 3), w = client(room, 4);
    say(room, g, { type: 'player', key: 'ban', target: '2' });
    expect(errors(g)).toEqual(['Нельзя ограничить ведущего']);
    say(room, g, { type: 'player', key: 'kick', target: '3' });
    say(room, g, { type: 'player', key: 'ban', target: '4' });
    expect([v.closed, w.closed]).toEqual([4004, 4004]);
    expect(client(room, 3).closed).toBeNull();
    expect(client(room, 4).closed).toBe(4004);
    room.call('unban', 4);
    expect(client(room, 4).closed).toBeNull();
    room.call('hosts', { owner: 1, mouse: null });
    expect([g.closed, t.closed]).toEqual([null, 1012]);
    const plain = client(room, 2);
    say(room, plain, { type: 'stop' });
    expect(errors(plain)).toEqual(['Нужны права ведущего']);
  });

  it('gifts go to the journal once per player, and the bag comes from the site', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' });
    client(room, 3, { bag: [0] });
    client(room, 4);
    say(room, g, { type: 'give', key: 0, target: 'all' });
    say(room, g, { type: 'give', key: 0, target: 'all' });
    const j = room.call('journal') as ArenaEntry[];
    expect(j.map((e) => e.user).sort()).toEqual([1, 4]);
    room.call('ack', j.map((e) => e.key));
    expect(room.call('journal')).toEqual([]);
  });

  it('chat: pace, links, mute', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), v = client(room, 3);
    say(room, v, { type: 'chat', text: 'привет' });
    say(room, v, { type: 'chat', text: 'ещё' });
    vi.advanceTimersByTime(1000);
    say(room, v, { type: 'chat', text: 'заходи t.me/spam' });
    say(room, g, { type: 'player', key: 'mute', target: '3', duration: 600 });
    say(room, v, { type: 'chat', text: 'а' });
    step(room, 200);
    expect(errors(v)).toEqual(['Не так быстро', 'Ссылки в чате отключены', 'Чат временно отключён']);
    expect(v.state.chat).toHaveLength(1);
    // Coming back doesn't lift the mute.
    room.leave(3, v.sock);
    step(room, 30_000);
    const again = client(room, 3);
    say(room, again, { type: 'chat', text: 'а' });
    expect(errors(again)).toEqual(['Чат временно отключён']);
  });

  it('only a host is heard, within a limit', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' }), v = client(room, 3);
    room.audio(1, g.sock, new ArrayBuffer(8192));
    room.audio(3, v.sock, new ArrayBuffer(8192));
    expect([g.voice, v.voice]).toEqual([0, 8192]);
    for (let i = 0; i < 50; i++) room.audio(1, g.sock, new ArrayBuffer(8192));
    expect(v.voice).toBeLessThanOrEqual(48_000);
  });

  it('a restart of the machine keeps the show, the places and the journal', () => {
    const room = new ArenaRoom();
    const g = client(room, 1, { role: 'owner' });
    client(room, 3);
    say(room, g, { type: 'story', key: 'start', index: 0, global: true });
    say(room, g, { type: 'give', key: 2, target: '3' });
    step(room, 20_000);
    const saved = JSON.stringify(room.dump());
    vi.advanceTimersByTime(10_000);
    const next = new ArenaRoom();
    next.restore(JSON.parse(saved));
    const v = client(next, 3);
    expect(v.state.story.start).toBe(T0);
    expect(v.state.players['3'].bag).toEqual([2]);
    expect(next.call('journal')).toHaveLength(1);
  });

  it(`takes ${ARENA_MAX}, a host always gets in; a closed room takes hosts only`, () => {
    const room = new ArenaRoom();
    for (let i = 0; i < ARENA_MAX; i++) expect(client(room, 100 + i).closed).toBeNull();
    expect(client(room, 900).closed).toBe(4005);
    const g = client(room, 1, { role: 'owner' });
    expect(g.closed).toBeNull();
    say(room, g, { type: 'phase', key: 'closed' });
    for (let i = 0; i < 3; i++) room.call('remove', 100 + i);
    expect(client(room, 901).closed).toBe(4003);
  });
});
