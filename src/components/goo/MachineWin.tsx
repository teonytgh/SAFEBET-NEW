import { useEffect, useRef, useState } from 'react';
import type { MachineDrop } from '../../../shared/machines';
import { round2 } from '../../../shared/money';
import type { Brainrot } from '../../../shared/types';
import { cx, formatCoins, plural } from '../../lib/format';
import { sfx } from '../../lib/sound';
import { TIER_LABEL, tierOf } from '../../lib/tier';
import { Coin } from '../Coin';
import { Krash } from './Krash';
import { useHat } from './hat';

export interface WinDrop extends MachineDrop {
  cap: number;
  sold?: boolean;
}

const Half = ({ cap, top }: { cap: number; top?: boolean }) => (
  <svg viewBox="-20 -20 40 40" className={cx('mach-win__half', top ? 'is-top' : 'is-bottom')} aria-hidden="true">
    <clipPath id={`mach-half-${top ? 't' : 'b'}`}>
      <rect x={-20} y={top ? -20 : 1} width={40} height={top ? 21 : 20} />
    </clipPath>
    <g clipPath={`url(#mach-half-${top ? 't' : 'b'})`}>
      <use href={`#mach-cap-${cap}`} x={-20} y={-20} width={40} height={40} />
      <path d="M-16.5 1 H16.5" stroke="#1c0d31" strokeWidth={3.4} />
    </g>
  </svg>
);

/** What the capsules held: one prize on its rays, or a shelf of three / five. Nothing here decides anything — the server already has. */
export function MachineWin({ drops, cost, byId, busy, again, onSell, onClose }: {
  drops: WinDrop[];
  /** What these capsules cost: Крашик and the win sound celebrate only a real plus. */
  cost: number;
  byId: Map<string, Brainrot>;
  busy: boolean;
  again: { label: string; onClick: () => void; coins?: number } | null;
  onSell: (drops: WinDrop[]) => void;
  onClose: () => void;
}) {
  const hat = useHat();
  const ref = useRef<HTMLDialogElement>(null);
  const [first] = useState(() => [...drops].sort((a, b) => b.value - a.value)[0]!);
  const one = drops.length === 1;
  const plus = drops.reduce((n, d) => n + d.value, 0) > cost;
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    sfx.burstOpen();
    const t = setTimeout(() => plus && sfx.reveal(tierOf(first.value)), 260);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per dialog
  }, [first]);
  const open = drops.filter((d) => d.itemId !== null && !d.sold);
  const sum = round2(open.reduce((s, d) => s + d.value, 0));
  const nameOf = (d: WinDrop) => (d.brainrotId ? (byId.get(d.brainrotId)?.name ?? 'Брейнрот') : 'Монеты');
  const art = (d: WinDrop) => (d.brainrotId ? <img src={byId.get(d.brainrotId)?.image} alt="" decoding="async" /> : <Coin size={one ? 96 : 44} />);

  return (
    <dialog ref={ref} className="mach-win" aria-label="Что было в капсуле" onCancel={(e) => { e.preventDefault(); if (!busy) onClose(); }}>
      <div className="mach-win__in">
        {one ? (
          <div className={cx('mach-win__one', `tier-${tierOf(first.value)}`)}>
            <div className="mach-win__rays g-rays" aria-hidden="true" />
            <Half cap={first.cap} top />
            <div className="mach-win__art">{art(first)}</div>
            <Half cap={first.cap} />
            <Krash pose="peek" mood={plus ? 'win' : 'idle'} hat={hat} className="mach-win__krash" />
          </div>
        ) : (
          <div className={cx('mach-win__many', drops.length === 3 && 'is-three')}>
            {drops.map((d, i) => (
              <div key={d.position} className={cx('mach-win__cell g-pop', `tier-${tierOf(d.value)}`, d.sold && 'is-sold')} style={{ ['--d' as string]: `${i * 0.09}s` }}>
                <span className="mach-win__pic g-rays">{art(d)}</span>
                <b className="mach-win__nm">{nameOf(d)}</b>
                {d.sold ? (
                  <span className="mach-win__note">Продан</span>
                ) : d.itemId === null ? (
                  <span className="mach-win__note">+{formatCoins(d.coins)} на балансе</span>
                ) : (
                  <button type="button" className="btn btn--gold btn--sm" disabled={busy} onClick={() => onSell([d])} aria-label={`Продать ${nameOf(d)} за ${formatCoins(d.value)}`}>
                    <Coin size={15} /> {formatCoins(d.value)}
                  </button>
                )}
              </div>
            ))}
            <Krash pose="peek" mood={plus ? 'win' : 'idle'} hat={hat} className="mach-win__krash" />
          </div>
        )}
        <div className="mach-win__text" aria-live="polite">
          {one ? (
            <>
              <h2>{first.brainrotId ? nameOf(first) : `+${formatCoins(first.coins)}`}</h2>
              <p className={`mach-win__sub tier-${tierOf(first.value)}`}>
                {first.brainrotId && <span className="g-tag mach-win__tier">{TIER_LABEL[tierOf(first.value)]}</span>}
                {first.brainrotId ? <span className="g-price"><Coin size={18} /> {formatCoins(first.value)}</span> : 'Монеты уже на балансе'}
              </p>
            </>
          ) : (
            <>
              <h2>{drops.length} {plural(drops.length, 'капсула', 'капсулы', 'капсул')}</h2>
              <p className="mach-win__sub">Внутри на <span className="g-price"><Coin size={18} /> {formatCoins(round2(drops.reduce((s, d) => s + d.value, 0)))}</span></p>
            </>
          )}
        </div>
        <div className="mach-win__act">
          {open.length > 0 && (
            <button type="button" className="btn btn--gold btn--lg" disabled={busy} onClick={() => onSell(open)}>
              {one || open.length === 1 ? 'Продать' : 'Продать всё'} <Coin size={20} /> {formatCoins(sum)}
            </button>
          )}
          <button type="button" className={cx('btn btn--lg', open.length ? 'btn--primary' : 'btn--primary')} disabled={busy} onClick={onClose} autoFocus>
            {open.length ? (one ? 'Оставить' : 'Оставить себе') : 'Отлично'}
          </button>
          {again && (
            <button type="button" className="btn btn--ghost mach-win__again" disabled={busy} onClick={again.onClick}>
              {again.label} {again.coins !== undefined && <><Coin size={18} /> {formatCoins(again.coins)}</>}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
