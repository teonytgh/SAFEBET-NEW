import type { Brainrot } from './types';

/**
 * Mutated brainrots (2026-11-05, the owner: «систему мутации … 15 мутаций, у всех свои брейнроты, сверху иконка»).
 * Every regular brainrot has one catalog row per mutation — a real item with its own id, price, name, status and
 * «в наличии» — whose name starts with the mutation («Candy Dragon Cannelloni») and whose picture is the base one
 * with the mutation's icon drawn over the head (`MutMark`; the picture is never copied). Prices follow the base by
 * the mutation's multiplier until an admin sets one by hand (`price_manual`). The multipliers are the competitor's
 * market ratios for Dragon Cannelloni (973 B → Gold 994, Crystal 2 027…) carried over to our prices; Rainbow ×1.5 and
 * Galaxy ×1.3 are the owner's.
 */

export const MUTATIONS = [
  { id: 'candy', label: 'Candy', mult: 1.28 },
  { id: 'gold', label: 'Gold', mult: 1.02 },
  { id: 'diamond', label: 'Diamond', mult: 1.03 },
  { id: 'rainbow', label: 'Rainbow', mult: 1.5 },
  { id: 'bloodrot', label: 'Bloodrot', mult: 2.17 },
  { id: 'lava', label: 'Lava', mult: 1.45 },
  { id: 'galaxy', label: 'Galaxy', mult: 1.3 },
  { id: 'yinyang', label: 'Yin Yang', mult: 1.62 },
  { id: 'radioactive', label: 'Radioactive', mult: 1.57 },
  { id: 'cursed', label: 'Cursed', mult: 1.59 },
  { id: 'divine', label: 'Divine', mult: 1.59 },
  { id: 'cyber', label: 'Cyber', mult: 1.65 },
  { id: 'phantom', label: 'Phantom', mult: 1.73 },
  { id: 'crystal', label: 'Crystal', mult: 2.08 },
  { id: 'eclipse', label: 'Eclipse', mult: 2.15 },
] as const;

export type MutationId = (typeof MUTATIONS)[number]['id'];
export type MutationMults = Record<MutationId, number>;

export const MUTATION_IDS: readonly MutationId[] = MUTATIONS.map((m) => m.id);
export const DEFAULT_MUTATION_MULTS = Object.fromEntries(MUTATIONS.map((m) => [m.id, m.mult])) as MutationMults;
export const MIN_MUTATION_MULT = 0.5;
export const MAX_MUTATION_MULT = 20;

const BY_ID = new Map<string, (typeof MUTATIONS)[number]>(MUTATIONS.map((m) => [m.id, m]));

export const isMutation = (id: unknown): id is MutationId => typeof id === 'string' && BY_ID.has(id);
export const mutationLabel = (id: MutationId | string): string => BY_ID.get(id)?.label ?? id;
export const mutationIcon = (id: MutationId | string): string => `/mutations/${id}.webp`;

/** The catalog id of a base brainrot's mutated copy. Base ids are slugs (single hyphens), so «--» never clashes. */
export const mutantId = (baseId: string, mutation: MutationId): string => `${baseId}--${mutation}`;
/** «Candy Dragon Cannelloni». */
export const mutantName = (mutation: MutationId | string, baseName: string): string => `${mutationLabel(mutation)} ${baseName}`;

/** Base price × multiplier: whole coins from 100 B, cents below (never zero). Same rule as the SQL in the migration. */
export function mutantPrice(basePrice: number, mult: number): number {
  const raw = basePrice * mult;
  return raw >= 100 ? Math.round(raw) : Math.max(0.01, Math.round(raw * 100) / 100);
}

/** Saved multipliers over the defaults; anything unreadable falls back. */
export function readMutationMults(v: unknown): MutationMults {
  const out = { ...DEFAULT_MUTATION_MULTS };
  if (v && typeof v === 'object') {
    for (const id of MUTATION_IDS) {
      const x = Number((v as Record<string, unknown>)[id]);
      if (Number.isFinite(x) && x >= MIN_MUTATION_MULT && x <= MAX_MUTATION_MULT) out[id] = x;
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
