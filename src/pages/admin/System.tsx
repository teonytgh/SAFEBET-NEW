import { useEffect, useState } from 'react';
import { BrainrotThumb } from '../../components/BrainrotCard';
import { Coin } from '../../components/Coin';
import { Icon } from '../../components/Icon';
import { Switch } from '../../components/Toggle';
import { EVENT_INFO, MAX_SNAP_MINUTES, type EventId } from '../../../shared/events';
import { useCatalog } from '../../api/queries';
import { cx, formatCoins, formatCountdown } from '../../lib/format';
import { toast } from '../../store/toast';
import type * as StarsApi from '../../../server/stars';
import type * as WithdrawApi from '../../../server/withdrawals';
import { OPEN_WITHDRAW_STATUSES, WITHDRAW_STATUS_LABEL, formatMsk } from '../../../shared/withdraw';
import { useNow } from '../../lib/useNow';
import { Card, ConfirmButton, Empty, Field, Segmented, UserLine, adminApi, formatWhen, fromMskInput, toMskInput, useAdminAction, useAdminQuery, type AdminApi, type Data } from './ui';

// ---------- Maintenance ----------

type SettingsData = Data<typeof AdminApi.readSettings>;

export function Maintenance() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const save = useAdminAction((body: object) => adminApi<SettingsData>('/settings', 'POST', body), { success: 'Настройки сохранены' });

  useEffect(() => {
    if (!settings.data) return;
    setEnabled(settings.data.maintenance.enabled);
    setMessage(settings.data.maintenance.message);
  }, [settings.data]);

  return (
    <>
      <Card title="Технические работы">
        <div className="arow">
          <div>
            <p className="arow__title">{enabled ? 'Включены — игроки видят заглушку' : 'Выключены'}</p>
            <p className="acard__text">Админы продолжают пользоваться приложением как обычно.</p>
          </div>
          <Switch on={enabled} onChange={setEnabled} label="Технические работы" />
        </div>
        <Field label="Текст для игроков">
          <textarea className="atextarea" rows={4} maxLength={500} value={message} placeholder="Мы на обновлении! Вернёмся через час с новыми кейсами." onChange={(e) => setMessage(e.target.value)} />
        </Field>
        <div className="amaint-preview" aria-label="Так увидят игроки">
          <Icon name="settings" size={28} />
          <strong>Мы на обновлении</strong>
          <span>{message || 'Проводим технические работы. Скоро вернёмся — с новыми фишками!'}</span>
        </div>
        <button type="button" className={enabled ? 'btn btn--danger btn--lg btn--block' : 'btn btn--primary btn--lg btn--block'} disabled={save.isPending} onClick={() => save.mutate({ maintenance: { enabled, message } })}>
          {enabled ? 'Сохранить и закрыть сайт' : 'Сохранить'}
        </button>
      </Card>
    </>
  );
}

// ---------- Telegram Stars ----------

type PaymentsData = Data<typeof StarsApi.adminPayments>;

export function Payments() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const list = useAdminQuery<PaymentsData>(['payments'], '/payments');
  const [rate, setRate] = useState('');
  const save = useAdminAction((body: object) => adminApi<SettingsData>('/settings', 'POST', body), { success: 'Курс сохранён' });

  useEffect(() => {
    if (settings.data) setRate(String(settings.data.starRate).replace('.', ','));
  }, [settings.data]);

  const parsed = Number(rate.replace(',', '.'));
  const valid = rate !== '' && Number.isFinite(parsed) && parsed >= 0.01 && parsed <= 1000 && /^\d+([.,]\d{1,2})?$/.test(rate);
  const t = list.data?.totals;

  return (
    <>
      <Card title="Курс Telegram Stars">
        <p className="acard__text">Сколько монет B игрок получает за 1 ⭐. Бонус авто-промокода начисляется сверху.</p>
        <Field label="1 ⭐ =" hint={valid ? `100 ⭐ → ${formatCoins(Math.floor((100 * Math.round(parsed * 100)) / 100))} B` : 'Число от 0,01 до 1000, до двух знаков после запятой'}>
          <span className="ainput">
            <input inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value.replace(/[^\d.,]/g, '').slice(0, 7))} aria-label="Курс: монет за одну звезду" />
            <Coin size={18} />
          </span>
        </Field>
        <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!valid || save.isPending} onClick={() => save.mutate({ starRate: parsed })}>
          Сохранить курс
        </button>
      </Card>
      <div className="atiles">
        <div className="atile">
          <span className="atile__value">{t ? formatCoins(t.stars) : '…'} ⭐</span>
          <span className="atile__label">Получено всего</span>
        </div>
        <div className="atile">
          <span className="atile__value">{t ? formatCoins(t.stars24) : '…'} ⭐</span>
          <span className="atile__label">За 24 часа</span>
        </div>
        <div className="atile">
          <span className="atile__value">{t ? formatCoins(t.count) : '…'}</span>
          <span className="atile__label">Оплат</span>
        </div>
        <div className="atile">
          <span className="atile__value">{t ? formatCoins(t.coins) : '…'}</span>
          <span className="atile__label">Монет начислено</span>
        </div>
      </div>
      <Card title="Последние оплаты">
        {list.isPending && <Empty>Загружаем…</Empty>}
        {list.data?.payments.length === 0 && <Empty>Оплат пока не было.</Empty>}
        <ul className="alog">
          {(list.data?.payments ?? []).map((p) => (
            <li key={p.chargeId}>
              <time>{formatWhen(p.at)}</time>
              <p>
                <strong>{p.user}</strong> · {formatCoins(p.stars)} ⭐ → {formatCoins(p.credited)} B{p.percent ? ` (бонус +${p.percent}%)` : ''}
              </p>
              <small>
                Счёт #{p.orderId} · ID {p.userId} · {p.chargeId.slice(0, 18)}…
              </small>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

// ---------- Events: x2 luck and Halloween ----------

export function Luck() {
  return (
    <>
      <SnapCard />
      <LuckCard />
      <LookEventCard kind="fuse" />
      <LookEventCard kind="upgrade" />
      <TacosCard />
      <HalloweenCard />
    </>
  );
}

const SNAP_EVENTS: EventId[] = ['cases', 'fuse', 'upgrade', 'tacos'];

/** «Щелчок»: every chosen event at once for N minutes, with the cutscene in every open app. */
function SnapCard() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const now = useNow(1000);
  const [minutes, setMinutes] = useState('5');
  const [events, setEvents] = useState<EventId[]>(SNAP_EVENTS);
  const save = useAdminAction((body: { minutes: number; events: EventId[] }) => adminApi<SettingsData>('/settings', 'POST', { snap: body }), {
    success: 'Щелчок! У всех открытых приложений пошла катсцена',
    catalog: true,
  });
  const snap = settings.data?.snap ?? null;
  const left = snap ? Math.max(0, snap.endsAt - now) : 0;
  const n = Number(minutes) || 0;
  const toggle = (id: EventId) => setEvents((list) => (list.includes(id) ? list.filter((e) => e !== id) : [...list, id]));
  return (
    <Card title="Щелчок">
      <div className={cx('aluck asnap', left > 0 && 'is-on')}>
        <img src="/brainrots/sammyni-fatini.webp" alt="" />
        <div>
          <p className="arow__title">{left > 0 ? `Идёт · осталось ${formatCountdown(left)}` : 'Все ивенты одним щелчком'}</p>
          <p className="acard__text">
            У всех, у кого открыто приложение (и кто откроет его в ближайшие 10 минут), один раз проиграется 10-секундная катсцена: Sammyni Fatini с красной
            аурой идёт по красной дорожке и щёлкает пальцами — и выбранные ивенты включаются до одного времени. Ивент, который уже идёт дольше, не
            укорачивается.
          </p>
        </div>
      </div>
      <div className="asnap__events" role="group" aria-label="Какие ивенты включить">
        {SNAP_EVENTS.map((id) => (
          <button key={id} type="button" className={cx('asnap__event', events.includes(id) && 'is-on')} onClick={() => toggle(id)} aria-pressed={events.includes(id)}>
            <img src={EVENT_INFO[id].icon} alt="" />
            <span>{EVENT_INFO[id].name}</span>
            <Icon name={events.includes(id) ? 'check' : 'plus'} size={14} />
          </button>
        ))}
      </div>
      <Field label="На сколько минут">
        <span className="ainput ainput--short">
          <input inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, '').slice(0, 3))} aria-label="Минут" />
        </span>
      </Field>
      <div className="achips">
        {[5, 15, 30, 60].map((m) => (
          <button key={m} type="button" className={cx('chip', n === m && 'is-active')} onClick={() => setMinutes(String(m))}>
            {m} мин
          </button>
        ))}
      </div>
      <ConfirmButton
        className="btn btn--primary btn--lg btn--block"
        confirmText="Щёлкнуть?"
        disabled={save.isPending || n < 1 || n > MAX_SNAP_MINUTES || !events.length}
        onConfirm={() => save.mutate({ minutes: n, events })}
      >
        ⚡ Щёлкнуть на {n || 0} мин
      </ConfirmButton>
    </Card>
  );
}

/** The FUSE / upgrader event: the page's party look only — chances stay what they are. */
function LookEventCard({ kind }: { kind: 'fuse' | 'upgrade' }) {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const now = useNow(1000);
  const [minutes, setMinutes] = useState('30');
  const field = kind === 'fuse' ? 'fuseEvent' : 'upgradeEvent';
  const save = useAdminAction((m: number) => adminApi<SettingsData>('/settings', 'POST', { [field]: { minutes: m } }), { success: 'Готово', catalog: true });
  const until = (kind === 'fuse' ? settings.data?.fuseEventUntil : settings.data?.upgradeEventUntil) ?? null;
  const left = until ? Math.max(0, until - now) : 0;
  const n = Number(minutes) || 0;
  const info = EVENT_INFO[kind];
  return (
    <Card title={info.name}>
      <div className={cx('aluck', left > 0 && 'is-on')}>
        <img src={info.icon} alt="" />
        <div>
          <p className="arow__title">{left > 0 ? `Идёт · осталось ${formatCountdown(left)}` : 'Выключен'}</p>
          <p className="acard__text">
            Праздничное оформление {kind === 'fuse' ? 'FUSE' : 'апгрейдера'}: баннер с иконкой и таймером, свечение, плашка на главной. Шансы не меняются —
            поэтому в текстах нет обещаний «x2».
          </p>
        </div>
      </div>
      <div className="achips">
        {[15, 30, 60, 180].map((m) => (
          <button key={m} type="button" className={cx('chip', n === m && 'is-active')} onClick={() => setMinutes(String(m))}>
            {m >= 60 ? `${m / 60} ч` : `${m} мин`}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn--primary btn--block" disabled={save.isPending || n < 1} onClick={() => save.mutate(n)}>
        {left > 0 ? 'Перезапустить' : 'Включить'} на {n >= 60 ? `${n / 60} ч` : `${n} мин`}
      </button>
      {left > 0 && (
        <button type="button" className="btn btn--danger btn--block" disabled={save.isPending} onClick={() => save.mutate(0)}>
          Выключить сейчас
        </button>
      )}
    </Card>
  );
}

/** «YYYY-MM-DDTHH:mm» in Moscow time (the admins plan in MSK). */

function HalloweenCard() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const now = useNow(1000);
  const ev = settings.data?.halloween;
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [ends, setEnds] = useState<string | null>(null);
  const save = useAdminAction((body: { enabled: boolean; endsAt: number }) => adminApi<SettingsData>('/settings', 'POST', { halloween: body }), { success: 'Ивент сохранён', catalog: true });
  if (!ev) return null;
  const on = enabled ?? ev.enabled;
  const endsText = ends ?? toMskInput(ev.endsAt);
  const endsAt = fromMskInput(endsText);
  const running = ev.enabled && ev.endsAt > now;
  return (
    <Card title="Хэллоуин-ивент">
      <div className={cx('aluck', running && 'is-on')}>
        <img src="/brainrots/headless-horseman.webp" alt="" />
        <div>
          <p className="arow__title">{running ? `Идёт · до конца ${Math.floor((ev.endsAt - now) / 86_400_000)} д ${formatCountdown((ev.endsAt - now) % 86_400_000)}` : ev.enabled ? 'Закончился' : 'Выключен'}</p>
          <p className="acard__text">
            Раздел «Хеллоуин-ивент» с двумя временными играми: «Ночной забег» (скачки 6 брейнротов, ставка «Победит» / «В тройке») и «Сладость или гадость» (маршрут до 5
            дверей, множители перемножаются, не дороже x20). Ставка — только брейнроты, обе игры платят 95 % честной цены. Пока ивент идёт, раздел есть на главной и в
            меню; после даты окончания игры закрываются, таблицы заносов остаются.
          </p>
        </div>
      </div>
      <div className="arow">
        <div>
          <p className="arow__title">Ивент включён</p>
          <p className="acard__text">Выключи, чтобы закрыть игру сразу.</p>
        </div>
        <Switch on={on} onChange={setEnabled} label="Ивент включён" />
      </div>
      <Field label="Конец ивента (МСК)">
        <span className="ainput">
          <input type="datetime-local" value={endsText} onChange={(e) => setEnds(e.target.value)} />
        </span>
      </Field>
      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={save.isPending || !Number.isFinite(endsAt)}
        onClick={() => save.mutate({ enabled: on, endsAt }, { onSuccess: () => (setEnabled(null), setEnds(null)) })}
      >
        Сохранить ивент
      </button>
    </Card>
  );
}

function TacosCard() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const now = useNow(1000);
  const ev = settings.data?.tacos;
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [ends, setEnds] = useState<string | null>(null);
  const save = useAdminAction((body: { enabled: boolean; endsAt: number }) => adminApi<SettingsData>('/settings', 'POST', { tacos: body }), { success: 'Ивент сохранён', catalog: true });
  if (!ev) return null;
  const on = enabled ?? ev.enabled;
  const endsText = ends ?? toMskInput(ev.endsAt || Date.now() + 2 * 3600_000);
  const endsAt = fromMskInput(endsText);
  const running = ev.enabled && ev.endsAt > now;
  return (
    <Card title="Raining Tacos">
      <div className={cx('aluck', running && 'is-on')}>
        <img src="/brainrots/rubiko-and-kubiko.webp" alt="" />
        <div>
          <p className="arow__title">{running ? `Идёт · до конца ${Math.floor((ev.endsAt - now) / 86_400_000)} д ${formatCountdown((ev.endsAt - now) % 86_400_000)}` : ev.enabled ? 'Закончился' : 'Выключен'}</p>
          <p className="acard__text">
            Тако-дискотека: пока ивент идёт, на главной и в меню есть страница «Raining Tacos» с музыкой, падающими тако и диско. Игроки ловят золотые тако — шанс 5 %
            поймать 5 B (не чаще раза в 12 с, до 20 раз в день на игрока). Включается на время, как хэллоуин-ивент.
          </p>
        </div>
      </div>
      <div className="arow">
        <div>
          <p className="arow__title">Ивент включён</p>
          <p className="acard__text">Выключи, чтобы закрыть страницу сразу.</p>
        </div>
        <Switch on={on} onChange={setEnabled} label="Ивент включён" />
      </div>
      <Field label="Конец ивента (МСК)">
        <span className="ainput">
          <input type="datetime-local" value={endsText} onChange={(e) => setEnds(e.target.value)} />
        </span>
      </Field>
      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={save.isPending || !Number.isFinite(endsAt)}
        onClick={() => save.mutate({ enabled: on, endsAt }, { onSuccess: () => (setEnabled(null), setEnds(null)) })}
      >
        Сохранить ивент
      </button>
    </Card>
  );
}

function LuckCard() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const [amount, setAmount] = useState('30');
  const [unit, setUnit] = useState<'min' | 'hour'>('min');
  const [notify, setNotify] = useState(true);
  const save = useAdminAction((minutes: number) => adminApi<SettingsData>('/settings', 'POST', { luck: { minutes, notify } }), {
    success: (r) => (r.luckUntil && notify && !until ? 'Включено — рассылка в бот уже пошла' : 'Готово'),
    catalog: true,
  });
  const broadcasts = useAdminQuery<Data<typeof AdminApi.broadcasts>>(['broadcasts'], '/broadcasts');
  const last = broadcasts.data?.list[0];
  const now = useNow(1000);
  const until = settings.data?.luckUntil ?? null;
  const left = until ? Math.max(0, until - now) : 0;
  const minutes = (Number(amount) || 0) * (unit === 'hour' ? 60 : 1);

  return (
    <Card title="x2 Удача">
      <div className={cx('aluck', left > 0 && 'is-on')}>
        <img src="/luck-clover.webp" alt="" />
        <div>
          <p className="arow__title">{left > 0 ? `Идёт · осталось ${formatCountdown(left)}` : 'Выключена'}</p>
          <p className="acard__text">Пока ивент идёт, шанс окупных дропов (дороже кейса) во всех кейсах и батлах удваивается, а на главной висит баннер с таймером.</p>
        </div>
      </div>
      <div className="aduration">
        <span className="ainput ainput--short">
          <input inputMode="numeric" aria-label="Длительность" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 4))} />
        </span>
        <Segmented
          label="Единицы"
          value={unit}
          onChange={setUnit}
          options={[
            { value: 'min', label: 'минут' },
            { value: 'hour', label: 'часов' },
          ]}
        />
      </div>
      <div className="achips">
        {[15, 30, 60, 180].map((m) => (
          <button key={m} type="button" className="chip" onClick={() => (setAmount(String(m >= 60 ? m / 60 : m)), setUnit(m >= 60 ? 'hour' : 'min'))}>
            {m >= 60 ? `${m / 60} ч` : `${m} мин`}
          </button>
        ))}
      </div>
      {left === 0 && (
        <div className="arow">
          <div>
            <p className="arow__title">Уведомить всех в боте</p>
            <p className="acard__text">Сообщение с картинкой и кнопкой «Крутить» уйдёт всем игрокам, кто не заблокировал бота (~{broadcasts.data?.reachable ?? '…'}).</p>
          </div>
          <Switch on={notify} onChange={setNotify} label="Уведомить всех в боте" />
        </div>
      )}
      {last && (
        <p className="acard__text">
          Последняя рассылка ({formatWhen(last.at)}): доставлено {last.sent}
          {last.failed ? `, не дошло ${last.failed}` : ''} — {last.done ? 'готово' : 'идёт, до 40 сообщений в минуту'}
        </p>
      )}
      <button type="button" className="btn btn--primary btn--lg btn--block" disabled={save.isPending || minutes < 1 || minutes > 7 * 24 * 60} onClick={() => save.mutate(minutes)}>
        {left > 0 ? 'Перезапустить' : 'Включить'} x2 на {amount} {unit === 'hour' ? 'ч' : 'мин'}
      </button>
      {left > 0 && (
        <button type="button" className="btn btn--danger btn--block" disabled={save.isPending} onClick={() => save.mutate(0)}>
          Выключить сейчас
        </button>
      )}
    </Card>
  );
}

// ---------- Withdrawals ----------

type WithdrawalRow = Data<typeof WithdrawApi.adminWithdrawals>[number];

const toLocalInput = (ms: number) => {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
};

export function Withdrawals() {
  const [tab, setTab] = useState<'open' | 'history'>('open');
  const list = useAdminQuery<WithdrawalRow[]>(['withdrawals', tab], `/withdrawals?status=${tab}`);
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  return (
    <>
      <Card title="Выводы">
        <p className="acard__text">
          Новые заявки приходят и в бот. Там же кнопки «📅 Указать дату», «✅ Выведено», «❌ Отклонено», «💬 Связаться». За 5 минут до времени бот напомнит игроку и
          админам, в назначенное время у игрока 5 минут на трейд.
        </p>
        <Segmented
          label="Заявки"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'open', label: tab === 'open' && list.data ? `Открытые · ${list.data.length}` : 'Открытые' },
            { value: 'history', label: 'История' },
          ]}
        />
        {list.isPending && <Empty>Загружаем…</Empty>}
        {list.data?.length === 0 && <Empty>{tab === 'open' ? 'Открытых выводов нет 🎉' : 'Здесь пока пусто.'}</Empty>}
        <ul className="alist">
          {(list.data ?? []).map((w) => (
            <WithdrawalCard key={w.id} w={w} bots={settings.data?.tradeBots ?? []} />
          ))}
        </ul>
      </Card>
      {settings.data && <WithdrawRulesCard rules={settings.data.withdrawRules} />}
    </>
  );
}

function WithdrawalCard({ w, bots }: { w: WithdrawalRow; bots: string[] }) {
  const catalog = useCatalog();
  const open = OPEN_WITHDRAW_STATUSES.includes(w.status);
  const [at, setAt] = useState(() => toLocalInput(w.scheduledAt ?? Date.now() + 15 * 60_000));
  const [bot, setBot] = useState(w.botNick ?? bots[0] ?? '');
  const [note, setNote] = useState('');
  const act = useAdminAction((body: object) => adminApi(`/withdrawals/${w.id}`, 'POST', body), { success: 'Готово' });
  const atMs = new Date(at).getTime();
  return (
    <li className={cx('alist__row awd', `awd--${w.status}`)}>
      <UserLine user={w.user} extra={<span className={cx('pill', w.status === 'done' && 'pill--green', (w.status === 'rejected' || w.status === 'expired') && 'pill--red', open && w.status !== 'expired' && 'pill--gold')}>#{w.id} · {WITHDRAW_STATUS_LABEL[w.status]}</span>} />
      <ul className="awd__items">
        {w.items.map((i) => {
          const b = catalog.byId.get(i.brainrotId);
          return (
            <li key={i.brainrotId}>
              {b && <BrainrotThumb brainrot={b} size={36} />}
              <span>
                {i.name}
                {i.count > 1 && <b> ×{i.count}</b>}
              </span>
              <small>
                {formatCoins(i.price * i.count)} <Coin size={10} />
              </small>
            </li>
          );
        })}
      </ul>
      <p className="alist__meta">
        Сумма <b>{formatCoins(w.value)} B</b> · создана {formatWhen(w.createdAt)}
        {w.scheduledAt ? ` · время ${formatMsk(w.scheduledAt)}` : ''}
        {w.botNick ? ` · бот ${w.botNick}` : ''}
        {w.note ? ` · ${w.note}` : ''}
      </p>
      <button
        type="button"
        className="awd__nick"
        onClick={() => {
          void navigator.clipboard?.writeText(w.robloxNick).then(() => toast('Ник скопирован', 'success'));
        }}
      >
        Roblox игрока: <strong>{w.robloxNick}</strong> <Icon name="copy" size={14} />
      </button>
      {open && (
        <>
          {w.status !== 'trading' && (
            <div className="awd__plan">
              <div className="awd__quick" role="group" aria-label="Быстро назначить">
                {[0, 15, 30, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="chip chip--sm"
                    disabled={act.isPending || (!bot && !bots.length)}
                    onClick={() => act.mutate({ action: 'schedule', at: Date.now() + m * 60_000, botNick: bot || undefined })}
                  >
                    {m === 0 ? '⚡ Сейчас' : m < 60 ? `+${m} мин` : '+1 ч'}
                  </button>
                ))}
              </div>
              <Field label="Дата и время" hint={Number.isFinite(atMs) ? `= ${formatMsk(atMs)}` : undefined}>
                <span className="ainput">
                  <input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} />
                </span>
              </Field>
              <Field label="Ник бота">
                <span className="ainput">
                  <input list={`bots-${w.id}`} value={bot} maxLength={20} placeholder="RobloxBot" onChange={(e) => setBot(e.target.value.trim())} />
                  <datalist id={`bots-${w.id}`}>
                    {bots.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </span>
              </Field>
              <button type="button" className="btn btn--primary btn--sm btn--block" disabled={act.isPending || !Number.isFinite(atMs) || !bot} onClick={() => act.mutate({ action: 'schedule', at: atMs, botNick: bot })}>
                <Icon name="clock" size={16} /> Назначить вывод
              </button>
            </div>
          )}
          <span className="ainput">
            <input value={note} maxLength={200} placeholder="Причина отказа (необязательно)" onChange={(e) => setNote(e.target.value)} />
          </span>
          <div className="abuttons">
            <ConfirmButton className="btn btn--green btn--sm" disabled={act.isPending} onConfirm={() => act.mutate({ action: 'done' })} confirmText="Выведено? Предметы спишутся">
              ✅ Выведено
            </ConfirmButton>
            <ConfirmButton className="btn btn--ghost btn--sm" disabled={act.isPending} onConfirm={() => act.mutate({ action: 'reject', note })} confirmText="Вернуть брейнротов?">
              ❌ Отклонить
            </ConfirmButton>
          </div>
        </>
      )}
    </li>
  );
}

function WithdrawRulesCard({ rules }: { rules: SettingsData['withdrawRules'] }) {
  const [minValue, setMinValue] = useState(String(rules.minValue));
  const [minItems, setMinItems] = useState(String(rules.minItems));
  const [minItemPrice, setMinItemPrice] = useState(String(rules.minItemPrice));
  const save = useAdminAction((body: object) => adminApi('/settings', 'POST', body), { success: 'Правила вывода сохранены' });
  return (
    <Card title="Правила вывода">
      <p className="acard__text">
        Заявка проходит, если сумма не меньше минимума <b>или</b> в ней не меньше N брейнротов. Выводятся только брейнроты «в наличии» (переключатель в «Каталоге»);
        остальных от порога хлама игрок разменивает на них со сдачей монетами. Хлам дешевле порога не выводится и не размениваются.
      </p>
      <div className="agrid3">
        <Field label="Сумма от, B">
          <span className="ainput">
            <input inputMode="decimal" value={minValue} onChange={(e) => setMinValue(e.target.value)} />
          </span>
        </Field>
        <Field label="Или брейнротов от">
          <span className="ainput">
            <input inputMode="numeric" value={minItems} onChange={(e) => setMinItems(e.target.value)} />
          </span>
        </Field>
        <Field label="Хлам дешевле, B">
          <span className="ainput">
            <input inputMode="decimal" value={minItemPrice} onChange={(e) => setMinItemPrice(e.target.value)} />
          </span>
        </Field>
      </div>
      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={save.isPending}
        onClick={() => save.mutate({ withdrawRules: { minValue: minValue.replace(',', '.'), minItems: Number(minItems), minItemPrice: minItemPrice.replace(',', '.') } })}
      >
        Сохранить правила
      </button>
    </Card>
  );
}

// ---------- Log ----------

const ACTION: Record<string, string> = {
  give_coins: 'выдал монеты',
  give_brainrot: 'выдал брейнрота',
  take: 'забрал',
  ban: 'забанил',
  freeze: 'заморозил',
  unban: 'разбанил',
  unfreeze: 'разморозил',
  promo_create: 'создал промокод',
  promo_delete: 'удалил промокод',
  media_grant: 'выдал Партнёра',
  media_revoke: 'снял Партнёра',
  maintenance_on: 'включил тех. работы',
  maintenance_off: 'выключил тех. работы',
  demo_deposits: 'переключил тест. пополнения',
  star_rate: 'изменил курс звёзд',
  give_case: 'выдал кейс',
  luck_on: 'включил x2 удачу',
  halloween_on: 'настроил Хэллоуин-ивент',
  halloween_off: 'выключил Хэллоуин-ивент',
  luck_off: 'выключил x2 удачу',
  trade_bots: 'обновил ники ботов',
  item_deposit_credit: 'зачислил пополнение брейнротами',
  brainrot_create: 'создал брейнрота',
  announce: 'запустил рассылку',
  announce_stop: 'остановил рассылку',
  danger_reset: 'обнулил игрока',
  danger_wipe: 'обнулил ВСЕХ игроков',
  danger_denied: 'ввёл неверный пароль опасной зоны',
  brainrot_update: 'изменил брейнрота',
  brainrot_delete: 'удалил брейнрота',
  title_create: 'создал титул',
  title_update: 'изменил титул',
  title_delete: 'удалил титул',
  title_grant: 'выдал титул',
  title_revoke: 'отобрал титул',
  case_create: 'создал кейс',
  case_update: 'изменил кейс',
  case_delete: 'удалил кейс',
  withdraw_done: 'выполнил вывод',
  withdraw_reject: 'отклонил вывод',
  withdraw_rules: 'изменил правила вывода',
  admin_add: 'выдал админку',
  admin_remove: 'снял админку',
  section_create: 'создал тему',
  section_update: 'изменил тему',
  section_delete: 'удалил тему',
  case_heal: 'дополнил состав кейса',
  case_recompose: 'пересобрал состав кейса',
  deposit_item_add: 'добавил в список пополнений',
  deposit_item_price: 'изменил цену в списке пополнений',
  deposit_item_remove: 'убрал из списка пополнений',
  deposit_item_section: 'перенёс позицию пополнений',
  free_gate: 'изменил условия бесплатного кейса',
  withdraw_min: 'изменил минимум вывода',
  deposit_open: 'открыл/закрыл приём пополнений',
};

function summary(details: unknown): string {
  if (!details || typeof details !== 'object') return '';
  const d = details as Record<string, unknown>;
  const parts = ['amount', 'count', 'code', 'name', 'id', 'price', 'platform', 'reason', 'rate']
    .filter((k) => d[k] !== undefined && d[k] !== null && d[k] !== '')
    .map((k) => String(d[k]));
  return parts.join(' · ');
}

export function Logs() {
  const list = useAdminQuery<Data<typeof AdminApi.logs>>(['logs'], '/logs');
  return (
    <Card title="Журнал действий">
      {list.data?.length === 0 && <Empty>Пока пусто.</Empty>}
      <ul className="alog">
        {(list.data ?? []).map((l) => (
          <li key={l.id}>
            <time>{formatWhen(l.at)}</time>
            <p>
              <strong>{l.admin}</strong> {ACTION[l.action] ?? l.action}
              {l.target && (
                <>
                  {' '}
                  → <strong>{l.target}</strong>
                </>
              )}
            </p>
            {summary(l.details) && <small>{summary(l.details)}</small>}
          </li>
        ))}
      </ul>
    </Card>
  );
}
