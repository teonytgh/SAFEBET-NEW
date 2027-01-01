import type { CSSProperties } from 'react';

/**
 * The park's coin: a cartoon gold B (public/goo/coin.svg). Its size is inline so that `img` rules of the
 * cards it sits in (brainrot pictures: width %, float animations) never stretch it.
 */
export function Coin({ size = 18, className }: { size?: number; className?: string }) {
  const style: CSSProperties = { width: size, height: size, minWidth: size, maxWidth: size, flex: 'none', position: 'static', animation: 'none', transform: 'none', margin: 0 };
  return (
    <img
      className={className ? `coin ${className}` : 'coin'}
      src="/goo/coin.svg"
      width={size}
      height={size}
      style={style}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
    />
  );
}
