/**
 * «Ритуал» (2026-11-09, rules in shared/ritual.ts): a hidden circle (no menu item — the owner hands out hints). The
 * players needed lay the SAME secret brainrot within the window; when the circle closes their brainrots burn and they
 * go into the trial (#/trial/<id>) — a payout of their own brainrot ×0.4…×1.5, rolled fair and credited at once.
 * Wrong brainrots open the hints for everybody.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { api, errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe } from '../api/queries';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Dock } from '../components/goo/Dock';
import { GameHead } from '../components/goo/G2Bits';
import { Krash } from '../components/goo/Krash';
import { InventoryPicker } from '../components/InventoryPicker';
import { Sheet } from '../components/Sheet';
import { RITUAL_MAX_MULT, type RitualView } from '../../shared/ritual';
import { cx, formatCoins, formatCountdown, plural } from '../lib/format';
import { navigate } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { Countdown, useReached } from '../lib/useNow';
import { toast } from '../store/toast';
import '../styles/ritual.css';
import '../styles/goo/ritual.css';

type OfferResult = { accepted: false; fails: number } | { accepted: true; done: boolean; slots?: number; luckUntil?: number | null; trialId: number | null };

/** The four big ones stand in the trial world as statues — scenery, never a drop (said so wherever they show). */
export const GUARDIANS = ['strawberry-elephant', 'skibidi-toilet', 'john-pork', 'headless-horseman'];

const initials = (name: string) => name.trim().slice(0, 1).toUpperCase() || '?';

export function Ritual() {
  const me = useMe();
  const catalog = useCatalog();
  const qc = useQueryClient();
  // The circle changes when other players lay brainrots: a light poll while the page is open (the catalog is heavy).
  const live = useQuery({ queryKey: ['ritual'], queryFn: () => api<RitualView>('/api/ritual'), refetchInterval: 4000, initialData: catalog.ritual });
  const r = live.data ?? catalog.ritual;
  const [picker, setPicker] = useState(false);
  const [drops, setDrops] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const expired = useReached(r?.expiresAt ?? null);
  const awake = useReached(r?.sleepUntil ?? null);

  // Someone else closed the circle with me in it: off to my trial (after the ritual's animation).
  useEffect(() => {
    if (!r?.myTrial) return;
    const t = setTimeout(() => navigate('trial', String(r.myTrial)), 5200);
    return () => clearTimeout(t);
  }, [r?.myTrial]);

  const cfg = r?.config;
  const possible = useMemo(() => {
    if (!cfg) return [];
    const top = cfg.maxPrice * RITUAL_MAX_MULT;
    return catalog.targets.filter((b) => !b.base && b.price <= top && !GUARDIANS.includes(b.id)).sort((a, b) => b.price - a.price).slice(0, 40);
  }, [catalog, cfg]);

  if (!r || !cfg) return null;
  const slots = expired ? [] : r.slots;
  const sleeping = !!r.sleepUntil && !awake;
  const mine = slots.some((s) => s.name && me.user.name && s.name === me.user.name);

  async function offer(itemId: number) {
    setBusy(true);
    try {
      const res = await act<OfferResult>('/api/ritual/offer', { itemId });
      setMe(res.me);
      void qc.invalidateQueries({ queryKey: ['ritual'] });
      if (!res.result.accepted) {
        sfx.lose();
        haptic('error');
        setShake((n) => n + 1);
        toast('Круг отверг этого брейнрота — это не тот. Подсказки открываются с каждой ошибкой', 'error');
      } else if (res.result.done) {
        haptic('success');
        const id = res.result.trialId;
        if (id) setTimeout(() => navigate('trial', String(id)), 5200);
      } else {
        sfx.charge(0.8);
        haptic('success');
        toast(`Брейнрот принят! В круге ${res.result.slots} из ${cfg!.slots} — зови друзей`, 'success');
      }
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const status = sleeping ? (
    <>
      Круг спит
      <b>
        <Countdown to={r.sleepUntil!} format={formatCountdown} />
      </b>
    </>
  ) : slots.length ? (
    <>
      В круге {slots.length}/{cfg.slots}
      <b>
        <Countdown to={r.expiresAt!} format={formatCountdown} />
      </b>
    </>
  ) : (
    <>
      Круг пуст
      <b>нужно {cfg.slots}</b>
    </>
  );

  // Seats around the circle: the first at the top, the rest evenly.
  const seatPos = (i: number) => {
    const a = (-90 + (360 / cfg.slots) * i) * (Math.PI / 180);
    return { left: `${50 + 38 * Math.cos(a)}%`, top: `${50 + 38 * Math.sin(a)}%` };
  };

  return (
    <section className="g2-game rit" aria-labelledby="rit-title">
      <GameHead
        id="rit-title"
        title="Ритуал"
        how="Как провести ритуал"
        steps={[
          { icon: 'search', title: 'Разгадай секрет', text: 'Подсказки ведут к одному брейнроту. Подходит любая его мутация.' },
          { icon: 'mask', title: 'Положи его в круг', text: 'Не тот — круг отвергнет, а всем откроется больше подсказок. Пока круг не закрыт, брейнрот у тебя.' },
          { icon: 'friends', title: 'Соберите круг', text: `Нужно ${cfg.slots} ${plural(cfg.slots, 'разный игрок', 'разных игрока', 'разных игроков')} за ${cfg.windowMin} мин. Зови друзей с таким же брейнротом.` },
          { icon: 'chest', title: 'Испытание', text: `Круг закрылся — брейнроты сгорают, а вы бежите к сундукам. Каждый лутает по цене своего брейнрота, до x${RITUAL_MAX_MULT}.` },
        ]}
        note={cfg.luckMin > 0 ? <>После ритуала у всех игроков x2 удача в кейсах на {cfg.luckMin} мин.</> : undefined}
      />
      <div className="rit-main">
      <p className="rit-lead">
        Один <b>секретный брейнрот</b>, {cfg.slots} {plural(cfg.slots, 'игрок', 'игрока', 'игроков')}, один круг. Закроете его вместе — откроется <b>Испытание</b> с лутом.
      </p>

      <section className={cx('rcircle', sleeping && 'is-sleeping', slots.length > 0 && 'is-live')} key={shake} data-shake={shake > 0 || undefined}>
        <svg className="rcircle__runes" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" />
          <circle cx="100" cy="100" r="78" />
          <polygon points="100,22 167.5,139 32.5,139" />
          <polygon points="100,178 32.5,61 167.5,61" />
          <circle cx="100" cy="100" r="30" />
        </svg>
        {Array.from({ length: cfg.slots }, (_, i) => {
          const s = slots[i];
          const b = s ? catalog.byId.get(s.brainrotId) : null;
          return (
            <div key={i} className={cx('rseat', s && 'is-filled')} style={seatPos(i)}>
              {s ? (
                <>
                  {b && <img className="rseat__art" src={b.image} alt="" />}
                  <span className="rseat__who">
                    {s.photo ? <img src={s.photo} alt="" /> : <i>{initials(s.name)}</i>}
                    {s.name}
                  </span>
                </>
              ) : (
                <span className="rseat__empty">?</span>
              )}
            </div>
          );
        })}
        <div className="rcircle__core">
          <Krash pose="face" mood={sleeping ? 'sleep' : slots.length ? 'wow' : 'sly'} />
          {status}
        </div>
      </section>
      </div>

      <div className="g2-side">

      <section className="rcard">
        <h2>
          <Glyph name="search" size={26} /> Подсказки к секрету
        </h2>
        <ul className="rhints">
          {r.hints.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <p className="rcard__muted">
          Неудачных попыток: {r.fails}. {r.nextHintAt !== null ? `Следующая подсказка — после ${r.nextHintAt}.` : 'Открыты все подсказки.'} Кто угадал — его брейнрот виден
          в круге, повторяйте за ним.
        </p>
      </section>

      {r.last && (
        <section className="rcard rlast">
          <h2>
            <Glyph name="trophy" size={26} /> Последний ритуал
          </h2>
          <div className="rlast__row">
            {catalog.byId.get(r.last.brainrotId) && <img src={catalog.byId.get(r.last.brainrotId)!.image} alt="" />}
            <div>
              <b>{catalog.byId.get(r.last.brainrotId)?.name ?? 'Секретный брейнрот'}</b>
              <span>{r.last.names.join(', ')}</span>
            </div>
          </div>
          <p className="rcard__muted">После каждого ритуала секрет меняется.</p>
        </section>
      )}

      <button type="button" className="btn btn--block" onClick={() => setDrops(true)}>
        <Glyph name="chest" size={26} /> Что может выпасть
      </button>
      </div>

      <Dock>
        <button type="button" className="btn btn--primary btn--lg" disabled={busy || sleeping || mine || !r.enabled || !!me.user.frozen} onClick={() => setPicker(true)}>
          {sleeping ? 'Круг набирается сил' : mine ? 'Ты в круге — ждём остальных' : !r.enabled ? 'Круг закрыт' : me.user.frozen ? 'Аккаунт заморожен' : 'Положить в круг'}
        </button>
      </Dock>

      <InventoryPicker open={picker} onClose={() => setPicker(false)} onPick={(item) => void offer(item.id)} />

      <Sheet open={drops} onClose={() => setDrops(false)} title="Что может выпасть">
        <div className="rdrops">
          <p className="rcard__muted">В Испытании ты лутаешь по цене своего брейнрота — брейнротом из каталога и сдачей монетами.</p>
          <h3>Брейнроты, которые могут выпасть</h3>
          <div className="rdrops__grid">
            {possible.map((b) => (
              <div key={b.id} className="rdrops__item">
                <img src={b.image} alt="" loading="lazy" />
                <span>{b.name}</span>
                <b>
                  <Coin size={11} /> {formatCoins(b.price)}
                </b>
              </div>
            ))}
          </div>
        </div>
      </Sheet>
    </section>
  );
}
