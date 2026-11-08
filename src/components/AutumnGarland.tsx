/**
 * An autumn string of lights under the header (2026-11-04, the owner circled the strip under the header: «осенние
 * гирлянды»). Until the end of autumn (1 December 2026 00:00 MSK). A sagging wire with warm bulbs and small maple
 * leaves. The twinkle is two full-width glow layers fading in turn (2 compositor animations — 13 pseudo-element
 * animations used to re-style the page every frame: ~75 % of the idle CPU on most pages). Never takes a tap.
 */
const UNTIL = Date.UTC(2026, 10, 30, 21);
const COLORS = ['#ffb347', '#ff6b2c', '#ffd25e', '#e2462b', '#ff9a3c', '#c9d74f'];
const SEGMENTS = 26;

/** `reel`: the same string over a case reel's frame, with a heap of fallen leaves along its bottom (2026-11-06). */
export function AutumnGarland({ reel = false, card = false }: { reel?: boolean; card?: boolean }) {
  if (Date.now() >= UNTIL || document.documentElement.dataset.season === 'halloween') return null;
  return (
    <>
    {reel && <span className="reel__leaves" aria-hidden="true" />}
    <div className={reel || card ? 'garland garland--reel' : 'garland'} aria-hidden="true">
      {Array.from({ length: reel || card ? 8 : SEGMENTS }, (_, i) => (
        <span key={i} className="garland__seg" style={{ '--c': COLORS[i % COLORS.length] } as React.CSSProperties}>
          <svg viewBox="0 0 72 26" width="72" height="26">
            <path d="M0 3 Q36 17 72 3" fill="none" stroke="#3a2a1c" strokeWidth="1.6" />
            {i % 2 === 1 && <path className="garland__leaf" d="M36 10 l-4 2 2 1 -3 3 3 -.5 -.5 3 2.5 -2 2.5 2 -.5 -3 3 .5 -3 -3 2 -1z" />}
          </svg>
          {i % 2 === 0 && <i className="garland__bulb" />}
        </span>
      ))}
      <span className="garland__twinkle garland__twinkle--a" />
      <span className="garland__twinkle garland__twinkle--b" />
    </div>
    </>
  );
}
