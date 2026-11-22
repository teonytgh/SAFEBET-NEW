import { useQuery } from '@tanstack/react-query';
import type * as MediaPromoApi from '../../../server/mediaPromo';
import type * as MediaChannelsApi from '../../../server/mediaChannels';
import type * as MediaCoinsApi from '../../../server/mediaCoins';
import { MEDIA_LEVELS } from '../../../shared/media';
import { useEffect, useState, type FormEvent } from 'react';
import { BrainrotThumb } from '../../components/BrainrotCard';
import { Coin } from '../../components/Coin';
import { MediaBadge, PLATFORM_LABEL, PlatformLogo } from '../../components/MediaBadge';
import { Sheet } from '../../components/Sheet';
import { Switch } from '../../components/Toggle';
import { DemoTag } from '../../components/DemoTag';
import { RankBadge } from '../../components/RankBadge';
import { RANKS } from '../../../shared/ranks';
import { useCatalog, useMe } from '../../api/queries';
import type { MediaPlatform } from '../../../shared/types';
import { cx, formatCoins } from '../../lib/format';
import { navigate } from '../../lib/router';
import { prefillUser, takePrefilledUser } from './prefill';
import { AuditBlock } from './Audit';
import {
  BrainrotPicker,
  Card,
  ConfirmButton,
  Empty,
  Field,
  Segmented,
  UserField,
  UserLine,
  adminApi,
  formatWhen,
  notifiedText,
  useAdminAction,
  useAdminQuery,
  type AdminApi,
  type Data,
  type UserBrief,
} from './ui';

const untilFmt = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
const untilText = (until: number | null) => (until ? `до ${untilFmt.format(until)}` : 'навсегда');

// ---------- Give ----------

/** «Для демо» is remembered on this device (on by default: a gift is demo unless the admin says otherwise). */
const DEMO_KEY = 'brainrotcrash:admin-give-demo';

function savedDemo(): boolean {
  try {
    return localStorage.getItem(DEMO_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function Give() {
  const [user, setUser] = useState(takePrefilledUser);
  const [type, setType] = useState<'coins' | 'brainrot' | 'case'>('coins');
  const [demo, setDemoState] = useState(savedDemo);
  const setDemo = (on: boolean) => {
    setDemoState(on);
    try {
      localStorage.setItem(DEMO_KEY, on ? 'on' : 'off');
    } catch {
      // Just not remembered.
    }
  };
  // «Без отыгрыша» (iteration 36, owners only): never remembered — a gift is wagered unless said otherwise each time.
  const [noWager, setNoWager] = useState(false);
  const me = useMe();
  const [amount, setAmount] = useState('100');
  const [brainrotId, setBrainrotId] = useState<string | null>(null);
  const [caseId, setCaseId] = useState<string | null>(null);
  const catalog = useCatalog();
  const give = useAdminAction(
    (body: object) => adminApi<Data<typeof AdminApi.give>>('/give', 'POST', body),
    { success: (r) => `${r.user.display}: выдано ${r.given} — ${notifiedText(r.notified)}` },
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    give.mutate({ user, type, amount: Number(amount), brainrotId, caseId, demo, noWager: !demo && type !== 'case' && noWager });
  }

  return (
    <Card title="Выдача">
      <form className="aform" onSubmit={submit}>
        <UserField value={user} onChange={setUser} />
        <Segmented
          label="Что выдать"
          value={type}
          onChange={(t) => {
            setType(t);
            setAmount(t === 'coins' ? '100' : '1');
          }}
          options={[
            { value: 'coins', label: 'Монеты' },
            { value: 'brainrot', label: 'Брейнрот' },
            { value: 'case', label: 'Кейс' },
          ]}
        />
        {type === 'brainrot' && <BrainrotPicker value={brainrotId} onChange={setBrainrotId} />}
        {type === 'case' && (
          <div className="afield">
            <span className="afield__label">Кейс — игрок откроет его бесплатно</span>
            <div className="acase-pick" role="radiogroup" aria-label="Кейс">
              {catalog.cases.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={caseId === c.id} className={cx('acase-pick__item', caseId === c.id && 'is-on')} onClick={() => setCaseId(c.id)}>
                  <img src={c.image} alt="" />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <Field label={type === 'coins' ? 'Количество монет' : type === 'case' ? 'Сколько открытий' : 'Сколько штук'}>
          <span className="ainput">
            {type === 'coins' && <Coin size={18} />}
            <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 9))} />
          </span>
        </Field>
        {type === 'coins' && (
          <div className="achips">
            {[100, 1000, 10000, 100000].map((n) => (
              <button key={n} type="button" className={cx('chip', String(n) === amount && 'is-active')} onClick={() => setAmount(String(n))}>
                +{formatCoins(n)}
              </button>
            ))}
          </div>
        )}
        <div className={cx('arow', 'agive-demo', demo && 'is-on')}>
          <div>
            <p className="arow__title">
              Для демо <DemoTag />
            </p>
            <p className="acard__text">
              {demo
                ? 'Играть можно во всё, кроме батлов, но вывести, разменять или потратить на свой промокод — нет. Всё, что выиграно с этого, тоже демо. Игрок и зрители видят значок демо (колба).'
                : 'Обычная выдача: как свои монеты и брейнроты — выводятся после отыгрыша. Выключай только для настоящих компенсаций.'}
            </p>
          </div>
          <Switch on={demo} onChange={setDemo} label="Для демо" />
        </div>
        {!demo && type !== 'case' && (
          <div className={cx('arow', noWager && 'is-on')}>
            <div>
              <p className="arow__title">Без отыгрыша</p>
              <p className="acard__text">
                {noWager
                  ? 'Можно вывести сразу, не отыгрывая. Только для настоящих компенсаций и призов, выданных вручную.'
                  : `Перед выводом игрок отыграет выданное ×${me.withdrawRules.wagerBonus.toLocaleString('ru-RU')} — как любой бонус.${me.user.isOwner ? '' : ' Выдать без отыгрыша может только владелец.'}`}
              </p>
            </div>
            {me.user.isOwner && <Switch on={noWager} onChange={setNoWager} label="Без отыгрыша" />}
          </div>
        )}
        <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={give.isPending || !user || (type === 'brainrot' && !brainrotId) || (type === 'case' && !caseId)}>
          {demo ? 'Выдать демо' : 'Выдать'}
        </button>
      </form>
    </Card>
  );
}

// ---------- Punish ----------

export function Punish() {
  const [user, setUser] = useState(takePrefilledUser);
  const [kind, setKind] = useState<'ban' | 'freeze'>('ban');
  const [unit, setUnit] = useState<'day' | 'month' | 'year' | 'forever'>('day');
  const [amount, setAmount] = useState('1');
  const [reason, setReason] = useState('');
  // «Книга приговоров» (2026-11-03, the owner: оформить наказания тетрадью): a black notebook that opens; our own
  // design — no anime art, names or lettering.
  const [open, setOpen] = useState(!!user);
  const punish = useAdminAction(
    (body: object) => adminApi<Data<typeof AdminApi.punish>>('/punish', 'POST', body),
    { success: (r) => `${r.user.display}: ${kind === 'ban' ? 'бан' : 'заморозка'} ${untilText(r.until)} — ${notifiedText(r.notified)}` },
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    punish.mutate({ user, kind, unit, amount: Number(amount), reason });
  }

  return (
    <div className={cx('nbook', open && 'is-open')}>
      <button type="button" className="nbook__cover" onClick={() => setOpen(true)} aria-label="Открыть книгу приговоров" tabIndex={open ? -1 : 0}>
        <span className="nbook__title">Книга приговоров</span>
        <span className="nbook__rule" aria-hidden="true" />
        <span className="nbook__hint">впиши имя — и приговор вступит в силу</span>
      </button>
      <div className="nbook__page" aria-hidden={!open}>
      <p className="nbook__heading">Чьё имя вписать</p>
      <form className="aform nbook__form" onSubmit={submit}>
        <UserField value={user} onChange={setUser} />
        <Segmented
          label="Наказание"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'ban', label: '⛔ Бан' },
            { value: 'freeze', label: '❄️ Заморозка' },
          ]}
        />
        <p className="acard__text">
          {kind === 'ban'
            ? 'Игрок не сможет открыть мини-приложение, а в бот придёт сообщение о блокировке.'
            : 'Игрок станет наблюдателем: смотреть можно, а играть, продавать, выводить и активировать промокоды — нет.'}
        </p>
        <div className="aduration">
          {unit !== 'forever' && (
            <span className="ainput ainput--short">
              <input inputMode="numeric" aria-label="Срок" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 4))} />
            </span>
          )}
          <Segmented
            label="Единица срока"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'day', label: 'Дней' },
              { value: 'month', label: 'Мес.' },
              { value: 'year', label: 'Лет' },
              { value: 'forever', label: '∞' },
            ]}
          />
        </div>
        <Field label="Причина (увидит игрок)">
          <span className="ainput">
            <input value={reason} maxLength={200} placeholder="Необязательно" onChange={(e) => setReason(e.target.value)} />
          </span>
        </Field>
        <button type="submit" className="btn btn--danger btn--lg btn--block nbook__sign" disabled={punish.isPending || !user}>
          {kind === 'ban' ? 'Вписать — бан' : 'Вписать — заморозка'}
        </button>
      </form>
      <button type="button" className="nbook__close" onClick={() => setOpen(false)}>
        Закрыть книгу
      </button>
      </div>
    </div>
  );
}

// ---------- Blacklist ----------

type PunishmentRow = Data<typeof AdminApi.punishments>[number];

export function Blacklist() {
  const list = useAdminQuery<PunishmentRow[]>(['punishments'], '/punishments');
  const revoke = useAdminAction((id: number) => adminApi<{ notified: boolean }>(`/punishments/${id}/revoke`, 'POST'), {
    success: (r) => `Снято — ${notifiedText(r.notified)}`,
  });
  const active = (list.data ?? []).filter((p) => p.active);
  const past = (list.data ?? []).filter((p) => !p.active);

  return (
    <>
      <Card title={`Чёрный список · ${active.length}`}>
        {list.isPending && <Empty>Загружаем…</Empty>}
        {!list.isPending && !active.length && <Empty>Сейчас никто не наказан.</Empty>}
        <ul className="alist">
          {active.map((p) => (
            <li key={p.id} className="alist__row">
              <UserLine user={p.user} extra={<span className={cx('pill', p.kind === 'ban' ? 'pill--red' : 'pill--blue')}>{p.kind === 'ban' ? 'Бан' : 'Заморозка'}</span>} />
              <p className="alist__meta">
                {untilText(p.until)} · выдал {p.by ?? '—'} · {formatWhen(p.at)}
                {p.reason && <span className="alist__reason">«{p.reason}»</span>}
              </p>
              <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => revoke.mutate(p.id)} disabled={revoke.isPending}>
                {p.kind === 'ban' ? 'Разблокировать' : 'Разморозить'}
              </ConfirmButton>
            </li>
          ))}
        </ul>
      </Card>
      {past.length > 0 && (
        <Card title="История">
          <ul className="alist alist--compact">
            {past.slice(0, 40).map((p) => (
              <li key={p.id} className="alist__row">
                <UserLine user={p.user} extra={<span className="pill">{p.revokedAt ? 'снято' : 'истекло'}</span>} />
                <p className="alist__meta">
                  {p.kind === 'ban' ? 'Бан' : 'Заморозка'} {untilText(p.until)} · {formatWhen(p.at)}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

// ---------- Users ----------

export function Users() {
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const list = useAdminQuery<UserBrief[]>(['users', q], `/users?q=${encodeURIComponent(q.trim())}`);
  return (
    <Card title="Игроки">
      <span className="ainput ainput--icon">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="@username, имя, ID или публичный ID" aria-label="Поиск игрока" />
      </span>
      <ul className="alist">
        {(list.data ?? []).map((u) => (
          <li key={u.id}>
            <button type="button" className="alist__btn" onClick={() => setOpenId(u.id)}>
              <UserLine
                user={u}
                extra={
                  <span className="auser__balance">
                    {formatCoins(u.balance)} <Coin size={12} />
                  </span>
                }
              />
            </button>
          </li>
        ))}
      </ul>
      {list.data?.length === 0 && <Empty>Никого не нашли.</Empty>}
      <UserSheet id={openId} onClose={() => setOpenId(null)} />
    </Card>
  );
}

/** A partner's chosen referral code (players themselves only get random ones). Old codes keep working. */
function RefCodeField({ userId }: { userId: number }) {
  const [value, setValue] = useState('');
  useEffect(() => setValue(''), [userId]);
  const save = useAdminAction((body: { code: string }) => adminApi<{ code: string }>(`/users/${userId}/ref-code`, 'POST', body), {
    success: (r) => `Код партнёра: ${r.code} — старые ссылки игрока тоже работают`,
  });
  const valid = /^[A-Za-z0-9_]{4,16}$/.test(value);
  return (
    <Field label="Свой реф-код (для партнёров)" hint="4–16 символов: латиница, цифры, _. Игроки сами ставят только случайный код.">
      <span className="ainput">
        <input value={value} maxLength={16} autoCapitalize="characters" spellCheck={false} onChange={(e) => setValue(e.target.value.replace(/[^A-Za-z0-9_]/g, ''))} placeholder="BLOGGER" aria-label="Реф-код партнёра" />
        <button type="button" className="btn btn--primary btn--sm" disabled={!valid || save.isPending} onClick={() => save.mutate({ code: value })}>
          Поставить
        </button>
      </span>
    </Field>
  );
}

/** «Обнулить демо-монеты»: takes the player's demo coins off the balance; own coins stay. */
function ClearDemo({ userId, demo }: { userId: number; demo: number }) {
  const clear = useAdminAction(() => adminApi<{ cleared: number }>(`/users/${userId}/demo/clear`, 'POST'), {
    success: (r) => `Демо-монеты обнулены: −${formatCoins(r.cleared)} B`,
  });
  return (
    <Field label="Демо-монеты" hint="Снимаются только демо-монеты, свои монеты игрока остаются.">
      <span className="ainput">
        <span className="ainput__text">{formatCoins(demo)} B</span>
        <ConfirmButton className="btn btn--ghost btn--sm" disabled={clear.isPending || demo <= 0} onConfirm={() => clear.mutate(undefined)}>
          Обнулить демо
        </ConfirmButton>
      </span>
    </Field>
  );
}

const TWINK_REASON: Record<string, string> = { ref: 'приглашение', ip: 'общая сеть', name: 'одинаковое имя', promo: 'промокоды друг другу' };

/** Twinks (2026-11-22): what the detector found; owners can lift the mark («Не твинк»). */
function TwinkCard({ userId, owner }: { userId: number; owner: boolean }) {
  const info = useQuery({
    queryKey: ['admin', 'twink', userId],
    queryFn: () =>
      adminApi<{ twink_of: string | null; twink_reasons: string[] | null; twink_cleared: boolean; twinks: string } | null>(`/users/${userId}/twink`),
  });
  const clear = useAdminAction((cleared: boolean) => adminApi(`/users/${userId}/twink`, 'POST', { cleared }), {
    success: () => 'Готово',
  });
  const d = info.data;
  if (!d) return null;
  const twinks = Number(d.twinks) || 0;
  if (!d.twink_of && !twinks && !d.twink_cleared) return null;
  return (
    <Field label="Твинки" hint="Связь находит система: нужно 2 признака из 4. У твинка закрыто создание промокодов и активация кодов связанных аккаунтов.">
      <span className="ainput">
        <span className="ainput__text">
          {d.twink_of
            ? `Твинк аккаунта ${d.twink_of} · ${(d.twink_reasons ?? []).map((r: string) => TWINK_REASON[r] ?? r).join(', ')}`
            : d.twink_cleared
              ? 'Владелец снял метку — система больше не трогает'
              : `Основной: связанных твинков ${twinks}`}
        </span>
        {owner && d.twink_of && (
          <ConfirmButton className="btn btn--ghost btn--sm" disabled={clear.isPending} onConfirm={() => clear.mutate(true)}>
            Не твинк
          </ConfirmButton>
        )}
        {owner && d.twink_cleared && (
          <button type="button" className="btn btn--ghost btn--sm" disabled={clear.isPending} onClick={() => clear.mutate(false)}>
            Снова следить
          </button>
        )}
      </span>
    </Field>
  );
}

/** «Сбросить PIN» (owners only): a forgotten PIN — the admin / media sets a new one on the next start. */
function ResetPin({ userId }: { userId: number }) {
  const reset = useAdminAction(() => adminApi(`/users/${userId}/pin/reset`, 'POST'), { success: () => 'PIN сброшен — задаст новый при входе' });
  return (
    <Field label="PIN-код" hint="Для админов и медиа. Сбрось, если человек забыл PIN.">
      <ConfirmButton className="btn btn--ghost btn--sm" disabled={reset.isPending} onConfirm={() => reset.mutate(undefined)}>
        Сбросить PIN
      </ConfirmButton>
    </Field>
  );
}

/** «Снять отыгрыш» (owners only): the player may withdraw at once; the server logs what was left. */
function ClearWager({ userId, left }: { userId: number; left: number }) {
  const clear = useAdminAction(() => adminApi<{ cleared: number }>(`/users/${userId}/wager/clear`, 'POST'), {
    success: (r) => `Отыгрыш снят (было ${formatCoins(r.cleared)} B) — вывод открыт`,
  });
  return (
    <Field label="Отыгрыш" hint="Снимать — только по делу (компенсация, ошибка). Иначе пополнение и бонусы уходят на вывод, не сыграв.">
      <span className="ainput">
        <span className="ainput__text">осталось {formatCoins(left)} B</span>
        <ConfirmButton className="btn btn--ghost btn--sm" disabled={clear.isPending} onConfirm={() => clear.mutate(undefined)}>
          Снять отыгрыш
        </ConfirmButton>
      </span>
    </Field>
  );
}

function UserSheet({ id, onClose }: { id: number | null; onClose: () => void }) {
  const catalog = useCatalog();
  const me = useMe();
  const detail = useAdminQuery<Data<typeof AdminApi.userDetail>>(['user', id], `/users/${id}`, id !== null);
  const [coins, setCoins] = useState('');
  const [selected, setSelected] = useState<number[]>([]);
  // The sheet stays mounted between players: what was typed for one must never be taken from the next.
  useEffect(() => {
    setCoins('');
    setSelected([]);
  }, [id]);
  const take = useAdminAction((body: object) => adminApi<{ coins: number; items: number }>('/take', 'POST', body), {
    success: (r) => `Забрано: ${formatCoins(r.coins)} B и ${r.items} предм.`,
  });
  const d = id ? detail.data : undefined;
  const ref = d ? (d.user.username ? `@${d.user.username}` : String(d.user.id)) : '';

  return (
    <Sheet open={id !== null} onClose={onClose} title="Игрок">
      {!d ? (
        <Empty>Загружаем…</Empty>
      ) : (
        <div className="aform">
          <UserLine user={d.user} extra={d.user.isOwner ? <span className="pill pill--green">Владелец</span> : d.user.isAdmin ? <span className="pill pill--blue">Админ</span> : null} />
          <dl className="adl">
            <div>
              <dt>Баланс</dt>
              <dd>
                {formatCoins(d.user.balance)} B
                {d.user.demoBalance > 0 && (
                  <small className="adl__demo">
                    <DemoTag /> {formatCoins(d.user.demoBalance)} B
                  </small>
                )}
              </dd>
            </div>
            <div>
              <dt>Публичный ID</dt>
              <dd>{d.user.publicId}</dd>
            </div>
            <div>
              <dt>Кейсов / апгрейдов</dt>
              <dd>
                {d.user.stats.cases} / {d.user.stats.upgrades}
              </dd>
            </div>
            <div>
              <dt>Дайс / краш</dt>
              <dd>
                {d.user.stats.dice} / {d.user.stats.crash}
              </dd>
            </div>
            <div>
              <dt>Выведено</dt>
              <dd>{formatCoins(d.user.stats.withdrawn)} B</dd>
            </div>
            <div>
              <dt>Был в сети</dt>
              <dd>{formatWhen(d.user.lastSeen)}</dd>
            </div>
            <div>
              <dt>Пополнено · ранг</dt>
              <dd className="adl__rank">
                {formatCoins(d.user.deposited)} B · <RankBadge rank={RANKS[d.user.rank]!} size={20} /> {RANKS[d.user.rank]!.name}
              </dd>
            </div>
            <div>
              <dt>Отыгрыш</dt>
              <dd>{d.user.wager.left > 0 ? `осталось ${formatCoins(d.user.wager.left)} из ${formatCoins(d.user.wager.total)} B` : 'отыгран — вывод открыт'}</dd>
            </div>
            {d.user.source && (
              <div>
                <dt>Пришёл по ссылке</dt>
                <dd>{d.user.source}</dd>
              </div>
            )}
          </dl>
          {d.user.media && <MediaBadge platform={d.user.media} />}
          <RefCodeField userId={d.user.id} />
          <ClearDemo userId={d.user.id} demo={d.user.demoBalance ?? 0} />
          {me.user.isOwner && d.user.wager.left > 0 && <ClearWager userId={d.user.id} left={d.user.wager.left} />}
          {me.user.isOwner && <ResetPin userId={d.user.id} />}
          <TwinkCard userId={d.user.id} owner={me.user.isOwner} />
          {me.user.isOwner && <AuditBlock key={d.user.id} userId={d.user.id} />}
          <div className="abuttons">
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => {
                prefillUser(ref);
                navigate('admin', 'give');
              }}
            >
              Выдать
            </button>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => {
                prefillUser(ref);
                navigate('admin', 'punish');
              }}
            >
              Наказать
            </button>
          </div>

          <Field label="Забрать монеты" hint={d.user.demoBalance > 0 ? 'Сначала уходят демо-монеты' : undefined}>
            <span className="ainput">
              <Coin size={18} />
              <input inputMode="numeric" value={coins} onChange={(e) => setCoins(e.target.value.replace(/\D/g, '').slice(0, 12))} placeholder="Сколько" />
              <ConfirmButton className="btn btn--ghost btn--sm" disabled={!coins || take.isPending} onConfirm={() => take.mutate({ userId: d.user.id, coins: Number(coins) })}>
                Забрать
              </ConfirmButton>
            </span>
          </Field>

          <div className="afield">
            <span className="afield__label">
              Инвентарь · {d.inventory.length} шт.
              {d.inventory.some((i) => i.demo) && ` · демо ${d.inventory.filter((i) => i.demo).length}`} {selected.length > 0 && `· выбрано ${selected.length}`}
            </span>
            <div className="apick-grid apick-grid--small">
              {d.inventory.map((i) => {
                const b = catalog.byId.get(i.brainrotId);
                if (!b) return null;
                const on = selected.includes(i.id);
                return (
                  <button
                    key={i.id}
                    type="button"
                    className={cx('apick-grid__item', on && 'is-on', i.demo && 'is-demo')}
                    aria-pressed={on}
                    onClick={() => setSelected((s) => (on ? s.filter((x) => x !== i.id) : [...s, i.id]))}
                  >
                    <BrainrotThumb brainrot={b} size={44} />
                    <span className="apick-grid__name">{b.name}</span>
                    {i.demo && <DemoTag corner />}
                  </button>
                );
              })}
            </div>
            {selected.length > 0 && (
              <ConfirmButton
                className="btn btn--danger btn--sm btn--block"
                disabled={take.isPending}
                onConfirm={() => {
                  take.mutate({ userId: d.user.id, itemIds: selected });
                  setSelected([]);
                }}
              >
                Забрать выбранные ({selected.length})
              </ConfirmButton>
            )}
          </div>

          {d.punishments.length > 0 && (
            <div className="afield">
              <span className="afield__label">Наказания</span>
              <ul className="alist alist--compact">
                {d.punishments.map((p) => (
                  <li key={p.id} className="alist__row">
                    <span className={cx('pill', p.active ? (p.kind === 'ban' ? 'pill--red' : 'pill--blue') : '')}>
                      {p.kind === 'ban' ? 'Бан' : 'Заморозка'} {p.active ? 'активен' : 'снят'}
                    </span>
                    <span className="alist__meta">
                      {untilText(p.until)} · {formatWhen(p.at)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Sheet>
  );
}

// ---------- Media ----------

const PLATFORMS: MediaPlatform[] = ['tiktok', 'youtube', 'twitch', 'telegram'];

export function Media() {
  const [user, setUser] = useState('');
  const [platform, setPlatform] = useState<MediaPlatform>('tiktok');
  const list = useAdminQuery<UserBrief[]>(['media'], '/media');
  const grant = useAdminAction((body: object) => adminApi<Data<typeof AdminApi.setMedia>>('/media', 'POST', body), {
    success: (r) => `${r.user.display} теперь Партнёр — ${notifiedText(r.notified)}`,
  });
  const remove = useAdminAction((id: number) => adminApi(`/media/${id}`, 'DELETE'), { success: 'Статус партнёра снят' });
  const me = useMe();
  const extra = useAdminQuery<{ coins: Record<number, { mc: number; active: number; deposits: number }>; chat: string | null }>(['media-extra'], '/media/extra');
  const coins = useAdminAction((v: { id: number; amount?: number; reset?: boolean }) => adminApi<{ balance: number }>(`/media/${v.id}/coins`, 'POST', v), {
    success: (r) => `Готово, баланс ${r.balance} MC`,
  });
  const setLevel = useAdminAction((v: { id: number; level: number }) => adminApi<{ level: number; name: string }>(`/media/${v.id}/level`, 'POST', { level: v.level }), {
    success: (r) => `Уровень медиа: ${r.level} · ${r.name}`,
  });

  return (
    <>
      <Card title="Медиа-партнёры">
        <p className="acard__text">Партнёр получает в профиле значок «Партнёр» с логотипом площадки и «Медиа-панель». Уровень 1–4 растёт сам от его аудитории (друзья с пополнением и их пополнения); здесь его можно выставить вручную.</p>
        <form
          className="aform"
          onSubmit={(e) => {
            e.preventDefault();
            grant.mutate({ user, platform });
          }}
        >
          <UserField value={user} onChange={setUser} />
          <Segmented
            label="Площадка"
            value={platform}
            onChange={setPlatform}
            options={PLATFORMS.map((p) => ({
              value: p,
              label: (
                <>
                  <PlatformLogo platform={p} /> {PLATFORM_LABEL[p]}
                </>
              ),
            }))}
          />
          <div className="apreview">
            <span className="afield__label">Так будет в профиле</span>
            <MediaBadge platform={platform} />
          </div>
          <button type="submit" className="btn btn--primary btn--block" disabled={!user || grant.isPending}>
            Выдать статус «Партнёр»
          </button>
        </form>
      </Card>
      <Card title={`Партнёры · ${list.data?.length ?? 0}`}>
        {list.data?.length === 0 && <Empty>Партнёров пока нет.</Empty>}
        <ul className="alist">
          {(list.data ?? []).map((u) => (
            <li key={u.id} className="alist__row">
              <UserLine user={u} extra={u.media && <MediaBadge platform={u.media} />} />
              <select
                className="aselect"
                aria-label="Уровень медиа"
                value={u.mediaLevel ?? 1}
                disabled={setLevel.isPending}
                onChange={(e) => setLevel.mutate({ id: u.id, level: Number(e.target.value) })}
              >
                {MEDIA_LEVELS.map((l) => (
                  <option key={l.level} value={l.level}>
                    Ур. {l.level} · {l.name}
                  </option>
                ))}
              </select>
              {me.user.isOwner && (
                <span className="abtns">
                  <span className="pill" title="Медиа-койны · друзей с пополнением · их пополнения">
                    {extra.data?.coins[u.id]?.mc ?? 0} MC · 👥 {extra.data?.coins[u.id]?.active ?? 0} · {Math.round(extra.data?.coins[u.id]?.deposits ?? 0)} B
                  </span>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => { const v = prompt('Сколько медиа-койнов дать (минус — забрать)?', '50'); if (v && Number(v)) coins.mutate({ id: u.id, amount: Number(v) }); }}>
                    ± MC
                  </button>
                  <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => coins.mutate({ id: u.id, reset: true })}>
                    Обнулить MC
                  </ConfirmButton>
                </span>
              )}
              <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => remove.mutate(u.id)}>
                Снять
              </ConfirmButton>
            </li>
          ))}
        </ul>
      </Card>
      <PromoRequestsAdmin />
      <MerchantAdmin />
      <MerchantConfigs />
      <MediaChatAdmin current={extra.data?.chat ?? null} />
      <MediaChannelsAdmin />
    </>
  );
}

type MC = Data<typeof MediaChannelsApi.adminMediaChannels>;

/** Linked channels (confirm TikTok / no-key ones) and videos waiting for a reward. */
function MediaChannelsAdmin() {
  const data = useAdminQuery<MC>(['media-channels'], '/media/channels');
  const chan = useAdminAction((v: { id: number; action: 'approve' | 'reject' }) => adminApi(`/media/channels/${v.id}`, 'POST', { action: v.action }), { success: 'Готово' });
  const vid = useAdminAction((v: { id: number; action: 'approve' | 'reject'; tickets?: number; coins?: number }) => adminApi(`/media/videos/${v.id}`, 'POST', v), {
    success: 'Решение сохранено, медиа получил сообщение',
  });
  const d = data.data;
  const fmt = (x: number | null) => (x === null ? '—' : new Intl.NumberFormat('ru-RU').format(x));
  return (
    <>
      <Card title={`Каналы медиа · ${d?.channels.length ?? 0}`}>
        <p className="acard__text">
          Медиа добавляет ссылку и вставляет код в описание канала. YouTube {d?.keys.youtube ? '✅ проверяется сам' : '⚠️ нет YOUTUBE_API_KEY — подтверждаешь ты'}, Twitch{' '}
          {d?.keys.twitch ? '✅ проверяется сам' : '⚠️ нет TWITCH_CLIENT_ID/SECRET — подтверждаешь ты'}, TikTok — всегда ты: открой канал и найди код в описании.
        </p>
        {d?.channels.length === 0 && <Empty>Каналов пока нет.</Empty>}
        <ul className="alist">
          {(d?.channels ?? []).map((c) => (
            <li key={c.id} className="alist__row">
              <span>
                <b>{c.title ?? c.handle}</b> · {c.platform} · {c.who}
                <br />
                <small>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.url}
                  </a>{' '}
                  · код <code>{c.code}</code> · {c.status === 'verified' ? `✅ ${fmt(c.subscribers)} подписчиков${c.live ? ' · 🔴 в эфире' : ''}` : c.status === 'review' ? '⏳ ждёт тебя' : '… ждёт код'}
                </small>
              </span>
              {c.status !== 'verified' && (
                <button type="button" className="btn btn--primary btn--sm" disabled={chan.isPending} onClick={() => chan.mutate({ id: c.id, action: 'approve' })}>
                  Подтвердить
                </button>
              )}
              <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => chan.mutate({ id: c.id, action: 'reject' })}>
                Отклонить
              </ConfirmButton>
            </li>
          ))}
        </ul>
      </Card>
      <Card title={`Итоги · на проверке ${(d?.videos ?? []).filter((x) => x.status === 'pending').length}`}>
        <p className="acard__text">
          Медиа кидают ссылки на ролики и стримы. Тут их цифры: просмотры (YouTube/Twitch с ключом), сколько людей пришло по ссылке медиа за 3 дня после, сколько из них
          пополнили и на сколько. «Рекомендуем» — подсказка, сумму решаешь ты. Засчитывай только со ссылкой на бота и пометкой «реклама».
        </p>
        {d?.videos.length === 0 && <Empty>Пока ничего не сдали.</Empty>}
        <ul className="alist">
          {(d?.videos ?? []).map((x) => (
            <ReviewRow key={x.id} x={x} busy={vid.isPending} onDecide={(body) => vid.mutate({ id: x.id, ...body })} />
          ))}
        </ul>
      </Card>
    </>
  );
}

function ReviewRow({ x, busy, onDecide }: { x: MC['videos'][number]; busy: boolean; onDecide: (b: { action: 'approve' | 'reject'; mc?: number }) => void }) {
  const [mc, setMc] = useState(String(x.suggested));
  const fmt = (v: number | null) => (v === null ? '—' : new Intl.NumberFormat('ru-RU').format(v));
  return (
    <li className="alist__row areview">
      <span>
        <b>{x.kind === 'stream' ? '🔴 Стрим' : '🎬 Ролик'}</b> · {x.who}
        <br />
        <a href={x.url} target="_blank" rel="noopener noreferrer">
          {x.title ?? x.url}
        </a>
        {x.note && (
          <>
            <br />
            <small>«{x.note}»</small>
          </>
        )}
        <br />
        <small>
          👁 {fmt(x.views)} · пришли {x.joined} · пополнили {x.active} на {fmt(x.deposits)} B ·{' '}
          {x.status === 'pending' ? `рекомендуем ${x.suggested} MC` : x.status === 'approved' ? `✅ ${x.mc} MC` : '❌ отклонено'}
        </small>
      </span>
      {x.status === 'pending' && (
        <span className="abtns">
          <input className="ainput ainput--sm" inputMode="numeric" value={mc} onChange={(e) => setMc(e.target.value.replace(/\D/g, ''))} aria-label="Медиа-койны" />
          <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => onDecide({ action: 'approve', mc: Number(mc) || 0 })}>
            Засчитать {Number(mc) || 0} MC
          </button>
          <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => onDecide({ action: 'reject' })}>
            Отклонить
          </ConfirmButton>
        </span>
      )}
    </li>
  );
}

type MerchantRow = Data<typeof MediaCoinsApi.adminMerchant>[number];

/** Owner: the Media Merchant's stock — any brainrot, a price in MC, a limited or unlimited count. */
function MerchantAdmin() {
  const me = useMe();
  const list = useAdminQuery<MerchantRow[]>(['media-merchant'], '/media/merchant', me.user.isOwner);
  const [brainrot, setBrainrot] = useState<string | null>(null);
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const save = useAdminAction((body: object) => adminApi('/media/merchant', 'POST', body), { success: 'Мерчант обновлён' });
  const remove = useAdminAction((id: number) => adminApi(`/media/merchant/${id}`, 'DELETE'), { success: 'Убрано из мерчанта' });
  if (!me.user.isOwner) return null;
  return (
    <Card title={`Медиа-мерчант · ${(list.data ?? []).filter((x) => x.active).length}`}>
      <p className="acard__text">Товары видят и покупают медиа за медиа-койны. Брейнроты настоящие (с отыгрышем, как любой бонус). Количество пустое — бесконечно.</p>
      <form
        className="aform"
        onSubmit={(e) => {
          e.preventDefault();
          if (brainrot) save.mutate({ brainrotId: brainrot, price: Number(price), stock: stock === '' ? null : Number(stock) }, { onSuccess: () => { setPrice(''); setStock(''); } });
        }}
      >
        <BrainrotPicker value={brainrot} onChange={setBrainrot} />
        <label className="afield">
          <span className="afield__label">Цена, MC</span>
          <input className="ainput" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="afield">
          <span className="afield__label">Количество (пусто = ∞)</span>
          <input className="ainput" inputMode="numeric" value={stock} onChange={(e) => setStock(e.target.value.replace(/\D/g, ''))} />
        </label>
        <button type="submit" className="btn btn--primary btn--block" disabled={!brainrot || !(Number(price) > 0) || save.isPending}>
          Добавить в мерчант
        </button>
      </form>
      <ul className="alist">
        {(list.data ?? []).map((it) => (
          <li key={it.id} className={cx('alist__row', !it.active && 'is-off')}>
            <span>
              <b>{it.name}</b> · {it.price} MC · {it.stock === null ? '∞' : `${Math.max(0, it.stock - it.sold)} из ${it.stock}`} · продано {it.sold}
              {!it.active && ' · убран'}
            </span>
            {it.active && (
              <span className="abtns">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => { const v = prompt('Добавить штук (пусто = сделать бесконечным)', ''); if (v === null) return; save.mutate({ id: it.id, price: it.price, stock: v.trim() === '' ? null : (it.stock ?? it.sold) + Number(v), active: true }); }}>
                  Пополнить
                </button>
                <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => remove.mutate(it.id)}>
                  Убрать
                </ConfirmButton>
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

type PromoReq = Data<typeof MediaPromoApi.adminPromoRequests>[number];

/** Owner: media partners' promo-code requests (also answered with the bot's buttons). */
function PromoRequestsAdmin() {
  const me = useMe();
  const catalog = useCatalog();
  const list = useAdminQuery<PromoReq[]>(['media-promos'], '/media/promos', me.user.isOwner);
  const act = useAdminAction((v: { id: number; action: 'approve' | 'reject' }) => adminApi<{ message: string }>(`/media/promos/${v.id}`, 'POST', { action: v.action }), {
    success: (r) => r.message,
  });
  if (!me.user.isOwner) return null;
  return (
    <Card title={`Заявки на промокоды · ${(list.data ?? []).filter((x) => x.status === 'pending').length}`}>
      {list.data?.length === 0 && <Empty>Заявок пока нет.</Empty>}
      <ul className="alist">
        {(list.data ?? []).map((x) => (
          <li key={x.id} className="alist__row">
            <span>
              <code>{x.code}</code> · {x.who}
              <br />
              <small>
                {x.maxUses} активаций × {x.rewardType === 'coins' ? `${x.amount} B` : (catalog.byId.get(x.brainrotId ?? '')?.name ?? x.brainrotId)}
                {x.note ? ` · «${x.note}»` : ''} · {x.status === 'pending' ? '⏳ ждёт' : x.status === 'approved' ? '✅ одобрен' : '❌ отклонён'}
              </small>
            </span>
            {x.status === 'pending' && (
              <span className="abtns">
                <button type="button" className="btn btn--primary btn--sm" disabled={act.isPending} onClick={() => act.mutate({ id: x.id, action: 'approve' })}>
                  Одобрить
                </button>
                <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => act.mutate({ id: x.id, action: 'reject' })}>
                  Отклонить
                </ConfirmButton>
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

type MerchantCfg = Data<typeof MediaCoinsApi.adminMerchantConfigs>;

/** Owner: close/open the merchant and save/load its stock as named configs. */
function MerchantConfigs() {
  const me = useMe();
  const data = useAdminQuery<MerchantCfg>(['media-merchant-configs'], '/media/merchant/configs', me.user.isOwner);
  const [name, setName] = useState('');
  const hide = useAdminAction((hidden: boolean) => adminApi('/media/merchant/hide', 'POST', { hidden }), { success: 'Готово' });
  const save = useAdminAction((n: string) => adminApi<{ count: number }>('/media/merchant/configs', 'POST', { name: n }), { success: (r) => `Сохранено товаров: ${r.count}` });
  const load = useAdminAction((id: number) => adminApi<{ loaded: number; skipped: number }>(`/media/merchant/configs/${id}/load`, 'POST'), {
    success: (r) => `Загружено ${r.loaded}${r.skipped ? `, пропущено ${r.skipped} (брейнроты удалены)` : ''}`,
  });
  const del = useAdminAction((id: number) => adminApi(`/media/merchant/configs/${id}`, 'DELETE'), { success: 'Конфиг удалён' });
  if (!me.user.isOwner) return null;
  const hidden = data.data?.hidden ?? false;
  return (
    <Card title="Мерчант: показ и конфиги">
      <div className="arow">
        <span>{hidden ? '🙈 Мерчант скрыт — медиа его не видят, товары сохранены' : '👀 Мерчант открыт'}</span>
        <button type="button" className="btn btn--ghost btn--sm" disabled={hide.isPending} onClick={() => hide.mutate(!hidden)}>
          {hidden ? 'Показать' : 'Скрыть'}
        </button>
      </div>
      <form className="aform" onSubmit={(e) => { e.preventDefault(); save.mutate(name.trim(), { onSuccess: () => setName('') }); }}>
        <input className="ainput" placeholder="Название конфига, например «Суббота 08.11»" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--block" disabled={!name.trim() || save.isPending}>
          Сохранить текущий ассортимент
        </button>
      </form>
      <ul className="alist">
        {(data.data?.configs ?? []).map((c) => (
          <li key={c.id} className="alist__row">
            <span>
              <b>{c.name}</b> · {c.count} товаров · {new Date(c.at).toLocaleString('ru-RU')}
            </span>
            <span className="abtns">
              <ConfirmButton className="btn btn--primary btn--sm" onConfirm={() => load.mutate(c.id)}>
                Загрузить
              </ConfirmButton>
              <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => del.mutate(c.id)}>
                Удалить
              </ConfirmButton>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** Owner: the staff chat link shown in every media panel. */
function MediaChatAdmin({ current }: { current: string | null }) {
  const me = useMe();
  const [url, setUrl] = useState<string | null>(null);
  const save = useAdminAction((u: string) => adminApi('/media/chat', 'POST', { url: u }), { success: 'Ссылка на чат сохранена' });
  if (!me.user.isOwner) return null;
  const value = url ?? current ?? '';
  return (
    <Card title="Чат персонала для медиа">
      <form className="aform" onSubmit={(e) => { e.preventDefault(); save.mutate(value.trim()); }}>
        <input className="ainput" placeholder="https://t.me/+…" value={value} onChange={(e) => setUrl(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--block" disabled={save.isPending}>
          Сохранить
        </button>
      </form>
    </Card>
  );
}

// ---------- Admins ----------

export function Admins() {
  const me = useMe();
  const [user, setUser] = useState('');
  const list = useAdminQuery<Data<typeof AdminApi.admins>>(['admins'], '/admins');
  const add = useAdminAction((body: object) => adminApi<Data<typeof AdminApi.addAdmin>>('/admins', 'POST', body), {
    success: (r) => `${r.user.display} теперь админ — ${notifiedText(r.notified)}`,
  });
  const remove = useAdminAction((id: number) => adminApi(`/admins/${id}`, 'DELETE'), { success: 'Админ снят' });

  return (
    <>
      <Card title="Владельцы">
        <p className="acard__text">Владельцев нельзя снять, забанить или заморозить.</p>
        <ul className="alist">
          {(list.data?.owners ?? []).map((o) => (
            <li key={o.id} className="alist__row">
              {'publicId' in o ? <UserLine user={o} extra={<span className="pill pill--green">Владелец</span>} /> : <span className="auser__name">{o.display} — ещё не заходил</span>}
            </li>
          ))}
        </ul>
      </Card>
      <Card title={`Админы · ${list.data?.admins.length ?? 0}`}>
        {list.data?.admins.length === 0 && <Empty>Других админов нет.</Empty>}
        <ul className="alist">
          {(list.data?.admins ?? []).map((a) => (
            <li key={a.id} className="alist__row">
              <UserLine user={a} />
              {me.user.isOwner && (
                <ConfirmButton className="btn btn--ghost btn--sm" onConfirm={() => remove.mutate(a.id)}>
                  Снять
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
        {me.user.isOwner ? (
          <form
            className="aform"
            onSubmit={(e) => {
              e.preventDefault();
              add.mutate({ user });
              setUser('');
            }}
          >
            <UserField value={user} onChange={setUser} label="Новый админ" />
            <button type="submit" className="btn btn--primary btn--block" disabled={!user || add.isPending}>
              Выдать админку
            </button>
          </form>
        ) : (
          <p className="acard__text">Добавлять и снимать админов могут только владельцы.</p>
        )}
      </Card>
    </>
  );
}
