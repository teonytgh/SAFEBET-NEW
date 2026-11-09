/**
 * «Ритуал» (2026-11-09, rules in shared/ritual.ts): a circle with three seats. Three different players lay the SAME
 * secret brainrot (any mutation of it) within 3 minutes — then x2 luck in cases runs for everybody for 15 minutes and
 * every open app plays the ritual. Wrong brainrots open the hints for everybody. Nothing is taken: the brainrots stay in
 * the inventory.
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, errorMessage } from '../api/client';
import { act, setMe, useCatalog, useMe } from '../api/queries';
import { Icon } from '../components/Icon';
import { InventoryPicker } from '../components/InventoryPicker';
import { RITUAL_LUCK_MINUTES, RITUAL_SLOTS, type RitualView } from '../../shared/ritual';
import { cx, formatCountdown } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { Countdown, useReached } from '../lib/useNow';
import { toast } from '../store/toast';
import '../styles/ritual.css';

type OfferResult = { accepted: false; fails: number } | { accepted: true; done: boolean; slots?: number; luckUntil?: number };

const initials = (name: string) => name.trim().slice(0, 1).toUpperCase() || '?';

export function Ritual() {
  const me = useMe();
  const catalog = useCatalog();
  const qc = useQueryClient();
  // The circle changes when other players lay brainrots: a light poll while the page is open (the catalog is heavy).
  const live = useQuery({ queryKey: ['ritual'], queryFn: () => api<RitualView>('/api/ritual'), refetchInterval: 4000, initialData: catalog.ritual });
  const r = live.data ?? catalog.ritual;
  const [picker, setPicker] = useState(false);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);
  const expired = useReached(r?.expiresAt ?? null);
  const awake = useReached(r?.sleepUntil ?? null);
  if (!r) return null;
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
      } else {
        sfx.charge(0.8);
        haptic('success');
        toast(`Брейнрот принят! В круге ${res.result.slots} из ${RITUAL_SLOTS} — зови друзей`, 'success');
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
      Круг спит после ритуала
      <b>
        <Countdown to={r.sleepUntil!} format={formatCountdown} />
      </b>
    </>
  ) : slots.length ? (
    <>
      В круге {slots.length} из {RITUAL_SLOTS}
      <b>
        <Countdown to={r.expiresAt!} format={formatCountdown} />
      </b>
    </>
  ) : (
    <>
      Круг пуст
      <b>{RITUAL_SLOTS} игрока</b>
    </>
  );

  return (
    <div className="page ritual">
      <header className="ritual__head">
        <h1>Ритуал</h1>
        <p>
          Мультиплеер. Три игрока кладут в круг одного и того же <b>секретного брейнрота</b> — и для всех на {RITUAL_LUCK_MINUTES} минут запускается{' '}
          <b>x2 удача в кейсах</b>. Брейнроты остаются у вас.
        </p>
      </header>

      <section className={cx('rcircle', sleeping && 'is-sleeping', slots.length > 0 && 'is-live')} key={shake} data-shake={shake > 0 || undefined}>
        <svg className="rcircle__runes" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" />
          <circle cx="100" cy="100" r="78" />
          <polygon points="100,22 167.5,139 32.5,139" />
          <polygon points="100,178 32.5,61 167.5,61" />
          <circle cx="100" cy="100" r="30" />
        </svg>
        {Array.from({ length: RITUAL_SLOTS }, (_, i) => {
          const s = slots[i];
          const b = s ? catalog.byId.get(s.brainrotId) : null;
          return (
            <div key={i} className={cx('rseat', `rseat--${i}`, s && 'is-filled')}>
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
        <div className="rcircle__core">{status}</div>
      </section>

      <button type="button" className="btn btn--primary btn--block ritual__go" disabled={busy || sleeping || mine || !r.enabled || !!me.user.frozen} onClick={() => setPicker(true)}>
        {sleeping ? 'Круг набирается сил' : mine ? 'Ты в круге — ждём остальных' : !r.enabled ? 'Круг закрыт' : 'Положить брейнрота в круг'}
      </button>

      <section className="rcard">
        <h2>
          <Icon name="sparkle" size={16} /> Подсказки к секрету
        </h2>
        <ul className="rhints">
          {r.hints.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
        <p className="rcard__muted">
          Неудачных попыток: {r.fails}.{' '}
          {r.nextHintAt !== null ? `Следующая подсказка — после ${r.nextHintAt}.` : 'Открыты все подсказки.'} Когда кто-то угадал — его брейнрот виден в круге, повторяйте за ним.
        </p>
      </section>

      {r.last && (
        <section className="rcard rlast">
          <h2>
            <Icon name="trophy" size={16} /> Последний ритуал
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

      <section className="rcard">
        <h2>
          <Icon name="help" size={16} /> Как провести ритуал
        </h2>
        <ol className="rsteps">
          <li>Читай подсказки — они про секретного брейнрота (подходит любая его мутация).</li>
          <li>Нажми «Положить брейнрота в круг» и выбери его из инвентаря. Не тот — круг отвергнет, а всем откроется больше подсказок.</li>
          <li>Нужны 3 разных игрока за 3 минуты: зови друзей с таким же брейнротом.</li>
          <li>Третий закрывает круг — у всех в приложении ритуал и x2 удача в кейсах на {RITUAL_LUCK_MINUTES} минут.</li>
        </ol>
      </section>

      <InventoryPicker open={picker} onClose={() => setPicker(false)} onPick={(item) => void offer(item.id)} />
    </div>
  );
}
