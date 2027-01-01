import type { ReactNode } from 'react';
import { Glyph, type GooIcon } from '../Glyph';

/** A section's heading: cartoon icon, chunky title, how many, and an optional link on the right. */
export function SectionHead({ icon, title, count, href, onGo, go = 'Все', id, children }: { icon: GooIcon; title: string; count?: number | string; href?: string; onGo?: () => void; go?: string; id?: string; children?: ReactNode }) {
  const more = (
    <>
      {go}
      <Glyph name="chevron" size={14} />
    </>
  );
  return (
    <div className="g-head">
      <Glyph name={icon} size={36} />
      <h2 id={id}>{title}</h2>
      {count != null && <span className="g-tag g-head__count">{count}</span>}
      {children}
      {href && <a className="g-head__go" href={href}>{more}</a>}
      {onGo && <button type="button" className="g-head__go" onClick={onGo}>{more}</button>}
    </div>
  );
}
