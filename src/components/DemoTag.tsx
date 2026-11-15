import { cx } from '../lib/format';

/**
 * The demo mark (2026-11-15, the owner: «убери текст у демо, поставь значок»): a small flask — practice money, the
 * «лаборатория». Was the word «ДЕМО» (iteration 35). An admin's demo gift or what it won plays like any other but is
 * never withdrawn, exchanged, put in a battle or spent on a promo code. Screen readers and the tooltip still say «демо».
 */
export function DemoIcon({ size = 12, className }: { size?: number; className?: string }) {
  return (
    <svg className={cx('demo-ico', className)} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M6 1.5h4M6.6 1.5v4.2L2.9 12.4a1.4 1.4 0 0 0 1.2 2.1h7.8a1.4 1.4 0 0 0 1.2-2.1L9.4 5.7V1.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.6 10h6.8l1.2 2.4a.8.8 0 0 1-.7 1.1H4.1a.8.8 0 0 1-.7-1.1Z" fill="currentColor" />
    </svg>
  );
}

export function DemoTag({ corner, className }: { corner?: boolean; className?: string }) {
  return (
    <span className={cx('demo-tag', corner && 'demo-tag--corner', className)} title="Демо: играть можно, вывести нельзя" role="img" aria-label="Демо">
      <DemoIcon size={corner ? 11 : 12} />
    </span>
  );
}
