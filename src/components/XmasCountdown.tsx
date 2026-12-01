import { NEWS_URL } from '../../shared/links';
import { openTelegramLink } from '../lib/telegram';
import { useNow, useReached } from '../lib/useNow';
import '../styles/xmas.css';

/** 1 December 2026 01:30 Moscow time — the Christmas update. */
export const XMAS_UPDATE_AT = Date.UTC(2026, 10, 30, 22, 30); // 01:30 MSK (the owner moved it)

const pad = (n: number) => String(n).padStart(2, '0');

/** The four live numbers; only this part re-renders every second. */
function Digits() {
  const now = useNow(1000);
  const left = Math.max(0, XMAS_UPDATE_AT - now);
  const s = Math.floor(left / 1000);
  const parts = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
  return (
    <>
      {parts.map((v, i) => (
        <b key={i} className={`xmas-cd__n xmas-cd__n--${i}`}>
          {pad(v)}
        </b>
      ))}
    </>
  );
}

/**
 * «Рождественская обнова» (2026-11-12, the owner's banner): a countdown to 1 December on the home page. The picture is
 * the owner's art with its printed numbers painted out (public/winter/xmas-countdown.webp); the live numbers sit in the
 * four boxes. A tap opens the news channel, where the update is announced. Gone by itself once the moment comes.
 */
export function XmasCountdown() {
  return null; // paused by the owner (2026-11-30): the Christmas update moves to a later date
}
export function XmasCountdownPaused() {
  const reached = useReached(XMAS_UPDATE_AT);
  if (reached) return null;
  return (
    <button
      type="button"
      className="xmas-cd"
      aria-label="Рождественская обнова — до 1 декабря. Открыть канал новостей"
      onClick={() => NEWS_URL && openTelegramLink(NEWS_URL)}
    >
      <img className="xmas-cd__art" src="/winter/xmas-countdown.webp" alt="" width={2172} height={724} decoding="async" />
      <Digits />
      <span className="xmas-cd__more">Что будет в обнове →</span>
    </button>
  );
}
