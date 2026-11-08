/** The BC mark: a red B, a blue C and a gold crash arrow (public/logo-bc.webp, a bigger copy for the splash; scripts/blender/brand.py). */
export function BrandMark({ height = 22 }: { height?: number }) {
  return <img className="brand-mark" src={height > 48 ? '/logo-bc-256.webp' : '/logo-bc.webp'} height={height} alt="" aria-hidden="true" draggable={false} />;
}

/** The pixel logo (2026-11-08, the owner's mascot + BC on a transparent background, public/logo-pixel.webp). */
export function Logo() {
  return (
    <span className="logo logo--pixel">
      <img className="logo-pixel" src="/logo-pixel.webp" alt="BrainrotCrash" width={104} height={43} draggable={false} />
    </span>
  );
}
