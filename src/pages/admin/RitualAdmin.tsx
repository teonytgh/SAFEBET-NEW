/** Admin «Ивенты» (2026-11-09): the ritual's secret and switches, and the hourly «Админ-машина». */
import { useEffect, useState } from 'react';
import type * as RitualApi from '../../../server/ritual';
import type * as MachineApi from '../../../server/adminMachine';
import { EVENT_INFO, type EventId } from '../../../shared/events';
import { cx, formatCountdown } from '../../lib/format';
import { Countdown } from '../../lib/useNow';
import { BrainrotPicker, Card, Field, adminApi, formatWhen, useAdminAction, useAdminQuery, type Data } from './ui';

type RitualData = Data<typeof RitualApi.adminRitual>;
type MachineData = Data<typeof MachineApi.adminMachine>;

export function RitualCard() {
  const data = useAdminQuery<RitualData>(['ritual'], '/ritual');
  const save = useAdminAction((body: object) => adminApi<RitualData>('/ritual', 'POST', body), { success: 'Ритуал обновлён' });
  const d = data.data;
  const [form, setForm] = useState({ minPrice: '1', maxPrice: '60', slots: '3', windowMin: '3', cooldownMin: '30', luckMin: '15' });
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => {
    if (d) setForm({ minPrice: String(d.config.minPrice), maxPrice: String(d.config.maxPrice), slots: String(d.config.slots), windowMin: String(d.config.windowMin), cooldownMin: String(d.config.cooldownMin), luckMin: String(d.config.luckMin) });
  }, [d]);
  if (!d) return null;
  const f = (k: keyof typeof form, label: string) => (
    <Field label={label}>
      <span className="ainput ainput--short">
        <input inputMode="decimal" aria-label={label} value={form[k]} onChange={(e) => setForm((x) => ({ ...x, [k]: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') }))} />
      </span>
    </Field>
  );
  return (
    <Card title="Ритуал (скрытый)">
      <p className="acard__text">
        Вход спрятан: три быстрых тапа по Sammyni в купоне автопромо (или ссылка #/ritual). Игроки кладут в круг одного и того же секретного брейнрота (любая
        мутация). Когда круг закрыт — их брейнроты сгорают, а каждый попадает в Испытание: цена своего брейнрота × 0,4…1,5 (окуп в 49% случаев, в среднем ≈89%),
        выплата сразу, сундуки её показывают. Только участники. Твинкам невыгодно: это ставка, а не бесплатные монеты.
      </p>
      {d.secret && (
        <div className="arow">
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {d.secret.image && <img src={d.secret.image} alt="" width={48} height={48} style={{ objectFit: 'contain' }} />}
            <div>
              <p className="arow__title">
                Секрет: {d.secret.name} {d.pinned && '· выбран вручную'}
              </p>
              <p className="acard__text">
                {d.secret.price} B · ошибок: {d.fails} · в круге: {d.slots.length}/{d.config.slots} · ритуалов: {d.done}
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
      <p className="acard__text">
        Испытаний: {d.trials.count} · сгорело брейнротов на {d.trials.staked} B · выплачено {d.trials.paid} B
        {d.last && ` · последний ритуал ${formatWhen(d.last.at)}: ${d.last.names.join(', ')}`}
      </p>
      {f('minPrice', 'Секрет: цена от, B')}
      {f('maxPrice', 'Секрет: цена до, B')}
      {f('slots', 'Игроков нужно (2–5)')}
      {f('windowMin', 'Минут на сбор круга')}
      {f('cooldownMin', 'Минут отдыха круга после ритуала')}
      {f('luckMin', 'x2 удача всем после ритуала, минут (0 — без удачи)')}
      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={save.isPending}
        onClick={() =>
          save.mutate({
            config: {
              minPrice: Number(form.minPrice),
              maxPrice: Number(form.maxPrice),
              slots: Number(form.slots),
              windowMin: Number(form.windowMin),
              cooldownMin: Number(form.cooldownMin),
              luckMin: Number(form.luckMin),
            },
          })
        }
      >
        Сохранить условия
      </button>
      <BrainrotPicker value={pick} onChange={setPick} label="Выбрать секрет вручную" includeHidden={false} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn btn--sm" disabled={save.isPending || !pick} onClick={() => save.mutate({ secret: pick })}>
          Поставить секретом
        </button>
        <button type="button" className="btn btn--sm" disabled={save.isPending} onClick={() => save.mutate({ reroll: true })}>
          Случайный секрет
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
