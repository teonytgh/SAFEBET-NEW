import type { Brainrot } from '../../../shared/types';
import { cx, formatCoins } from '../../lib/format';
import { tierOf } from '../../lib/tier';
import { Coin } from '../Coin';
import { DemoTag } from '../DemoTag';
import { Glyph } from '../Glyph';
import '../../styles/goo/betslot.css';

/** The stake as a little shelf: the brainrots standing on it and what they are worth together. Empty = a dashed hole with «+». */
export function BetSlot({ items, demo, value, empty = 'Ставка', onClick, disabled, note, className }: {
  items: readonly Brainrot[];
  demo?: boolean;
  value: number;
  empty?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Instead of the name: «в полёте», «ждёт старта»… */
  note?: string;
  className?: string;
}) {
  const body = items.length ? (
    <>
      <span className={cx('bslot__art', items.length > 1 && 'is-many')}>
        {items.slice(0, 5).map((b, i) => (
          <i key={i} className={`tier-${tierOf(b.price)}`}><img src={b.image} alt="" decoding="async" /></i>
        ))}
      </span>
      <span className="bslot__text">
        <small>{note ?? (items.length === 1 ? items[0]!.name : `${items.length} в ставке`)}</small>
        <b data-private="stakes"><Coin size={14} /> {formatCoins(value)}</b>
      </span>
      {demo && <DemoTag className="bslot__demo" />}
    </>
  ) : (
    <>
      <span className="bslot__hole"><Glyph name="plus" size={22} /></span>
      <span className="bslot__text"><b>{empty}</b></span>
    </>
  );
  const cls = cx('bslot', !items.length && 'is-empty', className);
  return onClick ? (
    <button type="button" className={cls} onClick={onClick} disabled={disabled} aria-label={items.length ? `Ставка: ${items.map((b) => b.name).join(', ')}. Поменять` : 'Выбрать ставку'}>{body}</button>
  ) : (
    <div className={cls}>{body}</div>
  );
}
