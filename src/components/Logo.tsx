export function BrainMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false" style={{ flex: 'none' }}>
      <path
        style={{ fill: 'var(--red)' }}
        d="M15.2 6c-2.4-.8-4.8.2-5.6 2.2-2.2.2-3.8 2.2-3.4 4.4-1.6 1-2.2 3.2-1.2 5-.6 2 .4 4.2 2.4 5 .4 2.2 2.6 3.8 4.8 3.4 1 .8 2 1 3 .8z"
      />
      <path
        style={{ fill: 'var(--blue-strong)' }}
        d="M16.8 6c2.4-.8 4.8.2 5.6 2.2 2.2.2 3.8 2.2 3.4 4.4 1.6 1 2.2 3.2 1.2 5 .6 2-.4 4.2-2.4 5-.4 2.2-2.6 3.8-4.8 3.4-1 .8-2 1-3 .8z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeOpacity="0.9"
        strokeWidth="1.4"
        strokeLinecap="round"
        d="M9.6 8.2c1 1.4 2.4 1.8 3.4 1.4M6.2 12.6c1.8.6 3.4.2 4.4-.8M5 17.6c1.6-.4 3 0 4 1.2M7.4 22.6c1.4-.6 2.4-1.8 2.6-3.2M22.4 8.2c-1 1.4-2.4 1.8-3.4 1.4M25.8 12.6c-1.8.6-3.4.2-4.4-.8M27 17.6c-1.6-.4-3 0-4 1.2M24.6 22.6c-1.4-.6-2.4-1.8-2.6-3.2"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <span className="logo__gg">GG</span>
      <BrainMark size={22} />
      <span className="logo__name">
        BRAIN<span className="logo__x">X</span>
      </span>
    </span>
  );
}
