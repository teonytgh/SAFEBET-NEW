import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrainrotThumb } from '../BrainrotCard';
import { Coin } from '../Coin';
import { DemoTag } from '../DemoTag';
import { Glyph, type GooIcon } from '../Glyph';
import type { InventoryItem } from '../InventoryGrid';
import { Sheet } from '../Sheet';
import type { Brainrot } from '../../../shared/types';
import { cx, formatCoins } from '../../lib/format';
import { openSheet } from '../../store/ui';
import { Krash, type KrashMood } from './Krash';
import '../../styles/goo/games2-parts.css';

/**
 * What the four attractions of the «Goo Park» share (Батлы, Бутылочка, Кнопка, Winter Fuse): the title with its «?» sheet, the
 * tray with the staked brainrots, the result board with Крашик, the fairness line and the hall of fame.
 */

export interface PickedItem {
  item: InventoryItem;
  b: Brainrot;
}

export interface HowStep {
  icon: GooIcon;
  title: string;
  text: ReactNode;
}

export const reduced = () =>
  typeof matchMedia === 'function' && (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.lite !== undefined);

/** Title + «?»: the rules live in a sheet, not in a wall of text on the page. */
export function GameHead({ id, title, steps, note, how = 'Как играть', children }: { id: string; title: string; steps: HowStep[]; note?: ReactNode; how?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="g2-head">
      <h1 id={id}>{title}</h1>
      <span className="g2-head__side">
        {children}
        <button type="button" className="icon-btn g2-head__q" aria-label={how} onClick={() => setOpen(true)}>
          ?
        </button>
      </span>
      <Sheet open={open} onClose={() => setOpen(false)} title={how}>
        <ol className="g2-how">
          {steps.map((s, i) => (
            <li key={i}>
              <span className="g2-how__ico">
                <Glyph name={s.icon} size={40} />
                <i>{i + 1}</i>
              </span>
              <span>
                <b>{s.title}</b>
                <small>{s.text}</small>
              </span>
            </li>
          ))}
        </ol>
        {note && <div className="g2-how__note">{note}</div>}
        <button type="button" className="btn btn--primary btn--block" onClick={() => setOpen(false)}>
          Понятно
        </button>
      </Sheet>
    </header>
  );
}

/** The tray: `max` holes for the staked brainrots. The whole tray is one button that opens the picker. */
export function StakeTray({
  items,
  max,
  value,
  disabled,
  empty,
  locked,
  onOpen,
  className,
}: {
  items: PickedItem[];
  max: number;
  value: number;
  disabled?: boolean;
  /** The player has nothing to stake: the tray says where brainrots come from. */
  empty?: boolean;
  /** The stake is in the game: pictures only. */
  locked?: boolean;
  onOpen: () => void;
  className?: string;
}) {
  if (empty && !items.length) {
    return (
      <a className={cx('g2-tray g2-tray--none', className)} href="#/">
        <Krash pose="face" mood="sleep" />
        <span>
          <b>Ставить пока нечего</b>
          <small>Открой кейс — брейнроты сразу лягут сюда</small>
        </span>
        <Glyph name="chevron" size={18} />
      </a>
    );
  }
  return (
    <button type="button" className={cx('g2-tray', items.length > 0 && 'is-set', locked && 'is-locked', className)} onClick={onOpen} disabled={disabled || locked} aria-label={items.length ? `Ставка: ${items.map((p) => p.b.name).join(', ')}. Изменить` : 'Выбрать брейнротов в ставку'}>
      <span className="g2-tray__tab">
        Ставка{' '}
        <i>
          {items.length}/{max}
        </i>
      </span>
      <span className="g2-tray__sum" data-private="stakes">
        {items.length ? (
          <>
            <Coin size={17} /> {formatCoins(value)}
          </>
        ) : (
          'выбери брейнротов'
        )}
      </span>
      <span className="g2-tray__slots" data-private="stakes" style={{ gridTemplateColumns: `repeat(${max}, minmax(0, 1fr))` }}>
        {Array.from({ length: max }, (_, i) => {
          const p = items[i];
          return p ? (
            <span key={p.item.id} className="g2-slot is-full g-pop">
              <BrainrotThumb brainrot={p.b} size={48} />
              {p.item.demo && <DemoTag corner />}
            </span>
          ) : (
            <span key={`e${i}`} className="g2-slot">
              {i === items.length && !locked ? <Glyph name="plus" size={20} /> : null}
            </span>
          );
        })}
      </span>
    </button>
  );
}

/** How a round ended: Крашик's mood, what came out, the numbers. `onClose` = a tap takes it away. */
export function ResultBoard({ tone, mood, title, children, prize, onClose, closeLabel = 'Закрыть' }: { tone: 'win' | 'lose' | 'even'; mood: KrashMood; title: ReactNode; children?: ReactNode; prize?: Brainrot | null; onClose?: () => void; closeLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  // On a short phone the board mounts under the dock: bring it up just enough to be read.
  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  }, []);
  return (
    <div ref={ref} className={cx('g2-res', `is-${tone}`)} role="status">
      <Krash pose="face" mood={mood} className="g2-res__krash" />
      <span className="g2-res__text">
        <b className="g2-res__title">{title}</b>
        <span className="g2-res__sub">{children}</span>
      </span>
      {prize && <BrainrotThumb brainrot={prize} size={58} />}
      {onClose && (
        <button type="button" className="g2-res__x" aria-label={closeLabel} onClick={onClose}>
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M5 5 19 19M19 5 5 19" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}

/** «Честная игра» — one quiet line; a tap opens the sheet where every past game can be recomputed. */
export function FairLine({ children }: { children?: ReactNode }) {
  return (
    <button type="button" className="g2-fair" onClick={() => openSheet('fair')}>
      <Glyph name="shield" size={22} />
      <span>
        <b>Честная игра</b>
        {children && <small>{children}</small>}
      </span>
      <Glyph name="chevron" size={14} />
    </button>
  );
}

/** My last rounds as little tokens. */
export function RunChips({ label, runs }: { label: string; runs: { key: string; up: boolean; text: string }[] }) {
  if (!runs.length) return null;
  return (
    <div className="g2-runs" aria-label={label}>
      {runs.map((r) => (
        <span key={r.key} className={cx('g2-run', r.up && 'is-up')}>
          {r.text}
        </span>
      ))}
    </div>
  );
}

export interface FameRow {
  key: string;
  name: string;
  sub: ReactNode;
  value: number;
  b?: Brainrot | null;
}

/** The hall of fame: a hanging board, the first three on medals. */
export function FameBoard({ id, title, rows, empty }: { id: string; title: string; rows: FameRow[]; empty: string }) {
  return (
    <section className="g2-fame" aria-labelledby={id}>
      <span className="g2-fame__nails" aria-hidden="true" />
      <h2 id={id}>
        <Glyph name="trophy" size={30} /> {title}
      </h2>
      {rows.length === 0 ? (
        <p className="g2-fame__empty">{empty}</p>
      ) : (
        <ol>
          {rows.map((t, i) => (
            <li key={t.key}>
              <span className={cx('g2-fame__rank', i < 3 && `is-${i + 1}`)}>{i + 1}</span>
              <span className="g2-fame__who">
                <b>{t.name}</b>
                <small>{t.sub}</small>
              </span>
              {t.b && <BrainrotThumb brainrot={t.b} size={36} />}
              <span className="g-price">
                <Coin size={15} /> {formatCoins(t.value)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
