import type { ReactNode } from 'react';
import type { Brainrot } from '../../../shared/types';
import { cx, formatCoins } from '../../lib/format';
import { tierOf } from '../../lib/tier';
import { Coin } from '../Coin';
import { DemoTag } from '../DemoTag';
import '../../styles/goo/locker.css';

export interface LockerCell {
  key: string | number;
  b: Brainrot;
  count?: number;
  demo?: boolean;
  /** On a withdrawal: behind the tape «на выводе». */
  locked?: boolean;
  selected?: boolean;
  disabled?: boolean;
  title?: string;
  onTap?: () => void;
}

/** Brainrots on the shelves of a locker: each stands in its niche, the shelf's edge carries the name and the price. */
export function Shelves({ cells }: { cells: LockerCell[] }) {
  return (
    <div className="shelves">
      {cells.map((c) => {
        const body = (
          <>
            <span className="niche__art">
              <img src={c.b.image} alt="" loading="lazy" decoding="async" />
              {c.demo && <DemoTag corner />}
              {(c.count ?? 1) > 1 && <b className="niche__count">×{c.count}</b>}
              {c.selected && (
                <span className="niche__tick" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18">
                    <path d="M4 13 L10 19 L21 6" fill="none" stroke="#1c0d31" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
              {c.locked && <span className="niche__tape">на выводе</span>}
            </span>
            <span className="niche__rail">
              <span className="niche__name">{c.b.name}</span>
              <span className="niche__price">
                {formatCoins(c.b.price)} <Coin size={14} />
              </span>
            </span>
          </>
        );
        const cls = cx('niche', `tier-${tierOf(c.b.price)}`, c.selected && 'is-on', c.locked && 'is-locked');
        return c.onTap ? (
          <button key={c.key} type="button" className={cls} aria-pressed={c.locked ? undefined : !!c.selected} disabled={c.disabled} title={c.title} onClick={c.onTap}>
            {body}
          </button>
        ) : (
          <span key={c.key} className={cls} title={c.title}>
            {body}
          </span>
        );
      })}
    </div>
  );
}

/** The steel cabinet around the shelves: a name plate with vents, the tools, the shelves, the kick plate. */
export function Locker({ title, sub, tools, foot, children, id, headline }: { title: string; sub?: ReactNode; tools?: ReactNode; foot?: ReactNode; children: ReactNode; id?: string; headline?: ReactNode }) {
  return (
    <section className="locker" aria-labelledby={id} data-tour={id === 'inv-title' ? 'inventory' : undefined}>
      <header className="locker__top">
        <span className="locker__plate">
          <h2 id={id}>{title}</h2>
          {sub && <span className="locker__sub">{sub}</span>}
        </span>
        <i className="locker__vents" aria-hidden="true" />
        <img className="locker__dial" src="/goo/prof/dial.svg" width={50} height={50} alt="" decoding="async" />
      </header>
      {headline}
      {tools && <div className="locker__tools">{tools}</div>}
      <div className="locker__in">{children}</div>
      {foot && <footer className="locker__foot">{foot}</footer>}
    </section>
  );
}
