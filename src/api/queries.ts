import { QueryClient, queryOptions, useQuery } from '@tanstack/react-query';
import type { Me } from '../../server/me';
import type { Announcement } from '../../server/settings';
import type { Brainrot, CaseDef, CaseSection } from '../../shared/types';
import type { DepositOpen } from '../../shared/deposit';
import type { EventsState, Snap } from '../../shared/events';
import type { SkyRun } from '../../shared/sky';
import type { SquidGameView } from '../../shared/squid';
import type { ArenaView } from '../../shared/arena';
import type { Shout } from '../../shared/shout';
import type { RitualView } from '../../shared/ritual';
import { unpackBrainrots, type PackedMutants } from '../../shared/mutations';
import { ApiError, api } from './client';
import { liveSocketOpen } from '../lib/socketState';
import type { MachineCard } from '../../shared/machines';
import type { WinterCatalog } from '../lib/winter';

export type { Me };

export interface CatalogResponse {
  /** Regular brainrots and coin prizes, then every mutated copy in full (expanded from `mutants` on arrival). */
  brainrots: Brainrot[];
  /** The server's short form of the mutated copies (shared/mutations.ts); empty once expanded. */
  mutants?: PackedMutants;
  cases: CaseDef[];
  sections: CaseSection[];
  topDrop: { brainrotId: string; player: string; playerId: string | null; photo?: string | null; at: number } | null;
  /** Deposit tabs taking new requests (admin «Приём пополнений»). */
  depositOpen?: DepositOpen;
  /** Admin «Музыка и снег» (2026-12-11). */
  music?: { url: string; name: string } | null;
  musicOff?: boolean;
  snow?: boolean;
  /** A site-wide message from an owner, shown as a banner (null = none). */
  announcement?: Announcement | null;
  /** Each event's end while it runs (cases x2 luck, FUSE, upgrader, Raining Tacos). */
  events?: EventsState;
  /** The last «Щелчок» while its events run. */
  snap?: Snap | null;
  /** «Небо Meowl» while it runs (its seed draws the map). */
  sky?: SkyRun | null;
  /** «Игра Кальмара» from its start until it is settled (the invite shows while its lobby is open). */
  squid?: SquidGameView | null;
  arena?: ArenaView;
  /** «Анонс в игре» (iteration 37): the latest admin shout; shown on top while fresh. */
  shout?: Shout | null;
  /** Media streaming right now (2026-11-04, their linked YouTube/Twitch). */
  /** «Ритуал» (2026-11-09): the circle, the hints, the last ritual. */
  ritual?: RitualView;
  /** «Админ-машина»: the last hourly roll and the next one. */
  /** «Почта»: the newest letter to everyone; a new one refetches the mailbox (and the envelope's count). */
  mailAll?: number | null;
  /** «test» on the test server (server/stage.ts). */
  stage?: 'test' | null;
  /** «Новогодний сезон» (2026-11-28): the season's dates and the Black Friday windows. */
  winter?: WinterCatalog;
  /** Early-access games open here (server/stage.ts EARLY_GAMES). */
  gamesLive?: string[];
  /** «Автоматы» (2027-01): the running machines in short form (the page itself reads GET /api/machines). */
  machines?: MachineCard[];
  liveMedia?: { platform: 'youtube' | 'twitch' | 'tiktok'; channel: string; url: string; title: string | null; avatar: string | null }[];
}

export interface CatalogView extends CatalogResponse {
  byId: Map<string, Brainrot>;
  /** Regular brainrots that are on: what payouts, fuses and previews may hand out (never a mutated copy). */
  active: Brainrot[];
  /** Every brainrot that is on, mutated copies too: upgrade targets. */
  targets: Brainrot[];
  /** A regular brainrot's mutated copies that are on, cheapest first. */
  mutantsOf: Map<string, Brainrot[]>;
  caseById: Map<string, CaseDef>;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (count, e) => !(e instanceof ApiError && e.status > 0 && e.status < 500) && count < 2,
    },
    mutations: { retry: 0 },
  },
});

/** The newer of two profiles (by the database read time): a late answer read before the last action never wins. */
const newest = (next: Me, cur: Me | undefined): Me => (cur && next.rev < cur.rev ? cur : next);

export const meQuery = queryOptions({
  queryKey: ['me'],
  queryFn: async () => newest(await api<Me>('/api/me'), queryClient.getQueryData<Me>(['me'])),
  // Changes made elsewhere arrive over the live socket (src/lib/live.ts); this poll is only the safety net, and a
  // slow one while the socket is up. A running game animation holds it (below) so the balance can't jump early.
  // 2026-11-12: the free plan's 100 000 requests a day ran out — every poll is a request × every open app.
  refetchInterval: () => (meHeld ? false : liveSocketOpen() ? 300_000 : 60_000),
});

/**
 * While a game plays its win/lose animation, the result is already committed on the server but must not show on
 * screen yet (a balance jump in the top bar would spoil it). The game holds `me` for the length of the animation;
 * the poll pauses and live `me` refreshes are deferred (src/lib/live.ts), and releasing catches up at once.
 */
let meHeld = false;
export function holdMe(on: boolean) {
  meHeld = on;
  if (!on) void queryClient.invalidateQueries({ queryKey: meQuery.queryKey });
}
export function meIsHeld() {
  return meHeld;
}

function buildCatalog(c: CatalogResponse): CatalogView {
  // Coin prizes only drop from cases: never a shop item, an upgrade target or a payout.
  const targets = c.brainrots.filter((b) => b.status === 'active' && b.kind !== 'coins');
  const mutantsOf = new Map<string, Brainrot[]>();
  for (const b of targets) if (b.base) mutantsOf.set(b.base, [...(mutantsOf.get(b.base) ?? []), b]);
  for (const list of mutantsOf.values()) list.sort((a, b) => a.price - b.price);
  return {
    ...c,
    byId: new Map(c.brainrots.map((b) => [b.id, b])),
    active: targets.filter((b) => !b.mutation),
    targets,
    mutantsOf,
    caseById: new Map(c.cases.map((k) => [k.id, k])),
  };
}

/** The mutated copies arrive in short form: expanded once per fetch, so every reader sees full brainrots. */
async function fetchCatalog(): Promise<CatalogResponse> {
  const c = await api<CatalogResponse>('/api/catalog');
  return { ...c, brainrots: unpackBrainrots(c.brainrots, c.mutants), mutants: {} };
}

export const catalogQuery = queryOptions({
  queryKey: ['catalog'],
  queryFn: fetchCatalog,
  staleTime: 60_000,
  // Admin writes reach open apps over the live socket at once; the poll is only the safety net.
  refetchInterval: 300_000,
});

/** Only rendered below the app gate, so the data is always present. */
export function useMe(): Me {
  const { data } = useQuery(meQuery);
  if (!data) throw new Error('useMe used before the profile loaded');
  return data;
}

export function useCatalog(): CatalogView {
  const { data } = useQuery({ ...catalogQuery, select: buildCatalog });
  if (!data) throw new Error('useCatalog used before the catalog loaded');
  return data;
}

/**
 * Server time minus this phone's clock, measured when the profile arrived: phones' clocks drift, and `me` itself
 * may be tens of seconds old, so `me.serverNow - Date.now()` would be off by its age.
 */
export function serverOffset(): number {
  const state = queryClient.getQueryState<Me>(meQuery.queryKey);
  return state?.data && state.dataUpdatedAt ? state.data.serverNow - state.dataUpdatedAt : 0;
}

export function setMe(me: Me) {
  queryClient.setQueryData<Me>(meQuery.queryKey, (cur) => newest(me, cur));
}

/**
 * «Осталось N» of limited cases, put straight into the cached catalog: from the live socket (src/lib/live.ts), and from the
 * answer to one's own opening — or its «Кейс разобрали» refusal. The catalog itself is not refetched.
 */
export function patchCaseLimits(left: Record<string, number>) {
  const state = queryClient.getQueryState<CatalogResponse>(catalogQuery.queryKey);
  const moved = (c: CaseDef) => !!c.limit && left[c.id] !== undefined && left[c.id] !== c.limit.left;
  if (!state?.data?.cases.some(moved)) return;
  queryClient.setQueryData<CatalogResponse>(
    catalogQuery.queryKey,
    (cur) => cur && { ...cur, cases: cur.cases.map((c) => (moved(c) ? { ...c, limit: { total: c.limit!.total, left: left[c.id]! } } : c)) },
    // Not a fresh read of everything else: the catalog's own age stays.
    { updatedAt: state.dataUpdatedAt },
  );
}

/** A game/economy action: the server answers with the result and the fresh player state. */
export async function act<T>(path: string, body: unknown = {}) {
  const limited = (left: unknown) => {
    const caseId = (body as { caseId?: unknown }).caseId;
    if (path === '/api/case/open' && typeof caseId === 'string' && typeof left === 'number') patchCaseLimits({ [caseId]: left });
  };
  try {
    const r = await api<{ result: T; me: Me }>(path, { body });
    limited((r.result as { left?: unknown } | null)?.left);
    return r;
  } catch (e) {
    if (e instanceof ApiError && e.code === 'sold_out') limited(e.data.left);
    throw e;
  }
}

export function refreshCatalog() {
  return queryClient.invalidateQueries({ queryKey: catalogQuery.queryKey });
}
