import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import type { MerchantItem } from '../../shared/mediaCoins';

/** The MC mark: a small red play button in the park's ink (our own drawing). */
export function McIcon({ size = 14 }: { size?: number }) {
  return (
    <svg className="mc-icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10.6" fill="#ff5f63" stroke="#1c0d31" strokeWidth="2" />
      <path d="M4.6 12a7.4 7.4 0 0 1 7.4-7.4" fill="none" stroke="#ffaba6" strokeWidth="2" strokeLinecap="round" />
      <path d="M10 8v8l6.5-4z" fill="#fff" stroke="#1c0d31" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The Media Merchant (2026-11-04, the owner's mock-up: an NPC at a stall you tap to open a shop like the game's
 * «Taco Merchant»): real brainrots for media coins, a limited or unlimited stock, added by the owner only.
 */
export function MediaMerchant({ balance }: { balance: number }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <>
      <button
        type="button"
        className="mmerchant-npc"
        onClick={() => {
          sfx.tap();
          haptic('tap');
          setOpen(true);
        }}
        aria-label="Открыть медиа-мерчант"
      >
        <img src="/media/merchant.webp" alt="" draggable={false} />
        <span className="mmerchant-npc__tag">
          <Icon name="bag" size={14} /> Медиа-мерчант
        </span>
        <span className="mmerchant-npc__hint">Нажми, чтобы открыть</span>
      </button>
      <dialog ref={dialog} className="mshop-dialog" onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && setOpen(false)}>
        {open && <Shop balance={balance} onClose={() => setOpen(false)} />}
      </dialog>
    </>
  );
}

function Shop({ balance, onClose }: { balance: number; onClose: () => void }) {
  const items = useQuery({ queryKey: ['mediaMerchant'], queryFn: () => api<MerchantItem[]>('/api/media/merchant'), staleTime: 10_000 });
  const [busy, setBusy] = useState<number | null>(null);
  async function buy(it: MerchantItem) {
    setBusy(it.id);
    try {
      const r = await act<{ name: string; price: number }>('/api/media/merchant/buy', { itemId: it.id });
      setMe(r.me);
      sfx.coin();
      haptic('success');
      toast(`${r.result.name} — в инвентаре`, 'success');
    } catch (err) {
      sfx.error();
      toast(errorMessage(err), 'error');
    } finally {
      setBusy(null);
      await queryClient.invalidateQueries({ queryKey: ['mediaMerchant'] });
      await queryClient.invalidateQueries({ queryKey: ['media'] });
    }
  }
  const list = items.data ?? [];
  return (
    <div className="mshop">
      <header className="mshop__head">
        <span>
          <Icon name="bag" size={20} /> Медиа-мерчант
        </span>
        <button type="button" className="mshop__close" aria-label="Закрыть" onClick={onClose}>
          <Icon name="close" size={18} />
        </button>
      </header>
      <div className="mshop__grid">
        {items.isLoading && <p className="hint">Загружаем…</p>}
        {!items.isLoading && list.length === 0 && <p className="hint">Мерчант пока пуст — товары завозит владелец, загляни позже.</p>}
        {list.map((it) => {
          const left = it.stock === null ? null : Math.max(0, it.stock - it.sold);
          const out = left === 0;
          const short = balance < it.price;
          return (
            <div key={it.id} className={cx('mshop__tile', out && 'is-out')}>
              <span className="mshop__value">≈ {formatCoins(it.value)} B</span>
              <span className={cx('mshop__stock', out && 'is-out')}>{out ? 'Разобрали' : left === null ? '∞' : `Осталось ${left}`}</span>
              <img src={it.image} alt="" />
              <b className="mshop__name">{it.name}</b>
              <button type="button" className="mshop__price" disabled={out || short || busy !== null} onClick={() => void buy(it)} title={short ? 'Не хватает медиа-койнов' : undefined}>
                <McIcon size={16} /> {formatCoins(it.price)}
              </button>
            </div>
          );
        })}
      </div>
      <footer className="mshop__foot">
        Брейнроты настоящие — их можно выводить. Баланс: <b>{formatCoins(balance)} MC</b>
      </footer>
    </div>
  );
}
