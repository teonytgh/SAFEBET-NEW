import type { SyntheticEvent } from 'react';
import { useCatalog } from '../api/queries';
import type { CaseDef } from '../../shared/types';
import { cx } from '../lib/format';
import '../styles/goo/home-cards.css';

const OWN_ART = /^\/cases\/[a-z0-9-]+\.svg$/;

/**
 * Case pictures come in every shape: chests on transparency with wide empty margins, tall boxes, and plain photos an
 * admin uploaded. Measured once per picture on a 40×40 canvas: where the art really is (to fill its frame, standing on the
 * frame's floor — `--fit*`, read by `.case-art--fit`) and whether it is an opaque photo (`.is-photo` gets a frame).
 */
type Box = { l: number; t: number; r: number; b: number; photo: boolean; ratio: number };
const measured = new Map<string, Box | null>();
const N = 40;

function measure(img: HTMLImageElement): Box | null {
  const key = img.currentSrc || img.src;
  const known = measured.get(key);
  if (known !== undefined) return known;
  let box: Box | null = null;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(img, 0, 0, N, N);
    const a = g.getImageData(0, 0, N, N).data;
    const on = (x: number, y: number) => a[(y * N + x) * 4 + 3]! > 40;
    let l = N, t = N, r = -1, b = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(x, y)) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
    const photo = on(1, 1) && on(N - 2, 1) && on(1, N - 2) && on(N - 2, N - 2);
    if (r >= l) box = { l: l / N, r: (r + 1) / N, t: t / N, b: (b + 1) / N, photo, ratio: img.naturalWidth / Math.max(1, img.naturalHeight) };
  } catch {
    // A picture from another origin can't be read: shown as it is.
  }
  measured.set(key, box);
  return box;
}

function fit(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  const holder = img.parentElement;
  const box = measure(img);
  if (!holder || !box) return;
  holder.classList.toggle('is-photo', box.photo);
  const W = img.clientWidth;
  const H = img.clientHeight;
  if (box.photo || !W || !H) return;
  // The picture as `object-fit: contain` lays it out, centred in its frame.
  const w = Math.min(W, H * box.ratio);
  const h = w / box.ratio;
  const cw = (box.r - box.l) * w;
  const ch = (box.b - box.t) * h;
  const s = Math.min(W / cw, H / ch, 1.7);
  const cx0 = (W - w) / 2 + ((box.l + box.r) / 2) * w;
  const bottom = (H - h) / 2 + box.b * h;
  holder.style.setProperty('--fit', s.toFixed(3));
  holder.style.setProperty('--fit-x', `${(((W / 2 - cx0) * s) / W) * 100}%`);
  holder.style.setProperty('--fit-y', `${((H - (H / 2 + (bottom - H / 2) * s)) / H) * 100}%`);
}

/** Our chest with the case's most valuable brainrot peeking out from behind the lid; custom uploads are shown as is. */
export function CaseArt({ kase, className, lazy }: { kase: CaseDef; className?: string; lazy?: boolean }) {
  const catalog = useCatalog();
  const own = OWN_ART.test(kase.image);
  const top = own
    ? kase.items
        .map((i) => catalog.byId.get(i.brainrotId))
        .filter((b) => b && b.status !== 'hidden')
        .sort((a, b) => b!.price - a!.price)[0]
    : null;
  return (
    <span className={cx('case-art', className)}>
      {top && <img className="case-art__item" src={top.image} alt="" loading={lazy ? 'lazy' : undefined} decoding="async" />}
      <img className="case-art__box" src={kase.image} alt="" loading={lazy ? 'lazy' : undefined} decoding="async" draggable={false} onLoad={own ? undefined : fit} />
    </span>
  );
}
