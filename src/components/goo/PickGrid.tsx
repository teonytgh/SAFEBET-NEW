import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import '../../styles/goo/pickers.css';
import { BrainrotCard } from '../BrainrotCard';
import { EmptyState } from '../EmptyState';
import { Icon } from '../Icon';
import { Glyph } from '../Glyph';
import type { InventoryItem } from '../InventoryGrid';
import { useCatalog } from '../../api/queries';
import type { Brainrot } from '../../../shared/types';
import { routeHref } from '../../lib/router';

/**
 * Lists of brainrots to pick from (2027-01, «Goo Park»): search + order on top, the shared .bcard below. Long lists are drawn in
 * portions as they are scrolled to, every card is memoised, so a tap redraws only the cards that changed.
 */
export type PickSort = 'expensive' | 'cheap' | 'new';
const SORT_LABEL: Record<PickSort, string> = { expensive: 'Дороже', cheap: 'Дешевле', new: 'Новые' };
const SORT_KEY = 'brainrotcrash:inventorySort';
const PORTION = 36;

export function savedSort(): PickSort {
  try {
    const v = localStorage.getItem(SORT_KEY);
    return v === 'cheap' || v === 'new' ? v : 'expensive';
  } catch {
    return 'expensive';
  }
}
export function saveSort(s: PickSort) {
  try {
    localStorage.setItem(SORT_KEY, s);
  } catch {
    // The order just isn't remembered.
  }
}

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').trim();
export const nameMatches = (b: Brainrot, q: string) => !q || norm(b.name).includes(q);
export const useQueryText = () => {
  const [text, setText] = useState('');
  return { text, setText, q: norm(useDeferredValue(text)) };
};

/** Search by name and one button that steps through the orders (it always says which one is on). */
export function PickBar({ text, onText, sort, sorts, onSort, children }: { text: string; onText: (v: string) => void; sort: PickSort; sorts: readonly PickSort[]; onSort: (s: PickSort) => void; children?: ReactNode }) {
  return (
    <div className="pk-bar">
      <label className="pk-search">
        <Glyph name="search" size={24} />
        <input type="search" value={text} onChange={(e) => onText(e.target.value)} placeholder="Найти брейнрота" aria-label="Поиск по названию" autoComplete="off" enterKeyHint="search" />
        {text && (
          <button type="button" className="pk-search__x" aria-label="Очистить поиск" onClick={() => onText('')}>
            <Icon name="close" size={16} />
          </button>
        )}
      </label>
      <button
        type="button"
        className="pk-sort"
        aria-label={`Порядок: ${SORT_LABEL[sort].toLowerCase()}. Сменить`}
        onClick={() => onSort(sorts[(sorts.indexOf(sort) + 1) % sorts.length]!)}
      >
        <span className={`pk-sort__bars is-${sort}`} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {SORT_LABEL[sort]}
      </button>
      {children}
    </div>
  );
}

/** How many cards are drawn now; grows when the end of the list comes near. `reset` = a new list starts from the top. */
export function usePortions(total: number, reset: string) {
  const [state, setState] = useState({ reset, n: PORTION });
  const n = state.reset === reset ? state.n : PORTION;
  const end = useRef<HTMLDivElement>(null);
  const more = total > n;
  useEffect(() => {
    const el = end.current;
    if (!el || !more) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setState({ reset, n: n + PORTION }), { rootMargin: '900px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [more, n, reset]);
  return { n, end: more ? <div ref={end} className="pk-end" aria-hidden="true" /> : null };
}

export function NothingFound({ onClear }: { onClear: () => void }) {
  return (
    <EmptyState
      title="Такого не нашлось"
      text="Проверь название или покажи всех."
      action={
        <button type="button" className="btn btn--sm" onClick={onClear}>
          Показать всех
        </button>
      }
    />
  );
}

const ItemCard = memo(function ItemCard({ item, b, at, one, disabled, onPick }: { item: InventoryItem; b: Brainrot; at: number; one: boolean; disabled: boolean; onPick: (i: InventoryItem) => void }) {
  const out = !!item.withdrawalId;
  return (
    <BrainrotCard
      brainrot={b}
      selected={at >= 0}
      disabled={disabled || out}
      muted={out}
      meta={out ? 'На выводе' : undefined}
      badge={at >= 0 ? (one ? <Icon name="check" size={14} /> : at + 1) : undefined}
      demo={item.demo}
      onClick={() => onPick(item)}
    />
  );
});

interface Props {
  items: InventoryItem[];
  /** Picks in order: each card shows its number. */
  selected: readonly number[];
  /** Only one can be picked: a tick instead of the number. */
  single?: boolean;
  disabled?: boolean;
  onPick: (item: InventoryItem) => void;
  emptyTitle?: string;
  emptyText?: string;
}

const ORDERS: readonly PickSort[] = ['expensive', 'cheap', 'new'];

/** The player's own brainrots. Those on a withdrawal go last, greyed out with «На выводе», and can't be picked. */
export function MyBrainrots({ items, selected, single = false, disabled = false, onPick, emptyTitle, emptyText }: Props) {
  const catalog = useCatalog();
  const [sort, setSort] = useState<PickSort>(savedSort);
  const { text, setText, q } = useQueryText();
  const sorted = useMemo(() => {
    const known = items.flatMap((item) => {
      const b = catalog.byId.get(item.brainrotId);
      return b ? [{ item, b }] : [];
    });
    return known.sort(
      (x, y) =>
        Number(!!x.item.withdrawalId) - Number(!!y.item.withdrawalId) ||
        (sort === 'new' ? y.item.id - x.item.id : sort === 'cheap' ? x.b.price - y.b.price : y.b.price - x.b.price) ||
        y.item.id - x.item.id,
    );
  }, [items, catalog, sort]);
  const shown = useMemo(() => (q ? sorted.filter((x) => nameMatches(x.b, q)) : sorted), [sorted, q]);
  const { n, end } = usePortions(shown.length, `${sort}|${q}`);
  const pick = useRef(onPick);
  pick.current = onPick;
  const stable = useRef((i: InventoryItem) => pick.current(i)).current;

  if (!sorted.length) {
    return (
      <EmptyState
        title={emptyTitle ?? 'Инвентарь пуст'}
        text={emptyText ?? 'Открой кейс — брейнроты из него сразу появятся здесь.'}
        action={
          <a className="btn btn--primary" href={routeHref('home')}>
            К кейсам
          </a>
        }
      />
    );
  }
  return (
    <div className="pk">
      {sorted.length > 3 && (
        <PickBar
          text={text}
          onText={setText}
          sort={sort}
          sorts={ORDERS}
          onSort={(s) => {
            setSort(s);
            saveSort(s);
          }}
        />
      )}
      {shown.length ? (
        <div className="pk-grid">
          {shown.slice(0, n).map(({ item, b }) => (
            <ItemCard key={item.id} item={item} b={b} at={selected.indexOf(item.id)} one={single} disabled={disabled} onPick={stable} />
          ))}
        </div>
      ) : (
        <NothingFound onClear={() => setText('')} />
      )}
      {end}
    </div>
  );
}
