import { useEffect, useState } from 'react';

/** Крашик wears his Santa hat while the winter look is on (html[data-season='winter'], App.tsx). */
export function useHat() {
  const read = () => document.documentElement.dataset.season === 'winter';
  const [hat, setHat] = useState(read);
  useEffect(() => {
    setHat(read());
    const mo = new MutationObserver(() => setHat(read()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });
    return () => mo.disconnect();
  }, []);
  return hat;
}
