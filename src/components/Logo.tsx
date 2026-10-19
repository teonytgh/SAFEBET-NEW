/** The red / blue BZ mark (public/logo-bz.webp, a bigger copy for the splash). */
export function BrandMark({ height = 22 }: { height?: number }) {
  return <img className="brand-mark" src={height > 48 ? '/logo-bz-256.webp' : '/logo-bz.webp'} height={height} alt="" aria-hidden="true" draggable={false} />;
}

export function Logo() {
  return (
    <span className="logo">
      <BrandMark height={22} />
      <span className="logo__name">
        BRAIN<span className="logo__zone">ZONE</span>
      </span>
    </span>
  );
}
