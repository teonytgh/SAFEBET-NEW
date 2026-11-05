import { mutationIcon, type MutationId } from '../../shared/mutations';

/**
 * A mutation's icon as a label (admin sections and chips, the upgrader's «есть мутации» badge). Mutated brainrots
 * themselves carry no icon on their picture any more (2026-11-05, the owner: «иконки сверху снеси») — each copy has its
 * own art (migration `mutation_art`) or the base picture where the wiki has none, and the name says the mutation.
 */
export function MutIcon({ id, size = 22 }: { id: MutationId; size?: number }) {
  return <img className="mut-icon" src={mutationIcon(id)} alt="" width={size} height={size} decoding="async" />;
}
