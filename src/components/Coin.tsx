import { useId } from 'react';

export function Coin({ size = 18, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      style={{ flex: 'none' }}
    >
      <defs>
        <linearGradient id={`${id}rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd75e" />
          <stop offset="1" stopColor="#b86a0c" />
        </linearGradient>
        <linearGradient id={`${id}face`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffeb9c" />
          <stop offset="0.5" stopColor="#f7bd34" />
          <stop offset="1" stopColor="#e0901a" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="15" fill={`url(#${id}rim)`} />
      <circle cx="16" cy="16" r="12.2" fill={`url(#${id}face)`} stroke="#fff4c8" strokeOpacity="0.55" strokeWidth="0.8" />
      <path
        fillRule="evenodd"
        fill="#7a3f05"
        d="M10.6 8.6H17c2.6 0 4 1.4 4 3.4 0 1.4-.8 2.4-1.9 2.9 1.6.5 2.6 1.7 2.6 3.5 0 3.1-2 5-5.1 5H10.6zM13.5 11.1V14h2.9c1.1 0 1.7-.6 1.7-1.5s-.6-1.4-1.7-1.4zM13.5 16.4v4.5h3.1c1.3 0 2.1-.9 2.1-2.3s-.8-2.2-2.1-2.2z"
      />
      <ellipse cx="11.5" cy="9.5" rx="4.5" ry="2" fill="#fff" opacity="0.28" transform="rotate(-35 11.5 9.5)" />
    </svg>
  );
}
