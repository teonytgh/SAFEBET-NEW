import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { takeTacosAutoplay } from '../components/Events';
import { api, errorMessage } from '../api/client';
import { act, setMe, useMe } from '../api/queries';
import type { CaughtTaco, TacosState } from '../../server/tacos';
import { timeLeft } from '../lib/halloween';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';

const MUSIC_SRC = '/events/raining-tacos.mp3';
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A detailed little taco: folded shell, meat, cheese, lettuce, tomato — or a golden coin-taco. */
function Taco({ gold = false }: { gold?: boolean }) {
  return (
    <svg viewBox="0 0 64 56" className={cx('taco', gold && 'taco--gold')} aria-hidden="true">
      {/* shell */}
      <path d="M4 50c0-20 12-34 28-34s28 14 28 34z" fill={gold ? 'var(--taco-gold)' : 'var(--taco-shell)'} />
      <path d="M4 50c0-20 12-34 28-34s28 14 28 34z" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="1.5" />
      {/* fillings spilling over the rim */}
      <path d="M9 34c6-3 10 2 15-1s9-5 15-3 9 6 16 3c-3-8-12-17-23-17S13 26 9 34z" fill="var(--taco-lettuce)" />
      <circle cx="22" cy="31" r="4" fill="var(--taco-tomato)" />
      <circle cx="42" cy="30" r="4" fill="var(--taco-tomato)" />
      <path d="M14 40c8 4 12 4 18 4s10 0 18-4c-2 6-9 9-18 9s-16-3-18-9z" fill="var(--taco-meat)" />
      {/* cheese bits */}
      <path d="M26 24l4 5-5 1zM38 26l5 3-5 2z" fill="var(--taco-cheese)" />
      {gold && <circle cx="32" cy="40" r="7" fill="var(--taco-coin)" stroke="rgba(0,0,0,.2)" strokeWidth="1.5" />}
      {gold && (
        <text x="32" y="44" textAnchor="middle" fontSize="9" fontWeight="800" fill="rgba(80,50,0,.9)">
          B
        </text>
      )}
    </svg>
  );
}

/** Random-but-stable fall tracks for the cosmetic rain (recomputed only when the count changes). */
function useRain(count: number) {
  return useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        style: {
          '--x': `${Math.round((i / count) * 100 + (Math.random() * 10 - 5))}%`,
          '--delay': `${(Math.random() * 6).toFixed(2)}s`,
          '--dur': `${(4.5 + Math.random() * 4).toFixed(2)}s`,
          '--scale': (0.55 + Math.random() * 0.7).toFixed(2),
          '--spin': `${Math.random() < 0.5 ? '' : '-'}${(120 + Math.random() * 240).toFixed(0)}deg`,
          '--sway': `${(10 + Math.random() * 26).toFixed(0)}px`,
        } as CSSProperties,
      })),
    [count],
  );
}

export function TacosEvent() {
  const me = useMe();
  const now = useNow(1000);
  const state = useQuery({ queryKey: ['tacos'], queryFn: () => api<TacosState>('/api/tacos'), refetchInterval: 60_000 });
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [catching, setCatching] = useState(false);
  const [progress, setProgress] = useState<{ caughtToday: number; nextAt: number } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const audioCtx = useRef<AudioContext | null>(null);
  const raf = useRef(0);

  const calm = reducedMotion();
  const rain = useRain(calm ? 0 : 16);

  const endsAt = state.data?.endsAt ?? me.tacos?.endsAt ?? null;
  const left = endsAt ? endsAt - now : 0;
  const live = left > 0;
  const cap = state.data?.capPerDay ?? 0;
  const coinAmount = state.data?.coinAmount ?? 5;
  const coinChance = state.data?.coinChance ?? 0.05;
  const caughtToday = progress?.caughtToday ?? state.data?.caughtToday ?? 0;
  const nextAt = progress?.nextAt ?? state.data?.nextAt ?? 0;
  const capped = caughtToday >= cap && cap > 0;
  const cooling = now < nextAt;
  const canCatch = live && started && !capped && !cooling && !catching;

  // Drive the scene's --bass from the music's low end so the whole thing pumps on the beat.
  function listen(audio: HTMLAudioElement) {
    if (calm) return;
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      audioCtx.current = ctx;
      const src = ctx.createMediaElementSource(audio);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      const bins = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(bins);
        // Average the lowest few bins (the bass) and smooth it.
        let sum = 0;
        for (let i = 0; i < 6; i++) sum += bins[i]!;
        const bass = Math.min(1, sum / 6 / 210);
        sceneRef.current?.style.setProperty('--bass', bass.toFixed(3));
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    } catch {
      // No Web Audio here — the music still plays, just without the bass pump.
    }
  }

  async function start() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.volume = 0.7;
      await audio.play();
      setStarted(true);
      listen(audio);
    } catch {
      toast('Нажми ещё раз, чтобы включить музыку', 'error');
    }
  }

  function toggleMute() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setMuted(audio.muted);
    sfx.tap();
  }

  // Came here from the «Щелчок» card: that tap already allows the music.
  useEffect(() => {
    if (takeTacosAutoplay()) void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      audioRef.current?.pause();
      void audioCtx.current?.close().catch(() => {});
    },
    [],
  );

  async function grab() {
    if (!canCatch) return;
    setCatching(true);
    haptic('tap');
    try {
      const r = await act<CaughtTaco>('/api/tacos/catch');
      setMe(r.me);
      setProgress({ caughtToday: r.result.caughtToday, nextAt: r.result.nextAt });
      if (r.result.coins > 0) {
        sfx.win();
        haptic('success');
        toast(`🌮 +${formatCoins(r.result.coins)} B!`, 'success');
      } else {
        sfx.tap();
        toast('Хрустящий тако! Монет нет — лови ещё 🌮', 'info');
      }
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void state.refetch();
    } finally {
      setCatching(false);
    }
  }

  return (
    <section className={cx('game tacos', started && 'is-live')} aria-labelledby="tacos-title">
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" />
      <div className="tacos-scene" ref={sceneRef} aria-hidden="true">
        <div className="tacos-disco" />
        <div className="tacos-rain">
          {rain.map((t) => (
            <span key={t.key} className="tacos-drop" style={t.style}>
              <Taco />
            </span>
          ))}
        </div>
      </div>

      <h1 id="tacos-title" className="page-title page-title--center tacos__title">
        Raining Tacos
      </h1>
      <p className="tacos__time" role="status">
        {live ? (
          <>
            вечеринка идёт · до конца <b>{timeLeft(left)}</b>
          </>
        ) : (
          'вечеринка сейчас не идёт'
        )}
      </p>

      {!live ? (
        <p className="hint">Загляни, когда ведущий включит Raining Tacos 🌮</p>
      ) : !started ? (
        <button type="button" className="btn btn--primary btn--lg btn--block tacos__start" onClick={start}>
          <Icon name="play" size={18} /> Врубить вечеринку
        </button>
      ) : (
        <div className="tacos__play">
          <button type="button" className={cx('taco-catch', canCatch && 'is-ready')} disabled={!canCatch} onClick={grab} aria-label="Поймать тако">
            <span className="taco-catch__taco">
              <Taco gold />
            </span>
            <span className="taco-catch__label">{capped ? 'На сегодня хватит' : cooling ? `Ещё тако через ${Math.ceil((nextAt - now) / 1000)} с` : catching ? 'Ловим…' : 'Поймать тако'}</span>
          </button>
          <p className="tacos__meta">
            Поймано сегодня: <b>{caughtToday}</b> / {cap} · шанс монет <b>{Math.round(coinChance * 100)}%</b> на{' '}
            <b>
              {coinAmount} <Coin size={12} />
            </b>
          </p>
          <button type="button" className="btn btn--ghost btn--sm tacos__mute" onClick={toggleMute}>
            <Icon name={muted ? 'volumeOff' : 'volume'} size={16} /> {muted ? 'Включить звук' : 'Выключить звук'}
          </button>
        </div>
      )}

      <ul className="tacos__rules">
        <li>🌮 Тако сыплются из облаков под музыку — лови золотые, в них монеты.</li>
        <li>
          💰 Шанс {Math.round(coinChance * 100)}% поймать {coinAmount} B. Остальные тако просто вкусные.
        </li>
        <li>⏳ Временный ивент: ведущий включает его на время.</li>
      </ul>
    </section>
  );
}
