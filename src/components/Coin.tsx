/** The BZ coin (public/coin.webp, a bigger copy for large sizes). */
export function Coin({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <img
      className={className ? `coin ${className}` : 'coin'}
      src={size > 48 ? '/coin-256.webp' : '/coin.webp'}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
    />
  );
}
