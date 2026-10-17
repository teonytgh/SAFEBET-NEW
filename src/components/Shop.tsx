import { useState } from 'react';
import { BrainrotCard } from './BrainrotCard';
import { Coin } from './Coin';
import { act, setMe, useCatalog, useMe } from '../api/queries';
import { errorMessage } from '../api/client';
import { formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';

export function Shop({ onBought }: { onBought?: () => void }) {
  const me = useMe();
  const catalog = useCatalog();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const balance = me.user.balance;
  const selected = selectedId ? catalog.byId.get(selectedId) ?? null : null;
  const shortBy = selected ? selected.price - balance : 0;

  async function handleBuy() {
    if (!selected || busy) return;
    setBusy(true);
    try {
      const r = await act('/api/shop/buy', { brainrotId: selected.id });
      setMe(r.me);
      sfx.coin();
      haptic('success');
      toast(`${selected.name} в инвентаре`, 'success');
      setSelectedId(null);
      onBought?.();
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shop">
      <div className="grid">
        {catalog.active.map((b) => (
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
            <button type="button" className="btn btn--primary" onClick={handleBuy} disabled={busy || !!me.user.frozen}>
              Купить <Coin size={16} /> {formatCoins(selected.price)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
