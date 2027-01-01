import type { ReactNode } from 'react';
import type { IconName } from './Icon';
import { Krash } from './goo/Krash';

/** Nothing here yet: Крашик naps next to what to do about it. `icon` is kept for callers of the older look. */
export function EmptyState({ title, text, action }: { icon?: IconName; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <Krash pose="stand" mood="sleep" className="empty__icon" />
      <p className="empty__title">{title}</p>
      <p className="empty__text">{text}</p>
      {action}
    </div>
  );
}
