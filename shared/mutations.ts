import type { Brainrot } from './types';

/**
 * Mutated brainrots (2026-11-05, the owner: «систему мутации … 15 мутаций, у всех свои брейнроты»). Every regular
 * brainrot has one catalog row per mutation — a real item with its own id, price, name, status and «в наличии» — whose
 * name starts with the mutation («Candy Dragon Cannelloni») and whose picture is its own art or the base's.
 *
 * Price = base × the mutation's multiplier at the base's price × the admin's correction (default 1), until an admin sets
 * one by hand (`price_manual`). As in the competitor's market (the owner's screenshots), a mutation adds more the dearer
 * the brainrot: Lava is ×1.45 on Dragon Cannelloni (973 B), ×2.85 on Strawberry Elephant (42 509 B), ×5.25 on Headless
 * Horseman (232 000 B). `curve` = the multiplier at those three prices (`CURVE_PRICES`), straight lines in log-price
 * between them, flat outside. Points the screenshots don't show are estimated from the neighbouring mutations, in the
 * order of the game's income multipliers. The same curve lives in SQL (`mutation_mult`, migration `mutation_prices`).
 */

// 2026-11-17 (the owner's list): one flat multiplier per mutation for every brainrot — the curve's three points are equal.
export const CURVE_PRICES = [973, 42509, 232000] as const;

export const MUTATIONS = [
  { id: 'candy', label: 'Candy', curve: [2.33, 2.33, 2.33] },
  { id: 'gold', label: 'Gold', curve: [1.11, 1.11, 1.11] },
  { id: 'diamond', label: 'Diamond', curve: [1.3, 1.3, 1.3] },
  { id: 'rainbow', label: 'Rainbow', curve: [2.44, 2.44, 2.44] },
  { id: 'bloodrot', label: 'Bloodrot', curve: [2.63, 2.63, 2.63] },
  { id: 'lava', label: 'Lava', curve: [2.19, 2.19, 2.19] },
  { id: 'galaxy', label: 'Galaxy', curve: [2.78, 2.78, 2.78] },
  { id: 'yinyang', label: 'Yin Yang', curve: [2.88, 2.88, 2.88] },
  { id: 'radioactive', label: 'Radioactive', curve: [2.88, 2.88, 2.88] },
  { id: 'cursed', label: 'Cursed', curve: [2.79, 2.79, 2.79] },
  { id: 'divine', label: 'Divine', curve: [3, 3, 3] },
  { id: 'cyber', label: 'Cyber', curve: [3.11, 3.11, 3.11] },
  { id: 'phantom', label: 'Phantom', curve: [3.24, 3.24, 3.24] },
  { id: 'crystal', label: 'Crystal', curve: [3.49, 3.49, 3.49] },
  { id: 'eclipse', label: 'Eclipse', curve: [3.9, 3.9, 3.9] },
] as const;

export type MutationId = (typeof MUTATIONS)[number]['id'];
/** The admin's correction per mutation (setting `mutation_power`): 1 = the market curve. */
export type MutationPower = Record<MutationId, number>;

export const MUTATION_IDS: readonly MutationId[] = MUTATIONS.map((m) => m.id);
export const DEFAULT_MUTATION_POWER = Object.fromEntries(MUTATIONS.map((m) => [m.id, 1])) as MutationPower;
export const MIN_MUTATION_POWER = 0.2;
export const MAX_MUTATION_POWER = 5;

const BY_ID = new Map<string, (typeof MUTATIONS)[number]>(MUTATIONS.map((m) => [m.id, m]));

export const isMutation = (id: unknown): id is MutationId => typeof id === 'string' && BY_ID.has(id);
export const mutationLabel = (id: MutationId | string): string => BY_ID.get(id)?.label ?? id;
export const mutationIcon = (id: MutationId | string): string => `/mutations/${id}.webp`;

/** The catalog id of a base brainrot's mutated copy. Base ids are slugs (single hyphens), so «--» never clashes. */
export const mutantId = (baseId: string, mutation: MutationId): string => `${baseId}--${mutation}`;
/** «Candy Dragon Cannelloni». */
export const mutantName = (mutation: MutationId | string, baseName: string): string => `${mutationLabel(mutation)} ${baseName}`;

/** The mutation's market multiplier for a base of this price (the SQL `mutation_mult` is the same). */
export function mutationMult(mutation: MutationId, basePrice: number): number {
  const c = BY_ID.get(mutation)!.curve;
  const x = Math.log(Math.max(basePrice, 0.01));
  const [x1, x2, x3] = CURVE_PRICES.map(Math.log) as [number, number, number];
  if (x <= x1) return c[0];
  if (x <= x2) return c[0] + ((c[1] - c[0]) * (x - x1)) / (x2 - x1);
  if (x <= x3) return c[1] + ((c[2] - c[1]) * (x - x2)) / (x3 - x2);
  return c[2];
}

/** Base price × multiplier: whole coins from 100 B, cents below (never zero). Same rule as the SQL. */
export function mutantPrice(basePrice: number, mult: number): number {
  const raw = basePrice * mult;
  return raw >= 100 ? Math.round(raw) : Math.max(0.01, Math.round(raw * 100) / 100);
}

/** A copy's automatic price: base × curve × the admin's correction. */
export const autoMutantPrice = (mutation: MutationId, basePrice: number, power = 1): number =>
  mutantPrice(basePrice, mutationMult(mutation, basePrice) * power);

/** Saved corrections over the defaults; anything unreadable falls back. */
export function readMutationPower(v: unknown): MutationPower {
  const out = { ...DEFAULT_MUTATION_POWER };
  if (v && typeof v === 'object') {
    for (const id of MUTATION_IDS) {
      const x = Number((v as Record<string, unknown>)[id]);
      if (Number.isFinite(x) && x >= MIN_MUTATION_POWER && x <= MAX_MUTATION_POWER) out[id] = x;
    }
  }
  return out;
}

// ---------- The catalog's short form ----------

/**
 * Players get ~1 800 mutated rows with the catalog. They go grouped by their base: `{ baseId: [15 cells] }` in
 * `MUTATIONS` order, a cell = the price, or [price, what differs from the base] (name, picture, status, «в наличии», an
 * id off the pattern), or null when that copy doesn't exist — ~15 KB instead of ~300.
 */
export type MutantExtra = { id?: string; n?: string; i?: string | 1; s?: string; w?: 1 };

/** A copy's own picture from the wiki art set (migration `mutation_art`); `i: 1` in the short form. */
export const mutantArt = (id: string): string => `/brainrots/mutations/${id}.webp`;
export type MutantCell = number | null | [price: number, extra: MutantExtra];
export type PackedMutants = Record<string, MutantCell[]>;

const MUTATION_INDEX = new Map<string, number>(MUTATIONS.map((m, i) => [m.id, i]));

function cellOf(m: Brainrot, base: Pick<Brainrot, 'name' | 'image' | 'status'> | undefined): MutantCell {
  const mutation = m.mutation!;
  const extra: MutantExtra = {};
  if (m.id !== mutantId(m.base!, mutation)) extra.id = m.id;
  if (!base || m.name !== mutantName(mutation, base.name)) extra.n = m.name;
  if (m.image === mutantArt(m.id)) extra.i = 1;
  else if (!base || m.image !== base.image) extra.i = m.image;
  if (m.status !== (base?.status ?? 'active')) extra.s = m.status;
  if (m.withdrawable) extra.w = 1;
  return Object.keys(extra).length ? [m.price, extra] : m.price;
}

function expandCell(baseId: string, mutation: MutationId, cell: Exclude<MutantCell, null>, base: Brainrot | undefined): Brainrot {
  const [price, x] = typeof cell === 'number' ? [cell, {} as MutantExtra] : cell;
  return {
    id: x.id ?? mutantId(baseId, mutation),
    name: x.n ?? mutantName(mutation, base?.name ?? baseId),
    price,
    image: x.i === 1 ? mutantArt(x.id ?? mutantId(baseId, mutation)) : (x.i ?? base?.image ?? ''),
    status: (x.s ?? base?.status ?? 'active') as Brainrot['status'],
    withdrawable: x.w === 1,
    kind: 'brainrot',
    base: baseId,
    mutation,
  };
}

/** Splits a full brainrot list into regular rows and the short form of the mutated ones (the catalog route). */
export function packBrainrots(all: readonly Brainrot[]): { brainrots: Brainrot[]; mutants: PackedMutants } {
  const brainrots = all.filter((b) => !b.mutation);
  const byId = new Map(brainrots.map((b) => [b.id, b]));
  const mutants: PackedMutants = {};
  for (const m of all) {
    const k = m.mutation ? MUTATION_INDEX.get(m.mutation) : undefined;
    if (k === undefined || !m.base) continue;
    const cells = (mutants[m.base] ??= MUTATIONS.map(() => null));
    cells[k] = cellOf(m, byId.get(m.base));
  }
  return { brainrots, mutants };
}

/** The app's side: regular rows followed by every mutated one in full. */
export function unpackBrainrots(brainrots: readonly Brainrot[], mutants: PackedMutants | undefined): Brainrot[] {
  const out = [...brainrots];
  if (!mutants) return out;
  const byId = new Map(brainrots.map((b) => [b.id, b]));
  for (const [baseId, cells] of Object.entries(mutants)) {
    cells.forEach((cell, k) => {
      const m = MUTATIONS[k];
      if (cell !== null && cell !== undefined && m) out.push(expandCell(baseId, m.id, cell, byId.get(baseId)));
    });
  }
  return out;
}
