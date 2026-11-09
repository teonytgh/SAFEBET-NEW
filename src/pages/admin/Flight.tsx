/**
 * Admin «Brainrot Flight» (2026-11-09): on/off, bet limits, the biggest win, the RTP (owners only) — and what really
 * happened: rounds, staked, paid, the real RTP and landings per period and speed (no staff, no demo), the last flights.
 */
import { useEffect, useState } from 'react';
import type * as FlightApi from '../../../server/flight';
import { SPEED_TABLES, type FlightSpeed } from '../../../shared/flight';
import { useMe } from '../../api/queries';
import { cx, formatCoins } from '../../lib/format';
import { Card, Empty, Field, Segmented, adminApi, formatWhen, useAdminAction, useAdminQuery, type Data } from './ui';

type FlightData = Data<typeof FlightApi.adminFlight>;
const PERIODS = [
  { value: 'day', label: '24 ч' },
  { value: 'week', label: '7 дней' },
  { value: 'all', label: 'Всё время' },
];

export function FlightAdmin() {
  const me = useMe();
  const data = useAdminQuery<FlightData>(['flight'], '/flight');
  const save = useAdminAction((body: object) => adminApi<unknown>('/flight', 'POST', body), { success: 'Настройки Flight сохранены' });
  const [period, setPeriod] = useState('day');
  const [form, setForm] = useState({ minBet: '15', maxBet: '5000', maxWin: '250000', rtp: '94' });
  const cfg = data.data?.config;
  useEffect(() => {
    if (cfg) setForm({ minBet: String(cfg.minBet), maxBet: String(cfg.maxBet), maxWin: String(cfg.maxWin), rtp: String(Math.round(cfg.rtp * 10000) / 100) });
  }, [cfg]);
  if (!cfg) return <Card title="Brainrot Flight">Загрузка…</Card>;
  const rows = (data.data?.stats ?? []).filter((s) => s.period === period);
  const total = rows.find((r) => r.speed === 'all');
  const bySpeed = rows.filter((r) => r.speed !== 'all');
  const rtpOf = (r: { staked: number; paid: number }) => (r.staked > 0 ? `${((r.paid / r.staked) * 100).toFixed(1)}%` : '—');
  const field = (k: keyof typeof form) => ({
    value: form[k],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value.replace(',', '.').replace(/[^\d.]/g, '') })),
  });
  return (
    <>
      <Card title="Brainrot Flight — настройки">
        <div className={cx('arow', cfg.enabled && 'is-on')}>
          <div>
            <p className="arow__title">{cfg.enabled ? 'Игра включена' : 'Игра выключена (техобслуживание)'}</p>
            <p className="acard__text">Ставка в монетах, никогда меньше 15 B. Полёт целиком решается на сервере до анимации, выплата сразу.</p>
          </div>
          <button type="button" className={cx('btn btn--sm', cfg.enabled ? 'btn--danger' : 'btn--primary')} disabled={save.isPending} onClick={() => save.mutate({ enabled: !cfg.enabled })}>
            {cfg.enabled ? 'Выключить' : 'Включить'}
          </button>
        </div>
        <Field label="Минимальная ставка, B (не меньше 15)">
          <span className="ainput"><input inputMode="decimal" aria-label="Мин. ставка" {...field('minBet')} /></span>
        </Field>
        <Field label="Максимальная ставка, B">
          <span className="ainput"><input inputMode="decimal" aria-label="Макс. ставка" {...field('maxBet')} /></span>
        </Field>
        <Field label="Максимальный выигрыш за полёт, B">
          <span className="ainput"><input inputMode="decimal" aria-label="Макс. выигрыш" {...field('maxWin')} /></span>
        </Field>
        <Field label={`RTP, % (${((data.data?.rtpRange[0] ?? 0.8) * 100).toFixed(0)}–${((data.data?.rtpRange[1] ?? 0.97) * 100).toFixed(0)})`} hint={me.user.isOwner ? 'Меняет шанс посадки на всех скоростях; игроки видят его в «Как играть».' : 'RTP меняет только владелец.'}>
          <span className="ainput"><input inputMode="decimal" aria-label="RTP" disabled={!me.user.isOwner} {...field('rtp')} /></span>
        </Field>
        <button
          type="button"
          className="btn btn--primary btn--block"
          disabled={save.isPending}
          onClick={() =>
            save.mutate({
              minBet: Number(form.minBet),
              maxBet: Number(form.maxBet),
              maxWin: Number(form.maxWin),
              ...(me.user.isOwner ? { rtp: Number(form.rtp) / 100 } : {}),
            })
          }
        >
          Сохранить
        </button>
      </Card>

      <Card title="Статистика (без админов и демо)">
        <Segmented label="Период" value={period} onChange={setPeriod} options={PERIODS} />
        {total && (
          <div className="atiles">
            <div className="atile"><span className="atile__value">{total.rounds}</span><span className="atile__label">Полётов</span></div>
            <div className="atile"><span className="atile__value">{total.players}</span><span className="atile__label">Игроков</span></div>
            <div className="atile"><span className="atile__value">{formatCoins(total.staked)}</span><span className="atile__label">Поставлено, B</span></div>
            <div className="atile"><span className="atile__value">{formatCoins(total.paid)}</span><span className="atile__label">Выплачено, B</span></div>
            <div className="atile"><span className="atile__value">{formatCoins(total.staked - total.paid)}</span><span className="atile__label">Доход дома, B</span></div>
            <div className="atile"><span className="atile__value">{rtpOf(total)}</span><span className="atile__label">Реальный RTP</span></div>
            <div className="atile"><span className="atile__value">{total.rounds ? `${((total.landed / total.rounds) * 100).toFixed(1)}%` : '—'}</span><span className="atile__label">Посадок</span></div>
            <div className="atile"><span className="atile__value">{formatCoins(total.best)}</span><span className="atile__label">Лучшая выплата, B</span></div>
          </div>
        )}
        <ul className="alog">
          {bySpeed.map((s) => (
            <li key={s.speed}>
              <p>
                <strong>{SPEED_TABLES[s.speed as FlightSpeed]?.label ?? s.speed}</strong> · {s.rounds} полётов · RTP {rtpOf(s)} · посадок {s.rounds ? `${((s.landed / s.rounds) * 100).toFixed(1)}%` : '—'}
              </p>
              <small>
                поставлено {formatCoins(s.staked)} B · выплачено {formatCoins(s.paid)} B
              </small>
            </li>
          ))}
        </ul>
        <p className="acard__text">На малом числе полётов реальный RTP скачет — он сходится к настройке на тысячах раундов (проверено симуляцией 1 000 000 полётов на каждую скорость).</p>
      </Card>

      <Card title="Последние полёты">
        {data.data?.last.length === 0 && <Empty>Полётов ещё не было.</Empty>}
        <ul className="alog">
          {(data.data?.last ?? []).map((r) => (
            <li key={r.id}>
              <time>{formatWhen(r.at)}</time>
              <p>
                <strong>{r.name}</strong> · {SPEED_TABLES[r.speed]?.label ?? r.speed} · ставка {formatCoins(r.bet)} B → {r.landed ? `посадка, ${formatCoins(r.payout)} B` : 'сбит'}
                {r.demo ? ' · ДЕМО' : ''}
              </p>
              <small>
                #{r.id} · ID {r.userId} · событий {r.events}
              </small>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
