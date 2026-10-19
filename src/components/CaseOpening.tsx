import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { CaseArt } from './CaseArt';
import { Coin } from './Coin';
import { Burst, Confetti, CountUp, Twinkles } from './Fx';
import { Icon } from './Icon';
import type { Brainrot, CaseDef } from '../../shared/types';
import { errorMessage } from '../api/client';
import { act, setMe, type Me } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { buildReel } from '../lib/reel';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { TIER_LABEL, tierOf } from '../lib/tier';
import { useReelSpin } from '../lib/useReelSpin';
import { toast } from '../store/toast';

export type OpenMode = 'slow' | 'fast' | 'skip';

const REEL_LENGTH = 64;
const WIN_INDEX = 54;
/** Card width (104) plus the gap (8). */
const STEP = 112;
const TIMING: Record<Exclude<OpenMode, 'skip'>, { intro: number; spin: number; reveal: number }> = {
  slow: { intro: 1700, spin: 7000, reveal: 1100 },
  fast: { intro: 650, spin: 2400, reveal: 650 },
};

interface Props {
  kase: CaseDef;
  pool: { brainrot: Brainrot; weight: number }[];
  won: Brainrot;
  /** null for a coin prize: it is already on the balance, there is nothing to sell. */
  itemId: number | null;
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

/**
 * The opening show: the chest charges up and bursts open in a flash; the reel flies, slows down with the light
 * shifting to the colour of the card under the marker, overshoots a little and settles; the drop explodes in its
 * rarity colour (confetti for the big ones) and the win card counts its price up.
 */
export function CaseOpening({ kase, pool, won, itemId, me, mode, again, againPrice, againBusy, onAgain, onDeposit, onClose }: Props) {
  const [phase, setPhase] = useState<Phase>(mode === 'skip' ? 'result' : 'intro');
  const [instant, setInstant] = useState(false);
  const [selling, setSelling] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const timing = mode === 'skip' ? TIMING.fast : TIMING[mode];
  const tier = tierOf(won.price);
  const big = tier === 'secret' || tier === 'legendary' || won.price >= kase.price * 3;

  const reelItems = useMemo(() => buildReel(pool, REEL_LENGTH, WIN_INDEX, won), [won, pool]);

  useReelSpin({
    viewport,
    track,
    stage,
    marker,
    winIndex: WIN_INDEX,
    step: STEP,
    durationMs: timing.spin,
    running: phase === 'spin',
    instant,
    onLanded: () => setPhase('reveal'),
  });

  useEffect(() => {
    if (phase === 'intro') {
      sfx.charge((timing.intro * 0.82) / 1000);
      const pop = setTimeout(() => {
        sfx.burstOpen();
        haptic('tap');
      }, timing.intro * 0.8);
      const next = setTimeout(() => setPhase('spin'), timing.intro);
      return () => {
        clearTimeout(pop);
        clearTimeout(next);
      };
    }
    if (phase === 'reveal') {
      sfx.reveal(tier);
      haptic(big ? 'success' : 'tap');
      const sparkle = big ? setTimeout(() => sfx.sparkle(), 380) : undefined;
      const t = setTimeout(() => setPhase('result'), timing.reveal);
      return () => {
        clearTimeout(t);
        if (sparkle) clearTimeout(sparkle);
      };
    }
    if (phase === 'result') {
      setMe(me);
      if (big) sfx.bigWin();
      else sfx.win();
      haptic('success');
    }
  }, [phase, timing.intro, timing.reveal, me, tier, big]);

  function skip() {
    if (phase === 'intro') {
      setInstant(true);
      setPhase('spin');
    } else if (phase === 'spin') setInstant(true);
  }

  async function sellNow() {
    if (itemId == null) return onClose();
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

  const landed = phase === 'reveal' || phase === 'result';
  const timingVars = { '--intro-ms': `${timing.intro}ms`, '--reveal-ms': `${timing.reveal}ms` } as CSSProperties;

  return (
    <div className={cx('opening', `opening--${phase}`, `tier-${tier}`, big && 'is-big')} style={timingVars} role="dialog" aria-modal="true" aria-label={`Открытие кейса ${kase.name}`}>
      {phase === 'intro' && (
        <div className="opening__intro" onClick={skip}>
          <span className="oi-rays" aria-hidden="true" />
          <span className="oi-pedestal" aria-hidden="true" />
          <span className="oi-case">
            <CaseArt kase={kase} />
          </span>
          <span className="oi-ring" aria-hidden="true" />
          <span className="oi-flash" aria-hidden="true" />
          <span className="oi-burst">
            <Burst count={30} spread={1.4} />
          </span>
          <p className="oi-name">{kase.name}</p>
        </div>
      )}

      {(phase === 'spin' || phase === 'reveal') && (
        <div className={cx('opening__stage', phase === 'reveal' && 'is-revealed')} ref={stage}>
          <p className="opening__title">{phase === 'reveal' ? TIER_LABEL[tier] : kase.name}</p>
          <div className="reel reel--case">
            <span className="reel__glow" aria-hidden="true" />
            <span className="reel__marker" ref={marker} aria-hidden="true" />
            {/* A fixed window with faded edges; the track moves inside it. */}
            <div className="reel__window" ref={viewport}>
              <div className="reel__track" ref={track}>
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
                    <div key={i} data-tier={tierOf(b.price)} className={cx('reel__card', `tier-${tierOf(b.price)}`, reveal && 'is-won', reveal && kase.mystery && 'is-flipped')}>
                      <img src={b.image} alt="" />
                      <span>{b.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {phase === 'reveal' && (
              <span className="reel__burst">
                <span className="reel__beams" aria-hidden="true" />
                <Burst count={big ? 36 : 22} spread={big ? 1.5 : 1} />
              </span>
            )}
          </div>
          {phase === 'spin' && (
            <button type="button" className="btn btn--ghost btn--sm opening__skip" onClick={skip}>
              Пропустить
            </button>
          )}
          {phase === 'reveal' && <span className="opening__flash" aria-hidden="true" />}
        </div>
      )}

      {phase === 'result' && (
        <>
          {big && <Confetti />}
          <div className={cx('win-card', `tier-${tier}`)}>
            <span className="win-card__rays" aria-hidden="true" />
            <Twinkles count={big ? 14 : 7} />
            <button type="button" className="icon-btn icon-btn--ghost win-card__close" aria-label={itemId == null ? 'Закрыть — монеты уже на балансе' : 'Закрыть — предмет останется в инвентаре'} onClick={onClose} disabled={againBusy}>
              <Icon name="close" />
            </button>
            <p className="win-card__title">Вы выиграли!</p>
            <span className="win-card__tier">{TIER_LABEL[tier]}</span>
            <span className="win-card__stage">
              <img className="win-card__art" src={won.image} alt="" />
            </span>
            <p className="win-card__name">{won.name}</p>
            <p className="win-card__price">
              <Coin size={18} /> <CountUp to={won.price} format={formatCoins} />
            </p>
            <div className="win-card__actions">
              {itemId == null ? (
                <button type="button" className="btn btn--primary" onClick={onClose} disabled={againBusy} autoFocus>
                  Забрать <Coin size={16} /> {formatCoins(won.price)}
                </button>
              ) : (
                <button type="button" className="btn btn--primary" onClick={sellNow} disabled={selling || againBusy} autoFocus>
                  Продать <Coin size={16} /> {formatCoins(won.price)}
                </button>
              )}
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
            <p className="win-card__hint">{itemId == null ? `+${formatCoins(won.price)} B уже на балансе` : 'Предмет уже в инвентаре'}</p>
          </div>
        </>
      )}
    </div>
  );
}
