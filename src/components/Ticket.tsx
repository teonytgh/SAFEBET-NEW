/** The quest ticket (public/goo/i/ticket.svg), sized inline like `Coin` so card image rules never stretch it. */
export function Ticket({ size = 18, className }: { size?: number; className?: string }) {
  const s = Math.round(size * 1.15);
  return <img className={className ? `ticket ${className}` : 'ticket'} src="/goo/i/ticket.svg" width={s} height={s} style={{ width: s, height: s, minWidth: s, flex: 'none', transform: 'rotate(-10deg)', margin: 0 }} alt="" aria-hidden="true" draggable={false} decoding="async" />;
}
