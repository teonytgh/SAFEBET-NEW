import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ARENA_MODES } from '../../shared/arena';
import { useMe } from '../api/queries';
import { bgMusic } from '../lib/bgMusic';
import { formatCompactCoins } from '../lib/format';
import { bindBackButton, landscape } from '../lib/telegram';
import { useRoute } from '../lib/router';
import { closeGame, leaveIsland, useIsland } from '../store/island';
import { toast } from '../store/toast';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { Krash } from './goo/Krash';
import '../styles/goo/island.css';

const portrait = () => window.innerHeight > window.innerWidth;
const touch = () => navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches;

/** The screen's safe insets (the phone's own + Telegram's buttons in fullscreen), in px: top, right, bottom, left. */
function insets(): [number, number, number, number] {
  const probe = document.createElement('div');
  const side = (s: string) => `calc(max(env(safe-area-inset-${s}, 0px), var(--tg-safe-area-inset-${s}, 0px)) + var(--tg-content-safe-area-inset-${s}, 0px))`;
  probe.style.cssText = `position:fixed;visibility:hidden;padding:${side('top')} ${side('right')} ${side('bottom')} ${side('left')}`;
  document.body.append(probe);
  const c = getComputedStyle(probe);
  const out = [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map((v) => parseFloat(v) || 0) as [number, number, number, number];
  probe.remove();
  return out;
}

/** The island's frame and, while a cabinet's game is open, the strip that leads back to it. */
export function Island() {
  const { game } = useIsland();
  const route = useRoute();
  const { user } = useMe();
  const frame = useRef<HTMLIFrameElement>(null);
  const [tall, setTall] = useState(portrait);
  /** The player can't (or won't) turn the phone: the picture is turned instead. */
  const [turned, setTurned] = useState(false);
  const rotate = tall && turned && touch();

  // Fullscreen, sideways, no accidental swipe-to-close, no site music — all given back on the way out.
  useEffect(() => {
    bgMusic.hold(true, 'arena');
    const release = landscape.enter();
    const resize = () => setTall(portrait());
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      bgMusic.hold(false, 'arena');
      release();
    };
  }, []);
  useEffect(() => {
    if (!tall) landscape.lock();
  }, [tall]);

  useEffect(() => {
    const el = frame.current;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.source !== el?.contentWindow || (e.data as { type?: unknown } | null)?.type !== 'brainrot:exit') return;
      if ((e.data as { by?: unknown }).by !== 'player') toast('Шоу закончилось — спасибо, что был на острове!', 'success');
      leaveIsland();
    };
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
      // Phones keep a dead page's WebGL for a while: let the picture's memory go at once.
      try {
        el?.contentDocument?.querySelectorAll('canvas').forEach((c) => (c.getContext('webgl2') as WebGL2RenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext());
      } catch {
        // Already gone.
      }
    };
  }, []);

  // The frame's own safe-area variables: the page inside can't see Telegram's, and a turned picture has other edges.
  useEffect(() => {
    const apply = () => {
      const root = frame.current?.contentDocument?.documentElement;
      if (!root) return;
      const [t, r, b, l] = insets();
      const [top, right, bottom, left] = rotate ? [r, b, l, t] : [t, r, b, l];
      for (const [k, v] of Object.entries({ top, right, bottom, left })) root.style.setProperty(`--safe-${k}`, `${v}px`);
    };
    apply();
    const el = frame.current;
    el?.addEventListener('load', apply);
    window.addEventListener('resize', apply);
    const later = setTimeout(apply, 800);
    return () => {
      el?.removeEventListener('load', apply);
      window.removeEventListener('resize', apply);
      clearTimeout(later);
    };
  }, [rotate, tall]);

  // The browser's «back» (or a link) to the island closes the game like the button does.
  const entered = useRef(false);
  useEffect(() => {
    if (!game) entered.current = false;
    else if (route.name !== 'arena') entered.current = true;
    else if (entered.current) closeGame();
  }, [game, route.name]);

  useEffect(() => {
    document.documentElement.dataset.island = game ?? 'on';
    if (!game) frame.current?.contentWindow?.focus();
    return () => {
      delete document.documentElement.dataset.island;
    };
  }, [game]);

  useEffect(() => {
    if (!game) return bindBackButton(true, leaveIsland);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) closeGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [game]);

  const own = user.walletMode === 'demo' ? user.demoBalance : Math.max(0, user.balance - user.demoBalance);
  const size: CSSProperties = rotate ? { width: '100dvh', height: '100dvw', transform: 'translateX(100dvw) rotate(90deg)' } : { width: '100%', height: '100%' };
  return (
    <>
      <div className="island" aria-hidden={!!game}>
        <iframe ref={frame} title="Остров Admin Abuse" src="/arena/index.html" allow="microphone; autoplay; fullscreen" style={size} />
      </div>
      {game && (
        <div className="island-bar">
          <button type="button" className="btn btn--sm" data-tone="sun" onClick={closeGame}>
            <span className="island-bar__back"><Icon name="arrowRight" size={17} /></span> На остров
          </button>
          <b>{ARENA_MODES[game].title}</b>
          <span className="g-price" data-private="balance">
            <Coin size={19} /> {formatCompactCoins(own)}
          </span>
        </div>
      )}
      {!game && tall && !turned && (
        <div className="island-turn" role="dialog" aria-labelledby="island-turn-title">
          <div className="island-turn__phone" aria-hidden="true">
            <Krash pose="peek" mood="idle" />
          </div>
          <h2 id="island-turn-title">{touch() ? 'Поверни телефон боком' : 'Разверни окно пошире'}</h2>
          <p>{touch() ? 'Остров играется горизонтально. Если экран не поворачивается — поверну картинку сам.' : 'Остров играется в широком окне.'}</p>
          <button type="button" className="btn btn--primary" onClick={() => setTurned(true)}>
            {touch() ? 'Повернуть картинку' : 'Играть так'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={leaveIsland}>
            Вернуться на сайт
          </button>
        </div>
      )}
    </>
  );
}
