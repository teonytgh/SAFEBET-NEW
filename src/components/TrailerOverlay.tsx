import { useEffect, useRef, useState } from 'react';
import { useCatalog } from '../api/queries';
import { bgMusic } from '../lib/bgMusic';

/**
 * The winter update trailer (2026-12-01, the owner: «в админке катсцену запустить»): an owner presses «Запустить» in
 * admin «Ивенты» → the `trailer` setting rides with the catalog → every open app, and every app opened before `until`,
 * plays /events/winter-trailer.mp4 once (device-local seen-mark). With sound when the WebView allows it, else muted
 * with a «Со звуком» button; «Пропустить» always.
 */
const SEEN = 'brainrotcrash:trailer-seen';
const SRC = '/events/winter-trailer.mp4?v=1';

function seen(): number {
  try {
    return Number(localStorage.getItem(SEEN)) || 0;
  } catch {
    return 0;
  }
}

function markSeen(at: number) {
  try {
    localStorage.setItem(SEEN, String(at));
  } catch {
    /* private mode: it may show again — fine */
  }
}

export function TrailerOverlay() {
  const trailer = useCatalog().trailer ?? null;
  const [playing, setPlaying] = useState<number | null>(null);
  const [muted, setMuted] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!trailer || playing === trailer.at) return;
    if (trailer.until <= Date.now() || seen() >= trailer.at) return;
    markSeen(trailer.at);
    setPlaying(trailer.at);
  }, [trailer, playing]);

  useEffect(() => {
    bgMusic.hold(playing !== null);
    return () => bgMusic.hold(false);
  }, [playing]);

  useEffect(() => {
    const v = video.current;
    if (playing === null || !v) return;
    v.muted = false;
    v.play().catch(() => {
      // No sound before a tap (autoplay rules): play muted and offer the sound.
      v.muted = true;
      setMuted(true);
      v.play().catch(() => setMuted(true));
    });
  }, [playing]);

  if (playing === null) return null;
  const close = () => setPlaying(null);
  return (
    <div className="trailer" role="dialog" aria-label="Трейлер зимнего обновления">
      <video ref={video} className="trailer__video" src={SRC} playsInline preload="auto" onEnded={close} onError={close} />
      <div className="trailer__bar">
        {muted && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              const v = video.current;
              if (!v) return;
              v.muted = false;
              setMuted(false);
              v.play().catch(() => undefined);
            }}
          >
            🔊 Со звуком
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={close}>
          Пропустить
        </button>
      </div>
    </div>
  );
}
