import '../styles/goo/pickers.css';
import { Coin } from './Coin';
import { MutIcon } from './MutMark';
import { BrainrotThumb } from './BrainrotCard';
import { Sheet } from './Sheet';
import type { Brainrot } from '../../shared/types';
import { mutationLabel } from '../../shared/mutations';
import { cx, formatChance, formatCoins } from '../lib/format';
import { tierOf } from '../lib/tier';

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
    <Sheet open={!!base} onClose={onClose} title="Мутация" className="pk-sheet">
      {base && (
        <>
          <div className={cx('mt-base', `tier-${tierOf(base.price)}`)}>
            <span className="mt-base__art">
              <img src={base.image} alt="" decoding="async" />
            </span>
            <p style={{ margin: 0 }}>
              <b>{base.name}</b>
              <small>Мутация дороже — шанс ниже. Он считается от цены, как у любой цели.</small>
            </p>
          </div>
          <ul className="mt-list">
            {options.map(({ b, chance, blocked }) => (
              <li key={b.id}>
                <button type="button" className={cx('mt-card', selectedId === b.id && 'is-on', blocked && 'is-blocked')} aria-pressed={selectedId === b.id} disabled={!!blocked} onClick={() => onPick(b)}>
                  <BrainrotThumb brainrot={b} size={52} />
                  {b.mutation && (
                    <span className="mt-card__ico">
                      <MutIcon id={b.mutation} size={24} />
                    </span>
                  )}
                  <span className="mt-card__t">
                    <b>{b.mutation ? mutationLabel(b.mutation) : 'Без мутации'}</b>
                    <span className="mt-card__p">
                      <Coin size={13} /> {formatCoins(b.price)}
                    </span>
                    <span className="mt-card__s">{blocked ?? (chance !== null ? `шанс ${formatChance(chance)}` : 'выбрать')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
