import '../styles/goo/pickers.css';
import type { InventoryItem } from './InventoryGrid';
import { Coin } from './Coin';
import { Sheet } from './Sheet';
import { Krash } from './goo/Krash';
import { MyBrainrots } from './goo/PickGrid';
import { useHat } from './goo/hat';
import { useCatalog, useMe } from '../api/queries';
import { formatCoins } from '../lib/format';

/** Picks several brainrots for a stake (in order) from the player's inventory. */
export function StakeSheet({ open, onClose, picked, max, onToggle }: { open: boolean; onClose: () => void; picked: number[]; max: number; onToggle: (item: InventoryItem) => void }) {
  const me = useMe();
  const catalog = useCatalog();
  const hat = useHat();
  const sum = me.inventory.reduce((s, i) => s + (picked.includes(i.id) ? catalog.byId.get(i.brainrotId)?.price ?? 0 : 0), 0);
  return (
    <Sheet open={open} onClose={onClose} title="Твоя ставка" className="pk-sheet">
      <div className="pk-peek">
        <Krash pose="face" mood={picked.length ? 'win' : 'idle'} hat={hat} />
        <p>
          {picked.length ? `Выбрано ${picked.length} из ${max}` : `Выбери до ${max} брейнротов`}
          <small>
            {picked.length ? (
              <>
                вместе <b data-private="stakes">{formatCoins(Math.round(sum * 100) / 100)}</b> <Coin size={14} />
              </>
            ) : (
              'нажми на карточку'
            )}
          </small>
        </p>
        <span className="pk-slots" aria-hidden="true">
          {Array.from({ length: max }, (_, i) => (
            <i key={i} className={i < picked.length ? 'is-on' : undefined} />
          ))}
        </span>
      </div>
      <MyBrainrots items={me.inventory} selected={picked} onPick={onToggle} />
      {me.inventory.length > 0 && (
        <div className="pk-done">
          <button type="button" className="btn btn--primary btn--lg btn--block" onClick={onClose}>
            {picked.length ? `Готово · ${picked.length}/${max}` : 'Закрыть'}
          </button>
        </div>
      )}
    </Sheet>
  );
}
