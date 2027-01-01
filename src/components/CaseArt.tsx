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
const N = 40;
const STORE = 'brainrotcrash:case-fit';
const measured = new Map<string, Box | null>(load());
const waiting = new Map<string, Promise<Box | null>>();
/** One picture at a time: unpacking them is the heavy part, and the page is usually being scrolled meanwhile. */
let queue: Promise<unknown> = Promise.resolve();

function load(): [string, Box][] {
  try {
    return JSON.parse(localStorage.getItem(STORE) ?? '[]') as [string, Box][];
  } catch {
    return [];
  }
}
function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify([...measured].filter(([, box]) => box).slice(-200)));
  } catch {
    /* private mode */
  }
}

/** The picture shrunk to N×N by the browser's image thread (a file, never the <img>: reading that one unpacks it on the main thread). */
async function measure(src: string): Promise<Box | null> {
  const blob = await (await fetch(src)).blob();
  const full = await createImageBitmap(blob);
  const ratio = full.width / Math.max(1, full.height);
  const small = await createImageBitmap(full, { resizeWidth: N, resizeHeight: N, resizeQuality: 'low' });
  full.close();
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(small, 0, 0);
  small.close();
  const a = g.getImageData(0, 0, N, N).data;
  const on = (x: number, y: number) => a[(y * N + x) * 4 + 3]! > 40;
  let l = N, t = N, r = -1, b = -1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (on(x, y)) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); }
  const photo = on(1, 1) && on(N - 2, 1) && on(1, N - 2) && on(N - 2, N - 2);
  return r >= l ? { l: l / N, r: (r + 1) / N, t: t / N, b: (b + 1) / N, photo, ratio } : null;
}

function boxOf(src: string): Promise<Box | null> {
  const running = waiting.get(src);
  if (running) return running;
  // A picture that can't be read (another origin, an old browser) is shown as it is.
  const job = queue.then(() => measure(src)).catch(() => null).then((box) => {
    measured.set(src, box);
    waiting.delete(src);
    save();
    return box;
  });
  queue = job;
  waiting.set(src, job);
  return job;
}

function fit(e: SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  const src = img.currentSrc || img.src;
  const known = measured.get(src);
  if (known !== undefined) apply(img, known);
  else void boxOf(src).then((box) => img.isConnected && (img.currentSrc || img.src) === src && apply(img, box));
}

function apply(img: HTMLImageElement, box: Box | null) {
  const holder = img.parentElement;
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
