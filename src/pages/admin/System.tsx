import { useEffect, useState } from 'react';
import { BrainrotThumb } from '../../components/BrainrotCard';
import { Coin } from '../../components/Coin';
import { Icon } from '../../components/Icon';
import { Switch } from '../../components/Toggle';
import { useCatalog } from '../../api/queries';
import { cx, formatCoins, formatCountdown } from '../../lib/format';
import { toast } from '../../store/toast';
import type * as StarsApi from '../../../server/stars';
import { useNow } from '../../lib/useNow';
import { Card, ConfirmButton, Empty, Field, Segmented, UserLine, adminApi, formatWhen, notifiedText, useAdminAction, useAdminQuery, type AdminApi, type Data } from './ui';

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
      <Card title="Тестовые пополнения">
        <div className="arow">
          <div>
            <p className="arow__title">{settings.data?.demoDeposits ? 'Включены' : 'Выключены'}</p>
            <p className="acard__text">Вкладка «Тест» в пополнении бесплатно начисляет монеты — для проверки. Настоящая оплата идёт звёздами Telegram; выключи тест перед запуском.</p>
          </div>
          <Switch on={!!settings.data?.demoDeposits} onChange={(on) => save.mutate({ demoDeposits: on })} label="Тестовые пополнения" disabled={save.isPending} />
        </div>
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

// ---------- x2 luck ----------

export function Luck() {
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
          {last.failed ? `, не дошло ${last.failed}` : ''} — {last.done ? 'готово' : 'идёт, ~200 сообщений в минуту'}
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

type WithdrawalRow = Data<typeof AdminApi.withdrawals>[number];

export function Withdrawals() {
  const catalog = useCatalog();
  const [status, setStatus] = useState<'pending' | 'done' | 'rejected'>('pending');
  const list = useAdminQuery<WithdrawalRow[]>(['withdrawals', status], `/withdrawals?status=${status}`);
  const [notes, setNotes] = useState<Record<number, string>>({});
  const process = useAdminAction(
    ({ id, action }: { id: number; action: 'done' | 'reject' }) => adminApi<{ notified: boolean }>(`/withdrawals/${id}`, 'POST', { action, note: notes[id] ?? '' }),
    { success: (r) => `Готово — ${notifiedText(r.notified)}` },
  );

  return (
    <Card title="Выводы">
      <Segmented
        label="Статус"
        value={status}
        onChange={setStatus}
        options={[
          { value: 'pending', label: 'В очереди' },
          { value: 'done', label: 'Выполнены' },
          { value: 'rejected', label: 'Отклонены' },
        ]}
      />
      {list.isPending && <Empty>Загружаем…</Empty>}
      {list.data?.length === 0 && <Empty>{status === 'pending' ? 'Очередь пуста 🎉' : 'Здесь пока пусто.'}</Empty>}
      <ul className="alist">
        {(list.data ?? []).map((w) => {
          const b = catalog.byId.get(w.brainrotId);
          return (
            <li key={w.id} className="alist__row awd">
              <UserLine user={w.user} extra={<span className="pill">#{w.id}</span>} />
              <div className="awd__item">
                {b && <BrainrotThumb brainrot={b} size={44} />}
                <span>
                  <strong>{b?.name ?? w.brainrotId}</strong>
                  <small>
                    {formatCoins(w.value)} <Coin size={11} /> · {formatWhen(w.at)}
                  </small>
                </span>
              </div>
              <button
                type="button"
                className="awd__nick"
                onClick={() => {
                  void navigator.clipboard?.writeText(w.robloxNick).then(() => toast('Ник скопирован', 'success'));
                }}
              >
                Roblox: <strong>{w.robloxNick}</strong> <Icon name="copy" size={14} />
              </button>
              {w.note && <p className="alist__meta">Комментарий: {w.note}</p>}
              {status === 'pending' && (
                <>
                  <span className="ainput">
                    <input value={notes[w.id] ?? ''} maxLength={200} placeholder="Комментарий игроку (необязательно)" onChange={(e) => setNotes((n) => ({ ...n, [w.id]: e.target.value }))} />
                  </span>
                  <div className="abuttons">
                    <button type="button" className="btn btn--green btn--sm" disabled={process.isPending} onClick={() => process.mutate({ id: w.id, action: 'done' })}>
                      Выполнено
                    </button>
                    <ConfirmButton className="btn btn--ghost btn--sm" disabled={process.isPending} onConfirm={() => process.mutate({ id: w.id, action: 'reject' })} confirmText="Вернуть предмет?">
                      Отклонить
                    </ConfirmButton>
                  </div>
                </>
              )}
            </li>
          );
        })}
      </ul>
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
  luck_off: 'выключил x2 удачу',
  trade_bots: 'обновил ники ботов',
  item_deposit_credit: 'зачислил пополнение брейнротами',
  brainrot_create: 'создал брейнрота',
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
  admin_add: 'выдал админку',
  admin_remove: 'снял админку',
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
