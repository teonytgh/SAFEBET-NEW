import { Krash } from './goo/Krash';
import { useHat } from './goo/hat';

/** Крашик's face as the brand mark (splash and gate screens). */
export function BrandMark({ height = 22 }: { height?: number }) {
  return <Krash pose="face" mood="idle" style={{ height, width: 'auto' }} className="brand-mark" />;
}

/** The header's logo: Крашик + «BRAINROT CRASH» in two chunky lines. */
export function Logo() {
  const hat = useHat();
  return (
    <span className="glogo">
      <Krash pose="face" mood="idle" hat={hat} />
      <span className="glogo__word">
        BRAINROT <b>CRASH</b>
      </span>
    </span>
  );
}
