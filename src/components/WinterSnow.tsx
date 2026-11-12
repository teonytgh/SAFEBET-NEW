import { winterSeason } from '../lib/season';
import { useLeaves } from '../store/leaves';
import '../styles/winter.css';

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = () => document.documentElement.hasAttribute('data-lite');

/**
 * Winter snowfall (2026-11-12, the owner: «чтоб всегда снегопад был и побольше снега»): it never stops while the winter
 * theme is on. Cheap by design — three tiled layers of flakes (public/winter/snow-far|mid|near.svg) that each slide one
 * tile down in a loop by transform only (compositor work, no per-flake elements); «Облегчённые эффекты» keep one layer,
 * reduced motion and the «Снегопад» switch keep none. Never takes a tap; over the page and the case opening.
 */
export function WinterSnow() {
  const wanted = useLeaves();
  if (!wanted || !winterSeason() || reducedMotion()) return null;
  const layers = lite() ? ['mid'] : ['far', 'mid', 'near'];
  return (
    <div className="snow" aria-hidden="true">
      {layers.map((l) => (
        <i key={l} className={`snow__layer snow__layer--${l}`} />
      ))}
    </div>
  );
}
