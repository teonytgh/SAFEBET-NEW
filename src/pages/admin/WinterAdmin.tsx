/**
 * Admin «Новый год» (2026-11-28, owners): the season dates, Black Friday (on/off, its numbers, every Friday ahead with
 * «пропустить» / «перенести», «Запустить сейчас» / «Остановить» — the test server tries it all in advance), the prizes of
 * the Friday race, the 31 December raffle and the advent super prize, and the season's numbers.
 */
import { useEffect, useState } from 'react';
import type * as WinterApi from '../../../server/winter';
import { formatCoins } from '../../lib/format';
import { BrainrotPicker, Card, Field, adminApi, useAdminAction, useAdminQuery, type Data } from './ui';
import { useCatalog } from '../../api/queries';

type WinterData = Data<typeof WinterApi.adminWinter>;

const MSK = 3 * 3_600_000;
const isoOf = (ms: number) => new Date(ms + MSK).toISOString().slice(0, 10);
const when = (ms: number) =>
  new Date(ms).toLocaleString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });

function PrizeList({ title, value, onSave, max = 10 }: { title: string; value: string[]; onSave: (ids: string[]) => void; max?: number }) {
  const { byId } = useCatalog();
  const [list, setList] = useState<string[]>(value);
  const [pick, setPick] = useState<string | null>(null);
  useEffect(() => setList(value), [value]);
  return (
    <div className="arow" style={{ display: 'grid', gap: 8 }}>
      <p className="arow__title">{title}</p>
      {list.length ? (
        <ol style={{ margin: 0, paddingLeft: 20 }}>
          {list.map((id, i) => (
            <li key={`${id}-${i}`}>
              {byId.get(id)?.name ?? id} · {formatCoins(byId.get(id)?.price ?? 0)} B{' '}
              <button type="button" className="link-btn" onClick={() => setList(list.filter((_, k) => k !== i))}>
                убрать
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="acard__text">Пока нет призов</p>
      )}
      {list.length < max && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap' }}>
          <BrainrotPicker value={pick} onChange={setPick} label="Добавить место" />
          <button type="button" className="btn btn--sm" disabled={!pick} onClick={() => pick && (setList([...list, pick]), setPick(null))}>
            + место {list.length + 1}
          </button>
        </div>
      )}
      <button type="button" className="btn btn--primary btn--sm" onClick={() => onSave(list)}>
        Сохранить призы
      </button>
    </div>
  );
}

export function WinterAdmin() {
  const data = useAdminQuery<WinterData>(['winter'], '/winter');
  const save = useAdminAction((body: object) => adminApi<WinterData>('/winter', 'POST', body), { success: 'Сохранено', catalog: true });
  const d = data.data;
  const [nums, setNums] = useState({ depositPercent: '25', depositCap: '250', snowMult: '3' });
  const [dates, setDates] = useState({ start: '', end: '' });
  const [hours, setHours] = useState('24');
  const [moveTo, setMoveTo] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!d) return;
    setNums({ depositPercent: String(d.config.bf.depositPercent), depositCap: String(d.config.bf.depositCap), snowMult: String(d.config.bf.snowMult) });
    setDates({ start: isoOf(d.config.start), end: isoOf(d.config.end) });
  }, [d]);
  if (!d) return <Card title="Новый год">{data.isLoading ? 'Загрузка…' : 'Только для владельцев'}</Card>;
  const bf = d.config.bf;
  const run = (body: object) => save.mutate(body);
  const num = (k: keyof typeof nums, label: string) => (
    <Field label={label}>
      <span className="ainput ainput--short">
        <input inputMode="numeric" aria-label={label} value={nums[k]} onChange={(e) => setNums((x) => ({ ...x, [k]: e.target.value.replace(/\D/g, '') }))} />
      </span>
    </Field>
  );
  // Fridays ahead (from the stored windows) + the skipped ones, so they can be brought back.
  const fridays = d.windows.filter(([, b]) => b > Date.now());
  return (
    <>
      <Card title="Новый год — сезон">
        <p className="acard__text">
          {d.test ? 'Тест-сервер: сезон уже идёт, чтобы всё проверить заранее. ' : ''}
          Снежинок у игроков: {formatCoins(d.stats.snow)} (у {d.stats.holders}) · окошек открыто: {d.stats.cells} · входов в серии: {d.stats.streaks} · билетов
          розыгрыша: {d.stats.raffleTickets} · бонусов Чёрной пятницы: {d.stats.bfBonuses} на {formatCoins(d.stats.bfBonusPaid)} B
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end' }}>
          <Field label="Начало (МСК)">
            <input type="date" className="ainput" value={dates.start} onChange={(e) => setDates((x) => ({ ...x, start: e.target.value }))} />
          </Field>
          <Field label="Конец (00:00 этого дня)">
            <input type="date" className="ainput" value={dates.end} onChange={(e) => setDates((x) => ({ ...x, end: e.target.value }))} />
          </Field>
          <button type="button" className="btn btn--sm" onClick={() => run({ action: 'dates', ...dates })}>
            Сохранить даты
          </button>
        </div>
      </Card>

      <Card title="🖤 Чёрная пятница">
        <p className="acard__text">
          Сама включается каждую пятницу 00:00–24:00 МСК: +{bf.depositPercent}% к первому пополнению за пятницу (до {bf.depositCap} B, с отыгрышем; персоналу и
          твинкам — нет), ×{bf.snowMult} снежинок за ставки, Чёрный кейс, пятничная гонка (если заданы призы).
        </p>
        <p className="acard__text">
          {d.active ? <b>Идёт сейчас: до {when(d.active[1])}</b> : d.next ? `Следующая: ${when(d.next[0])}` : 'Не запланирована'} · {bf.enabled ? 'включена' : 'выключена'}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className={bf.enabled ? 'btn btn--sm' : 'btn btn--primary btn--sm'} onClick={() => run({ action: 'bf_toggle', enabled: !bf.enabled })}>
            {bf.enabled ? 'Выключить совсем' : 'Включить'}
          </button>
          {d.active ? (
            <button type="button" className="btn btn--danger btn--sm" onClick={() => run({ action: 'bf_stop' })}>
              Остановить сейчас
            </button>
          ) : (
            <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <span className="ainput ainput--short">
                <input inputMode="numeric" aria-label="Часы" value={hours} onChange={(e) => setHours(e.target.value.replace(/\D/g, ''))} />
              </span>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => run({ action: 'bf_now', hours: Number(hours) || 24 })}>
                Запустить сейчас на {hours || 24} ч
              </button>
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'end', marginTop: 8 }}>
          {num('depositPercent', '% к пополнению')}
          {num('depositCap', 'Потолок бонуса, B')}
          {num('snowMult', '× снежинок')}
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => run({ action: 'bf_params', depositPercent: Number(nums.depositPercent), depositCap: Number(nums.depositCap), snowMult: Number(nums.snowMult) })}
          >
            Сохранить
          </button>
        </div>
        <p className="arow__title" style={{ marginTop: 12 }}>
          Ближайшие пятницы
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
          {fridays.map(([a, b]) => {
            const iso = isoOf(a);
            const from = Object.entries(bf.moves).find(([, to]) => to === iso)?.[0] ?? iso;
            const hand = bf.extra.some(([x]) => x === a);
            return (
              <li key={a} className="arow" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ flex: '1 1 160px' }}>
                  {when(a)} — {when(b)} {hand ? '· вручную' : from !== iso ? `· перенесена с ${from}` : ''}
                </span>
                {!hand && (
                  <>
                    <button type="button" className="btn btn--sm" onClick={() => run({ action: 'bf_skip', date: from })}>
                      Пропустить
                    </button>
                    <input type="date" className="ainput" aria-label="Перенести на" value={moveTo[from] ?? ''} onChange={(e) => setMoveTo((x) => ({ ...x, [from]: e.target.value }))} />
                    <button type="button" className="btn btn--sm" disabled={!moveTo[from]} onClick={() => run({ action: 'bf_move', from, to: moveTo[from] })}>
                      Перенести
                    </button>
                    {from !== iso && (
                      <button type="button" className="link-btn" onClick={() => run({ action: 'bf_move', from, to: null })}>
                        вернуть на пятницу
                      </button>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {bf.skip.length > 0 && (
          <p className="acard__text" style={{ marginTop: 8 }}>
            Пропущены:{' '}
            {bf.skip.map((iso) => (
              <button key={iso} type="button" className="link-btn" onClick={() => run({ action: 'bf_skip', date: iso, on: false })}>
                {iso} (вернуть)
              </button>
            ))}
          </p>
        )}
        <PrizeList title="Призы пятничной гонки (гонка пополнений за пятницу)" value={bf.racePrizes} onSave={(prizes) => run({ action: 'bf_race', prizes })} />
      </Card>

      <Card title="Розыгрыши сезона">
        <PrizeList title="Новогодний розыгрыш 31 декабря (по билетам за снежинки)" value={d.config.rafflePrizes} onSave={(prizes) => run({ action: 'raffle', prizes })} />
        <PrizeList title="Суперприз адвента (среди открывших все 25 окошек)" value={d.config.adventPrize ? [d.config.adventPrize] : []} max={1} onSave={(ids) => run({ action: 'advent_prize', prize: ids[0] ?? null })} />
      </Card>
    </>
  );
}
