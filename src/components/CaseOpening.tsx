import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CaseArt } from './CaseArt';
import { Coin } from './Coin';
import { Icon } from './Icon';
import { pickWeighted } from '../../shared/cases';
import type { Brainrot, CaseDef } from '../../shared/types';
import { errorMessage } from '../api/client';
import { act, setMe, type Me } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { reelPool } from '../lib/reel';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';

export type OpenMode = 'slow' | 'fast' | 'skip';

const REEL_LENGTH = 64;
const WIN_INDEX = 54;
const CARD = 112;
const TIMING: Record<Exclude<OpenMode, 'skip'>, { intro: number; spin: number }> = {
  slow: { intro: 1100, spin: 6800 },
  fast: { intro: 450, spin: 2300 },
};

interface Props {
  kase: CaseDef;
  pool: { brainrot: Brainrot; weight: number }[];
  won: Brainrot;
  itemId: number;
  me: Me;
  mode: OpenMode;
  /** What the second button does: spin the same case again, top up first, or just finish (free case). */
  again: 'spin' | 'deposit' | 'none';
  /** 0 when the next spin is a gift opening. */
  againPrice: number;
  againBusy: boolean;
  onAgain: () => void;
  onDeposit: () => void;
  onClose: () => void;
}

type Phase = 'intro' | 'spin' | 'reveal' | 'result';

export function CaseOpening({ kase, pool, won, itemId, me, mode, again, againPrice, againBusy, onAgain, onDeposit, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>(mode === 'skip' ? 'result' : 'intro');
  const [selling, setSelling] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState(0);
  const timing = mode === 'skip' ? TIMING.fast : TIMING[mode];

  const reelItems = useMemo(() => {
    const filler = reelPool(pool);
    return Array.from({ length: REEL_LENGTH }, (_, i) => (i === WIN_INDEX ? won : pickWeighted(filler, Math.random).brainrot));
  }, [won, pool]);
  const landingJitter = useMemo(() => (Math.random() - 0.5) * (CARD - 34), []);

  useEffect(() => {
    if (phase === 'intro') {
      sfx.whoosh();
      const t = setTimeout(() => setPhase('spin'), timing.intro);
      return () => clearTimeout(t);
    }
    if (phase === 'reveal') {
      sfx.land();
      haptic('tap');
      const t = setTimeout(() => setPhase('result'), 700);
      return () => clearTimeout(t);
    }
    if (phase === 'result') {
      setMe(me);
      const tier = tierOf(won.price);
      if (tier === 'secret' || tier === 'legendary' || won.price >= kase.price * 2) sfx.bigWin();
      else sfx.win();
      haptic('success');
    }
  }, [phase, timing.intro, me, won.price, kase.price]);

  // Also runs on 'reveal' so skipping during the intro still lands the winner under the marker.
  useLayoutEffect(() => {
    if ((phase !== 'spin' && phase !== 'reveal') || target || !viewport.current) return;
    const width = viewport.current.clientWidth;
    setTarget(-(WIN_INDEX * CARD + CARD / 2 - width / 2 + landingJitter));
  }, [phase, landingJitter, target]);

  useEffect(() => {
    if (phase !== 'spin' || !target) return;
    let frame = 0;
    let lastIndex = -1;
    const width = viewport.current?.clientWidth ?? 0;
    const loop = () => {
      const el = reel.current;
      if (el) {
        const tx = new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
        const index = Math.floor((-tx + width / 2) / CARD);
        if (index !== lastIndex) {
          if (lastIndex !== -1) sfx.tick();
          lastIndex = index;
        }
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const done = setTimeout(() => setPhase('reveal'), timing.spin + 80);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(done);
    };
  }, [phase, target, timing.spin]);

  function skip() {
    if (phase === 'intro' || phase === 'spin') setPhase('reveal');
  }

  async function sellNow() {
    setSelling(true);
    try {
      const r = await act<{ coins: number }>('/api/inventory/sell', { itemIds: [itemId] });
      setMe(r.me);
      sfx.coin();
      toast(`+${formatCoins(r.result.coins)} B за ${won.name}`, 'success');
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
      setSelling(false);
    }
  }

  const spinning = phase === 'spin';
  const landed = phase === 'reveal' || phase === 'result';
  const reelStyle: CSSProperties = {
    transform: `translateX(${landed ? target || 0 : spinning ? target : 0}px)`,
    transition: spinning && target ? `transform ${timing.spin}ms cubic-bezier(0.08, 0.7, 0.12, 1)` : 'none',
  };

  return (
    <div className={cx('opening', `opening--${phase}`)} role="dialog" aria-modal="true" aria-label={`Открытие кейса ${kase.name}`}>
      {phase === 'intro' && (
        <div className="opening__intro">
          <CaseArt kase={kase} />
        </div>
      )}

      {(phase === 'spin' || phase === 'reveal') && (
        <div className="opening__stage">
          <div className="reel" ref={viewport}>
            <span className="reel__marker" aria-hidden="true" />
            <div className="reel__track" ref={reel} style={reelStyle}>
              {reelItems.map((b, i) => {
                const reveal = landed && i === WIN_INDEX;
                // Mystery cases show only glowing «?» until the winning card flips over on landing.
                if (kase.mystery && !reveal) {
                  return (
                    <div key={i} className="reel__card reel__card--mystery" aria-hidden="true">
                      <span className="reel__q">?</span>
                    </div>
                  );
                }
                return (
                  <div key={i} className={cx('reel__card', `tier-${tierOf(b.price)}`, reveal && 'is-won', reveal && kase.mystery && 'is-flipped')}>
                    <img src={b.image} alt="" />
                    <span>{b.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
          {phase === 'spin' && (
            <button type="button" className="btn btn--ghost btn--sm opening__skip" onClick={skip}>
              Пропустить
            </button>
          )}
        </div>
      )}

      {phase === 'result' && (
        <div className={cx('win-card', `tier-${tierOf(won.price)}`)}>
          <button type="button" className="icon-btn icon-btn--ghost win-card__close" aria-label="Закрыть — предмет останется в инвентаре" onClick={onClose} disabled={againBusy}>
            <Icon name="close" />
          </button>
          <p className="win-card__title">Вы выиграли!</p>
          <img className="win-card__art" src={won.image} alt="" />
          <p className="win-card__name">{won.name}</p>
          <p className="win-card__price">
            <Coin size={18} /> {formatCoins(won.price)}
          </p>
          <div className="win-card__actions">
            <button type="button" className="btn btn--primary" onClick={sellNow} disabled={selling || againBusy} autoFocus>
              Продать <Coin size={16} /> {formatCoins(won.price)}
            </button>
            {again === 'spin' && (
              <button type="button" className="btn btn--ghost win-card__again" onClick={onAgain} disabled={selling || againBusy} aria-busy={againBusy}>
                {againBusy ? 'Открываем…' : 'Крутить ещё'}
                {!againBusy && (
                  <span className="win-card__again-price">
                    {againPrice > 0 ? (
                      <>
                        {formatCoins(againPrice)} <Coin size={13} />
                      </>
                    ) : (
                      'подарок'
                    )}
                  </span>
                )}
              </button>
            )}
            {again === 'deposit' && (
              <button type="button" className="btn btn--ghost" onClick={onDeposit} disabled={selling}>
                Пополнить
              </button>
            )}
            {again === 'none' && (
              <button type="button" className="btn btn--ghost" onClick={onClose} disabled={selling}>
                Готово
              </button>
            )}
          </div>
          <p className="win-card__hint">Предмет уже в инвентаре</p>
        </div>
      )}
    </div>
  );
}
