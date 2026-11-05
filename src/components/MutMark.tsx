import { cx } from '../lib/format';
import { mutationIcon, mutationLabel, type MutationId } from '../../shared/mutations';

/**
 * The mutation's icon over a mutated brainrot's head, top centre (2026-11-05, the owner: «у всех на башке в середине
 * выше иконка мутации»). Drawn over the base picture — never baked into it — so a new photo keeps its mark. Absolute
 * in the nearest positioned box (the card or the picture's frame: `:where(…)` in mutations.css); never takes a tap.
 */
export function MutMark({ b, className }: { b: { mutation?: MutationId | null } | null | undefined; className?: string }) {
  if (!b?.mutation) return null;
  return <i className={cx('mut-mark', className)} style={{ backgroundImage: `url(${mutationIcon(b.mutation)})` }} title={mutationLabel(b.mutation)} aria-hidden="true" />;
}

/** The icon on its own (admin tabs, the mutation picker). */
export function MutIcon({ id, size = 22 }: { id: MutationId; size?: number }) {
  return <img className="mut-icon" src={mutationIcon(id)} alt="" width={size} height={size} decoding="async" />;
}
