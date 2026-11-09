/** Admin «Ивенты» (2026-11-09): the ritual's secret and switches, and the hourly «Админ-машина». */
import { useEffect, useState } from 'react';
import type * as RitualApi from '../../../server/ritual';
import type * as MachineApi from '../../../server/adminMachine';
import { EVENT_INFO, type EventId } from '../../../shared/events';
import { cx, formatCountdown } from '../../lib/format';
import { Countdown } from '../../lib/useNow';
import { Card, Field, adminApi, formatWhen, useAdminAction, useAdminQuery, type Data } from './ui';

type RitualData = Data<typeof RitualApi.adminRitual>;
type MachineData = Data<typeof MachineApi.adminMachine>;

export function RitualCard() {
  const data = useAdminQuery<RitualData>(['ritual'], '/ritual');
  const save = useAdminAction((body: object) => adminApi<RitualData>('/ritual', 'POST', body), { success: 'Ритуал обновлён' });
  const d = data.data;
  if (!d) return null;
  return (
    <Card title="Ритуал">
      <p className="acard__text">
        Три разных игрока кладут в круг одного и того же секретного брейнрота (любая его мутация подходит) за 3 минуты — у всех x2 удача в кейсах на 15 минут и
        анимация ритуала. Брейнроты не забираются. После ритуала круг спит 30 минут и секрет меняется сам. Игроки видят только подсказки.
      </p>
      {d.secret && (
        <div className="arow">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {d.secret.image && <img src={d.secret.image} alt="" width={48} height={48} style={{ objectFit: 'contain' }} />}
            <div>
              <p className="arow__title">Секрет сейчас: {d.secret.name}</p>
              <p className="acard__text">
                {d.secret.price} B · ошибок: {d.fails} · в круге: {d.slots.length}/3 · ритуалов всего: {d.done}
                {d.sleepUntil && d.sleepUntil > Date.now() && (
                  <>
                    {' '}
                    · спит ещё <Countdown to={d.sleepUntil} format={formatCountdown} />
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      )}
      {d.last && <p className="acard__text">Последний: {formatWhen(d.last.at)} — {d.last.names.join(', ')}</p>}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--sm" disabled={save.isPending} onClick={() => save.mutate({ reroll: true })}>
          Сменить секрет
        </button>
        <button type="button" className="btn btn--sm" disabled={save.isPending} onClick={() => save.mutate({ wake: true })}>
          Разбудить круг
        </button>
        <button type="button" className={cx('btn btn--sm', d.enabled ? 'btn--danger' : 'btn--primary')} disabled={save.isPending} onClick={() => save.mutate({ enabled: !d.enabled })}>
          {d.enabled ? 'Закрыть круг' : 'Открыть круг'}
        </button>
      </div>
    </Card>
  );
}

export function MachineCard() {
  const data = useAdminQuery<MachineData>(['admin-machine'], '/admin-machine');
  const save = useAdminAction((body: object) => adminApi<MachineData>('/admin-machine', 'POST', body), { success: 'Админ-машина сохранена', catalog: true });
  const d = data.data;
  const [minutes, setMinutes] = useState('20');
  const [pool, setPool] = useState<EventId[]>([]);
  useEffect(() => {
    if (d) {
      setMinutes(String(d.minutes));
      setPool(d.pool);
    }
  }, [d]);
  if (!d) return null;
  const toggle = (e: EventId) => setPool((p) => (p.includes(e) ? p.filter((x) => x !== e) : [...p, e]));
  return (
    <Card title="Админ-машина">
      <div className={cx('arow', d.enabled && 'is-on')}>
        <div>
          <p className="arow__title">{d.enabled ? 'Крутится каждый час' : 'Выключена'}</p>
          <p className="acard__text">
            В начале каждого часа выбирает случайный ивент из списка и включает его; у всех в приложении крутится лента. Удача — настоящая (шанс окупа ×2/×4,
            средний возврат прежний); FUSE и апгрейдер — только оформление.
            {d.last && ` Последний: ${EVENT_INFO[d.last.event].name}, ${formatWhen(d.last.at)}.`}
          </p>
        </div>
        <button type="button" className={cx('btn btn--sm', d.enabled ? 'btn--danger' : 'btn--primary')} disabled={save.isPending} onClick={() => save.mutate({ enabled: !d.enabled })}>
          {d.enabled ? 'Выключить' : 'Включить'}
        </button>
      </div>
      <Field label="Ивенты в машине">
        <div className="achips">
          {d.events.map((e) => (
            <button key={e} type="button" className={cx('chip', pool.includes(e) && 'is-on')} onClick={() => toggle(e)}>
              {EVENT_INFO[e].name}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Сколько минут длится выпавший ивент (1–55)">
        <span className="ainput ainput--short">
          <input inputMode="numeric" aria-label="Минуты" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, '').slice(0, 2))} />
        </span>
      </Field>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--primary btn--sm" disabled={save.isPending || !pool.length} onClick={() => save.mutate({ pool, minutes: Number(minutes) || 20 })}>
          Сохранить
        </button>
        <button type="button" className="btn btn--sm" disabled={save.isPending || !pool.length} onClick={() => save.mutate({ pool, minutes: Number(minutes) || 20, spin: true })}>
          Крутануть сейчас
        </button>
      </div>
    </Card>
  );
}
