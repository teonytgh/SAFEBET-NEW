import { Coin } from './Coin';
import { BrainrotThumb } from './BrainrotCard';
import { Sheet } from './Sheet';
import type { Brainrot } from '../../shared/types';
import { mutationLabel } from '../../shared/mutations';
import { cx, formatChance, formatCoins } from '../lib/format';

/**
 * «Мутация» (2026-11-05, the owner's reference): a regular brainrot and its mutated copies, cheapest first, each with
 * its price and — when a stake is set — the real upgrade chance, or why it can't be the target right now. A tap makes
 * it the target. The chance shown is the one the server rolls (`upgradeChance`).
 */
export interface MutationOption {
  b: Brainrot;
  /** The chance with the current stake; null = no stake yet. */
  chance: number | null;
  /** Why it can't be the target now (cheaper than the stake, above the chance cap, too far). */
  blocked: string | null;
}

interface Props {
  base: Brainrot | null;
  options: MutationOption[];
  selectedId: string | null;
  onPick: (b: Brainrot) => void;
  onClose: () => void;
}

export function MutationPicker({ base, options, selectedId, onPick, onClose }: Props) {
  return (
    <Sheet open={!!base} onClose={onClose} title="Мутация" className="mut-sheet">
      {base && (
        <>
          <p className="mut-sheet__base">{base.name}</p>
          <ul className="mut-list">
            {options.map(({ b, chance, blocked }) => (
              <li key={b.id}>
                <button
                  type="button"
                  className={cx('mut-row', selectedId === b.id && 'is-on')}
                  aria-pressed={selectedId === b.id}
                  disabled={!!blocked}
                  onClick={() => onPick(b)}
                >
                  <BrainrotThumb brainrot={b} size={48} />
                  <span className="mut-row__text">
                    <span className="mut-row__name">{b.mutation ? mutationLabel(b.mutation) : 'Без мутации'}</span>
                    <span className="mut-row__price">
                      {formatCoins(b.price)} <Coin size={13} />
                    </span>
                  </span>
                  <span className={cx('mut-row__side', blocked && 'is-blocked')}>{blocked ?? (chance !== null ? formatChance(chance) : 'выбрать')}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mut-sheet__note">Мутация дороже — шанс ниже. Шанс считается от цены, как у любой цели.</p>
        </>
      )}
    </Sheet>
  );
}
