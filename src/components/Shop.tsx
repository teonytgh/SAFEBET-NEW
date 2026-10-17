import { useState } from 'react';
import { BrainrotCard } from './BrainrotCard';
import { Coin } from './Coin';
import { BRAINROTS, getBrainrot } from '../data/brainrots';
import { formatCoins } from '../lib/format';
import { haptic } from '../lib/telegram';
import { buy, useGame } from '../store/game';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';

export function Shop({ onBought }: { onBought?: () => void }) {
  const { balance } = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId ? getBrainrot(selectedId) : null;
  const shortBy = selected ? selected.price - balance : 0;

  function handleBuy() {
    if (!selected) return;
    if (!buy(selected.id)) return;
    haptic('success');
    toast(`${selected.name} в инвентаре`, 'success');
    setSelectedId(null);
    onBought?.();
  }

  return (
    <div className="shop">
      <div className="grid">
        {BRAINROTS.map((b) => (
          <BrainrotCard
            key={b.id}
            brainrot={b}
            selected={selectedId === b.id}
            muted={b.price > balance}
            onClick={() => setSelectedId(selectedId === b.id ? null : b.id)}
          />
        ))}
      </div>
      {selected && (
        <div className="action-bar">
          <div className="action-bar__info">
            <span className="action-bar__name">{selected.name}</span>
            {shortBy > 0 ? (
              <span className="action-bar__hint">
                Не хватает <Coin size={12} /> {formatCoins(shortBy)}
              </span>
            ) : (
              <span className="action-bar__hint">После покупки — в инвентаре</span>
            )}
          </div>
          {shortBy > 0 ? (
            <button type="button" className="btn btn--primary" onClick={() => openSheet('deposit')}>
              Пополнить
            </button>
          ) : (
            <button type="button" className="btn btn--primary" onClick={handleBuy}>
              Купить <Coin size={16} /> {formatCoins(selected.price)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
