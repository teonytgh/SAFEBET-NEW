/**
 * Spin curves built from a SPEED profile (2026-11-17, the owner). A profile gives the speed (0…1) at each moment of the
 * spin; its integral, normalised, is the position. The compositor gets the same curve as ~90 keyframes with linear
 * steps between them (works in every WebView, unlike CSS `linear()`), and `at(t)` gives the loop the very same position
 * for ticks and highlights. The end position never changes — only how the motion gets there.
 */
export interface SpinCurve {
  at(t: number): number;
  frames(from: number, to: number, toCss: (v: number) => string): Keyframe[];
  /** Peak speed relative to an even spin (for normalising tick pitch). */
  peak: number;
}

const smooth = (u: number) => u * u * (3 - 2 * u);

function build(speed: (t: number) => number, n = 600): SpinCurve {
  const pos = new Float64Array(n + 1);
  let peak = 0;
  for (let i = 1; i <= n; i++) {
    const s = speed((i - 0.5) / n);
    peak = Math.max(peak, s);
    pos[i] = pos[i - 1]! + s;
  }
  const total = pos[n]!;
  for (let i = 0; i <= n; i++) pos[i]! /= total;
  const at = (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const x = t * n;
    const i = Math.floor(x);
    return pos[i]! + (pos[i + 1]! - pos[i]!) * (x - i);
  };
  return {
    at,
    peak: (peak * n) / total,
    frames(from, to, toCss) {
      const k = 90;
      return Array.from({ length: k + 1 }, (_, i) => ({ offset: i / k, transform: toCss(from + (to - from) * at(i / k)) }));
    },
  };
}

/**
 * Upgrader «Slime» spin (2026-12-11, the new owner's reference video: «другая крутка… когда почти останавливается, ещё
 * крутит чутка»), 9 s: a small pull back, a quick wind-up, full speed, a long brake down to a crawl, then ~3 s of the
 * needle still creeping on before it rests. The end position is the server's roll — only the motion changed.
 */
export const UPGRADE_CURVE = build((t) => {
  if (t < 0.035) return -0.12 * Math.sin((t / 0.035) * Math.PI); // a little pull back before the throw
  if (t < 0.13) return smooth((t - 0.035) / 0.095);
  if (t < 0.3) return 1;
  if (t < 0.66) return 0.08 + 0.92 * (1 - smooth((t - 0.3) / 0.36)); // the brake
  return 0.08 * (1 - (t - 0.66) / 0.34) ** 1.4; // the creep
});

/** Case reel (the owner: «сначала разгон, в середине скорость чуть падает, в конце медленно останавливается»). */
export const CASE_CURVE = build((t) => {
  if (t < 0.18) return 0.15 + 0.85 * smooth(t / 0.18); // quick wind-up
  if (t < 0.55) return 1 - 0.3 * smooth((t - 0.18) / 0.37); // eases a little in the middle
  const u = (t - 0.55) / 0.45;
  return 0.7 * (1 - u) ** 2.2; // slow stop
});
