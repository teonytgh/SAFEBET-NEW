import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { Tabs } from '../components/Tabs';
import { MediaBadge } from '../components/MediaBadge';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog } from '../api/queries';
import type { mediaReport } from '../../server/media';
import { PARTNER_DEPOSIT_PERCENT } from '../../shared/bonuses';
import { CHANNEL_PLATFORM_NAME } from '../../shared/mediaChannels';
import { McIcon, MediaMerchant } from '../components/MediaMerchant';
import { openLink } from '../lib/telegram';
import { api as rawApi } from '../api/client';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { share } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/media.css';

type Report = Awaited<ReturnType<typeof mediaReport>>;
type Tab = 'overview' | 'league' | 'channels' | 'promo' | 'gifts' | 'audience';

const DAY = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' });
const WHEN = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function copy(text: string, what: string) {
  void navigator.clipboard?.writeText(text).then(
    () => {
      sfx.tap();
      toast(`${what} скопирован`, 'success');
    },
    () => toast('Не удалось скопировать', 'error'),
  );
}

/** «Медиа-панель»: a media partner's own overview — what they got, what they did, what their audience brought. */
export function Media() {
  const report = useQuery({ queryKey: ['media'], queryFn: () => api<Report>('/api/media'), staleTime: 15_000 });
  const [tab, setTab] = useState<Tab>('overview');
  const r = report.data;
  return (
    <section className="media gmedia" aria-labelledby="media-title">
      <a className="back-link" href={routeHref('profile')}>
        <Icon name="chevronRight" size={18} className="back-link__icon" /> Профиль
      </a>
      <h1 id="media-title" className="page-title">
        Медиа-панель {r?.platform && <MediaBadge platform={r.platform} />}
      </h1>
      {!r ? (
        <p className="hint">{report.isError ? errorMessage(report.error) : 'Загружаем…'}</p>
      ) : (
        <>
          <Kpis r={r} />
          {r.mc && <Wallet r={r} />}
          {r.media.level > 0 ? <Levels r={r} /> : <p className="hint">Ты видишь панель как админ. Уровни, каналы и демо открываются после выдачи статуса медиа.</p>}
          <Tabs<Tab>
            label="Разделы медиа-панели"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'overview', label: 'Обзор' },
              { value: 'league', label: 'Рейтинг' },
              ...(r.kind === 'video' ? [{ value: 'channels' as Tab, label: `Каналы${r.channels.length ? ` · ${r.channels.length}` : ''}` }] : []),
              { value: 'promo', label: 'Промокод' },
              { value: 'gifts', label: `Получено${r.gifts.length ? ` · ${r.gifts.length}` : ''}` },
              { value: 'audience', label: `Аудитория${r.friends.count ? ` · ${r.friends.count}` : ''}` },
            ]}
          />
          <div className="refs__panel" key={tab}>
            {tab === 'overview' && <Overview r={r} />}
            {tab === 'league' && <League />}
            {tab === 'channels' && <Channels r={r} />}
            {tab === 'gifts' && <Gifts r={r} />}
            {tab === 'audience' && <Audience r={r} />}
            {tab === 'promo' && <PromoRequest r={r} />}
          </div>
        </>
      )}
    </section>
  );
}

function Kpis({ r }: { r: Report }) {
  const tiles: [string, number, boolean, string?][] = [
    ['Друзей', r.refs.invited, false, `с пополнением: ${r.refs.active}`],
    ['Они пополнили', r.refs.deposits, true],
    ['Твой доход', r.refs.earned, true, `${r.refs.percent}% от проигрышей друзей`],
    ['Переходы', r.refs.clicks, false],
  ];
  return (
    <div className="refs-stats media-kpis" data-private="money">
      {tiles.map(([label, value, coins, note]) => (
        <div key={label} className="refs-stat">
          <span>{label}</span>
          <strong>
            {formatCoins(value)}
            {coins && <Coin size={16} />}
          </strong>
          {note && <small>{note}</small>}
        </div>
      ))}
    </div>
  );
}

function Overview({ r }: { r: Report }) {
  const max = Math.max(1, ...r.days.map((d) => d.deposits));
  const post = `🔥 Играю в BrainrotCrash — кейсы, апгрейды и розыгрыши брейнротов.\n🎁 Залетай по моей ссылке — бесплатный кейс каждые 12 часов, а с кодом ${r.refs.code} при пополнении звёздами +${PARTNER_DEPOSIT_PERCENT}%.\n👉 ${r.refs.link}`;
  return (
    <>
      <div className="media-link">
        <span className="refs-link__label">Твоя ссылка и код</span>
        <div className="refs-link__row">
          <code className="refs-link__url">{r.refs.link.replace('https://', '')}</code>
          <button type="button" className="icon-btn" aria-label="Скопировать ссылку" onClick={() => copy(r.refs.link, 'Ссылка')}>
            <Icon name="copy" size={18} />
          </button>
        </div>
        <div className="refs-link__row">
          <code className="refs-link__code">{r.refs.code}</code>
          <button type="button" className="icon-btn" aria-label="Скопировать код" onClick={() => copy(r.refs.code, 'Код')}>
            <Icon name="copy" size={18} />
          </button>
        </div>
      </div>

      <h2 className="section-title">Пополнения аудитории · 14 дней</h2>
      <ol className="media-chart" aria-label="Пополнения приглашённых по дням">
        {r.days.map((d) => (
          <li key={d.day} title={`${DAY.format(new Date(d.day))}: +${d.joined} друзей, пополнили ${formatCoins(d.deposits)} B, тебе ${formatCoins(d.earned)} B`}>
            <span className="media-chart__bar" style={{ transform: `scaleY(${Math.max(0.03, d.deposits / max)})` }} />
            <small>{new Date(d.day).getDate()}</small>
            {d.joined > 0 && <b className="media-chart__joined">+{d.joined}</b>}
          </li>
        ))}
      </ol>
      <p className="hint">Столбик — сколько пополнили твои друзья за день, «+N» — сколько новых пришло по ссылке.</p>

      <h2 className="section-title">Готовый пост</h2>
      <div className="media-post">
        <pre>{post}</pre>
        <div className="media-post__actions">
          <button type="button" className="btn btn--ghost" onClick={() => copy(post, 'Текст')}>
            <Icon name="copy" size={16} /> Скопировать
          </button>
          <button type="button" className="btn btn--primary" onClick={() => share(post.replace(`\n👉 ${r.refs.link}`, ''), r.refs.link)}>
            <Icon name="arrowRight" size={16} /> Поделиться
          </button>
        </div>
      </div>

    </>
  );
}


function giftText(g: Report['gifts'][number], names: (id: string) => string): string {
  const d = g.details as { amount?: number; brainrotId?: string; id?: string; count?: number; demo?: boolean };
  const demo = d.demo ? ' (демо)' : '';
  if (g.action === 'give_coins') return `${formatCoins(d.amount ?? 0)} B монетами${demo}`;
  if (g.action === 'give_brainrot') return `${names(d.brainrotId ?? '')}${(d.count ?? 1) > 1 ? ` ×${d.count}` : ''}${demo}`;
  if (g.action === 'give_case') return `Открытие кейса${(d.count ?? 1) > 1 ? ` ×${d.count}` : ''}${demo}`;
  if (g.action === 'wager_clear') return 'Сняли отыгрыш';
  return g.action;
}

function Gifts({ r }: { r: Report }) {
  const catalog = useCatalog();
  if (!r.gifts.length) return <p className="hint">От администрации пока ничего не приходило.</p>;
  return (
    <ul className="media-list">
      {r.gifts.map((g, i) => (
        <li key={i}>
          <span>{giftText(g, (id) => catalog.byId.get(id)?.name ?? id)}</span>
          <small>
            от {g.admin} · {g.at ? WHEN.format(g.at) : ''}
          </small>
          <Icon name={g.action === 'give_case' ? 'box' : 'gift'} size={16} />
        </li>
      ))}
    </ul>
  );
}

function Audience({ r }: { r: Report }) {
  return (
    <>
      <div className="refs-stats">
        <div className="refs-stat">
          <span>Пришли</span>
          <strong>{r.friends.count}</strong>
        </div>
        <div className="refs-stat">
          <span>Пополнили</span>
          <strong>{r.friends.deposited}</strong>
        </div>
        <div className={cx('refs-stat', r.friends.empty > r.friends.count / 2 && 'refs-stat--warn')}>
          <span>Пустые</span>
          <strong>{r.friends.empty}</strong>
          <small>не играли и не пополняли</small>
        </div>
      </div>
      {r.friends.list.length === 0 ? (
        <p className="hint">По твоей ссылке пока никто не пришёл.</p>
      ) : (
        <ul className="media-list">
          {r.friends.list.map((f, i) => (
            <li key={i}>
              <span>{f.name}</span>
              <small>{f.at ? DAY.format(f.at) : ''} · сыграл {formatCoins(f.staked)}</small>
              <b>
                {formatCoins(f.deposited)} <Coin size={13} />
              </b>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}


async function run<T>(path: string, body: unknown, done: (r: T) => string) {
  try {
    const r = await act<T>(path, body);
    setMe(r.me);
    sfx.coin();
    toast(done(r.result), 'success');
    await queryClient.invalidateQueries({ queryKey: ['media'] });
  } catch (err) {
    sfx.error();
    toast(errorMessage(err), 'error');
  }
}

/** The 4 media levels: progress to the next one, what each opens, the one-time rewards and the demo tools. */
function Levels({ r }: { r: Report }) {
  const m = r.media;
  const levels = r.levels;
  const next = levels[m.level];
  const tasks = (l: (typeof levels)[number]) => [
    `друзей с пополнением ${Math.min(m.active, l.needActive)}/${l.needActive}`,
    `их пополнения ${formatCoins(Math.min(m.netDeposits, l.needDeposits))}/${formatCoins(l.needDeposits)} B`,
    ...(l.needApproved ? [`засчитанных роликов/стримов ${Math.min(m.approved, l.needApproved)}/${l.needApproved}`] : []),
  ];
  const [busy, setBusy] = useState(false);
  const go = (fn: () => Promise<void>) => async () => {
    setBusy(true);
    await fn();
    setBusy(false);
  };
  return (
    <section className="mlevels" aria-label="Уровни медиа">
      <header className="mlevels__head">
        <span className="mlevels__badge">{m.level}</span>
        <span>
          <b>Уровень {m.level} · {levels[m.level - 1]!.name}</b>
          {next ? (
            <small>До «{next.name}»: {tasks(next).join(' · ')}</small>
          ) : (
            <small>Максимальный уровень</small>
          )}
        </span>
      </header>
      {next && (
        <div className="mlevels__bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.min(1, m.active / Math.max(1, next.needActive), m.netDeposits / Math.max(1, next.needDeposits), next.needApproved ? m.approved / next.needApproved : 1)})` }} />
        </div>
      )}
      <ol className="mlevels__list">
        {levels.map((l) => {
          const open = l.level <= m.level;
          const claimed = m.claimed.includes(l.level);
          return (
            <li key={l.level} className={cx('mlevel', open && 'is-open', l.level === m.level && 'is-current')}>
              <div className="mlevel__top">
                <b>
                  {l.level}. {l.name}
                </b>
                {open ? (
                  claimed || !l.rewardMc ? (
                    <span className="pill">{l.rewardMc ? 'Награда получена' : 'Открыт'}</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={busy}
                      onClick={go(() => run<{ mc: number }>('/api/media/claim', { level: l.level }, (x) => `+${x.mc} медиа-койнов`))}
                    >
                      Забрать {l.rewardMc} MC
                    </button>
                  )
                ) : (
                  <span className="mlevel__lock">
                    <Icon name="lock" size={14} /> задания
                  </span>
                )}
              </div>
              {!open && <p className="mlevel__tasks">{tasks(l).join(' · ')}</p>}
              <ul>
                {l.perks.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {m.level >= 2 && r.kind === 'video' && <DemoTools r={r} busy={busy} go={go} />}
      <p className="hint">
        Награды уровней — в медиа-койнах. Демо нельзя вывести; если показываешь демо в видео — подпиши, что это демо.
      </p>
    </section>
  );
}

function DemoTools({ r, busy, go }: { r: Report; busy: boolean; go: (fn: () => Promise<void>) => () => Promise<void> }) {
  const catalog = useCatalog();
  const m = r.media;
  const [q, setQ] = useState('');
  const [amount, setAmount] = useState('');
  const list = useMemo(
    () =>
      catalog.active
        .filter((b) => b.price <= m.demoBrainrotMax && (!q || b.name.toLowerCase().includes(q.toLowerCase())))
        .sort((a, b) => b.price - a.price)
        .slice(0, 24),
    [catalog.active, m.demoBrainrotMax, q],
  );
  const room = Math.max(0, m.demoCoinsMax - m.demoBalance);
  return (
    <div className="mdemo">
      <h3 className="section-title">Демо для контента</h3>
      {m.level >= 3 && (
        <div className="mdemo__coins">
          <span>
            Демо-баланс: <b>{formatCoins(m.demoBalance)}</b> / {formatCoins(m.demoCoinsMax)} B
          </span>
          <div className="mdemo__row">
            <input inputMode="decimal" placeholder={`до ${formatCoins(room)}`} value={amount} onChange={(e) => setAmount(e.target.value)} />
            <button type="button" className="btn btn--ghost btn--sm" disabled={busy || room <= 0} onClick={() => setAmount(String(room))}>
              Макс
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              disabled={busy || !(Number(amount.replace(',', '.')) > 0)}
              onClick={go(() => run<{ amount: number }>('/api/media/demo-coins', { amount: Number(amount.replace(',', '.')) }, (x) => `+${formatCoins(x.amount)} B демо`).then(() => setAmount('')))}
            >
              Выдать
            </button>
          </div>
        </div>
      )}
      <span className="mdemo__hint">
        Демо-брейнроты до {formatCoins(m.demoBrainrotMax)} B · осталось сегодня: {m.demoBrainrotsLeft}
      </span>
      <input className="mdemo__search" placeholder="Поиск брейнрота" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="mdemo__grid">
        {list.map((b) => (
          <button
            key={b.id}
            type="button"
            className="mdemo__item"
            disabled={busy || m.demoBrainrotsLeft <= 0}
            onClick={go(() => run<{ name: string }>('/api/media/demo-brainrot', { brainrotId: b.id }, (x) => `${x.name} (демо) — в инвентаре`))}
          >
            <img src={b.image} alt="" />
            <span>{b.name}</span>
            <small>
              {formatCoins(b.price)} <Coin size={11} />
            </small>
          </button>
        ))}
      </div>
    </div>
  );
}

const STATUS: Record<string, string> = { pending: 'ждёт код', review: 'проверяет админ', verified: 'подтверждён' };
const VSTATUS: Record<string, string> = { pending: 'на проверке', approved: 'засчитан', rejected: 'не засчитан', none: '' };
const n = (x: number | null) => (x === null ? '—' : new Intl.NumberFormat('ru-RU', { notation: x >= 10_000 ? 'compact' : 'standard' }).format(x));

async function call(path: string, method: string, body: unknown, ok: string) {
  try {
    await rawApi(path, { method, body });
    sfx.coin();
    toast(ok, 'success');
  } catch (err) {
    sfx.error();
    toast(errorMessage(err), 'error');
  }
  await queryClient.invalidateQueries({ queryKey: ['media'] });
}

/** Linked channels: link by a code in the description, stats, live status; videos for a reward. */
function Channels({ r }: { r: Report }) {
  const [url, setUrl] = useState('');
  const [video, setVideo] = useState('');
  const [vkind, setVkind] = useState<'video' | 'stream'>('video');
  const [busy, setBusy] = useState(false);
  const go = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };
  return (
    <>
      <p className="hint">
        Привяжи YouTube, Twitch или TikTok: мы покажем статистику канала и поставим плашку «В эфире» у всех игроков, пока ты стримишь.
      </p>
      <form
        className="media-form"
        onSubmit={(e) => {
          e.preventDefault();
          void go(() => call('/api/media/channels', 'POST', { url }, 'Канал добавлен — добавь код в описание').then(() => setUrl('')));
        }}
      >
        <input placeholder="Ссылка на канал: youtube.com/@… · twitch.tv/… · tiktok.com/@…" value={url} onChange={(e) => setUrl(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy || url.trim().length < 5}>
          Привязать
        </button>
      </form>
      <ul className="mchan-list">
        {r.channels.map((c) => (
          <li key={c.id} className={cx('mchan', c.status === 'verified' && 'is-ok')}>
            <div className="mchan__head">
              {c.avatar ? <img src={c.avatar} alt="" /> : <span className="mchan__ph">{CHANNEL_PLATFORM_NAME[c.platform][0]}</span>}
              <span>
                <b>{c.title ?? c.handle}</b>
                <small>
                  {CHANNEL_PLATFORM_NAME[c.platform]} · {STATUS[c.status]}
                  {c.live && <em className="mchan__live"> · В ЭФИРЕ</em>}
                </small>
              </span>
              <button type="button" className="icon-btn" aria-label="Отвязать" disabled={busy} onClick={() => void go(() => call(`/api/media/channels/${c.id}`, 'DELETE', undefined, 'Канал отвязан'))}>
                <Icon name="close" size={16} />
              </button>
            </div>
            {c.status === 'verified' ? (
              <div className="mchan__stats">
                <span>
                  <b>{n(c.subscribers)}</b> подписчиков
                </span>
                {c.views !== null && (
                  <span>
                    <b>{n(c.views)}</b> просмотров
                  </span>
                )}
                {c.videos !== null && (
                  <span>
                    <b>{n(c.videos)}</b> видео
                  </span>
                )}
              </div>
            ) : (
              <div className="mchan__code">
                <span>
                  Добавь в описание канала код <code>{c.code}</code>
                  <button type="button" className="icon-btn" aria-label="Скопировать код" onClick={() => copy(c.code, 'Код')}>
                    <Icon name="copy" size={14} />
                  </button>
                </span>
                {c.status === 'pending' ? (
                  <button type="button" className="btn btn--primary btn--sm" disabled={busy} onClick={() => void go(() => call(`/api/media/channels/${c.id}/verify`, 'POST', {}, 'Канал подтверждён!'))}>
                    Проверить
                  </button>
                ) : (
                  <small>Админ проверит код и подтвердит канал. После этого код можно убрать.</small>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>

      <h2 className="section-title">Ролики</h2>
      <p className="hint">
        Вышел ролик или идёт стрим про нас — кинь ссылку. Админ смотрит просмотры и сколько людей пришло по твоей ссылке за 3 дня после, и начисляет медиа-койны. Ссылка на бота или код {r.refs.code} в описании и пометка «реклама» обязательны.
      </p>
      <form
        className="media-form"
        onSubmit={(e) => {
          e.preventDefault();
          void go(() => call('/api/media/videos', 'POST', { url: video, kind: vkind }, vkind === 'stream' ? 'Стрим отправлен на проверку' : 'Ролик отправлен на проверку').then(() => setVideo('')));
        }}
      >
        <select className="media-form__kind" value={vkind} onChange={(e) => setVkind(e.target.value as 'video' | 'stream')} aria-label="Что сдаёшь">
          <option value="video">Ролик</option>
          <option value="stream">Стрим</option>
        </select>
        <input placeholder={vkind === 'stream' ? 'Ссылка на стрим или канал' : 'Ссылка на ролик'} value={video} onChange={(e) => setVideo(e.target.value)} />
        <button type="submit" className="btn btn--primary btn--sm" disabled={busy || video.trim().length < 8}>
          Сдать
        </button>
      </form>
      {r.videos.length > 0 && (
        <ul className="media-list">
          {r.videos.map((x) => (
            <li key={x.id}>
              <span>
                <a href={x.url} target="_blank" rel="noopener noreferrer">
                  {x.title ?? x.url}
                </a>
              </span>
              <small>
                {x.kind === 'stream' ? 'Стрим' : x.views !== null ? `${n(x.views)} просмотров` : CHANNEL_PLATFORM_NAME[x.platform as 'youtube']}
                {VSTATUS[x.status] ? ` · ${VSTATUS[x.status]}` : ''}
              </small>
              {x.status === 'approved' && (
                <b className="is-up">
                  {x.mc ? `+${formatCoins(x.mc)} MC` : 'засчитан'}
                </b>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const MC_REASON: Record<string, string> = {
  video: 'ролик',
  stream: 'стрим',
  level: 'награда уровня',
  friend: 'друг пополнил',
  buy: 'медиа-мерчант',
  cashout: 'вывод в монеты',
  admin_give: 'от владельца',
  admin_reset: 'обнуление',
};
const SAT = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Moscow' });

/** Media coins: balance, the Saturday cash-out, the merchant, the staff chat and the latest moves. */
function Wallet({ r }: { r: Report }) {
  const mc = r.mc!;
  const [busy, setBusy] = useState(false);
  const canCash = mc.saturday && !mc.cashedToday && mc.balance >= mc.cashoutMin;
  return (
    <section className="mwallet" aria-label="Медиа-койны">
      <div className="mwallet__top">
        <span className="mwallet__bal">
          <McIcon size={26} />
          <span>
            <b>{formatCoins(mc.balance)}</b>
            <small>медиа-койнов</small>
          </span>
        </span>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          disabled={!canCash || busy}
          onClick={async () => {
            setBusy(true);
            await run<{ mc: number; coins: number }>('/api/media/cashout', {}, (x) => `${formatCoins(x.mc)} MC → ${formatCoins(x.coins)} B`);
            setBusy(false);
          }}
        >
          Вывести в монеты
        </button>
      </div>
      <p className="mwallet__rule">
        {mc.saturday
          ? mc.cashedToday
            ? 'Сегодня вывод уже был — следующий в субботу.'
            : `Сегодня суббота — вывод открыт (от ${mc.cashoutMin} MC, 1 MC = ${mc.rate} B, монеты отыгрываются).`
          : `Вывод в монеты — по субботам: ${SAT.format(mc.nextSaturday)}. 1 MC = ${mc.rate} B, от ${mc.cashoutMin} MC.`}{' '}
        +{mc.perFriend} MC за каждого друга, который пришёл по твоей ссылке или коду и пополнил баланс.
      </p>
      <div className="mpiggy">
        <img className="mpiggy__icon" src="/goo/i/pig.svg" alt="" width={44} height={44} />
        <span>
          <b>Копилка: {formatCoins(mc.piggy.mc)} MC</b>
          <small>
            {mc.piggy.friends} {mc.piggy.friends === 1 ? 'друг пополнил' : 'друзей пополнили'} по твоей ссылке или коду · +{mc.perFriend} MC за каждого
          </small>
          <small>
            + {Math.round(mc.piggy.lossShare * 100)}% от проигрыша твоих подписчиков в кейсах и батлах — раз в сутки
            {mc.piggy.fromLosses > 0 ? ` · уже ${formatCoins(mc.piggy.fromLosses)} MC` : ''}
          </small>
        </span>
      </div>
      {mc.merchantHidden ? <p className="hint">Медиа-мерчант сейчас закрыт — загляни позже.</p> : <MediaMerchant balance={mc.balance} />}
      {mc.chat && (
        <button type="button" className="btn btn--ghost btn--block mwallet__chat" onClick={() => openLink(mc.chat!)}>
          <Icon name="chat" size={18} /> Чат персонала — связь с админами
        </button>
      )}
      {mc.log.length > 0 && (
        <details className="mwallet__log">
          <summary>История медиа-койнов</summary>
          <ul className="media-list">
            {mc.log.map((l, i) => (
              <li key={i}>
                <span>{MC_REASON[l.reason] ?? l.reason}</span>
                <small>{WHEN.format(l.at)}</small>
                <b className={l.amount >= 0 ? 'is-up' : 'is-down'}>
                  {l.amount > 0 ? '+' : ''}
                  {formatCoins(l.amount)} MC
                </b>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** A promo code paid by the project: the media fills the form, the owner approves it in the bot. */
function PromoRequest({ r }: { r: Report }) {
  const catalog = useCatalog();
  const [code, setCode] = useState('');
  const [uses, setUses] = useState('50');
  const [type, setType] = useState<'coins' | 'brainrot'>('coins');
  const [amount, setAmount] = useState('5');
  const [brainrot, setBrainrot] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const list = useMemo(() => catalog.active.filter((b) => b.price <= 500).sort((a, b) => a.price - b.price), [catalog.active]);
  const STATUS_TEXT = { pending: '⏳ на проверке', approved: '✅ одобрен', rejected: '❌ отклонён' } as const;
  return (
    <>
      <p className="hint">
        Хочешь раздать своей аудитории промокод? Заполни заявку — владелец проверит её в боте. Когда одобрят, код сразу заработает, а тебе придёт сообщение.
      </p>
      <form
        className="mpromo"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          await call('/api/media/promo-request', 'POST', { code, maxUses: Number(uses), rewardType: type, amount: Number(amount), brainrotId: brainrot || undefined, note }, 'Заявка отправлена владельцу');
          setBusy(false);
          setCode('');
          setNote('');
        }}
      >
        <label className="field">
          <span className="field__label">Название промокода</span>
          <span className="field__control">
            <input value={code} maxLength={40} placeholder="Например STREAM100" onChange={(e) => setCode(e.target.value)} />
          </span>
        </label>
        <label className="field">
          <span className="field__label">Сколько активаций</span>
          <span className="field__control">
            <input inputMode="numeric" value={uses} onChange={(e) => setUses(e.target.value.replace(/\D/g, ''))} />
          </span>
        </label>
        <div className="mpromo__type" role="radiogroup" aria-label="Что даёт промокод">
          {(['coins', 'brainrot'] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={type === t} className={cx('chip', type === t && 'is-on')} onClick={() => setType(t)}>
              {t === 'coins' ? 'Монеты' : 'Брейнрот'}
            </button>
          ))}
        </div>
        {type === 'coins' ? (
          <label className="field">
            <span className="field__label">Монет за активацию</span>
            <span className="field__control">
              <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />
            </span>
          </label>
        ) : (
          <label className="field">
            <span className="field__label">Брейнрот за активацию</span>
            <span className="field__control">
              <select value={brainrot} onChange={(e) => setBrainrot(e.target.value)}>
                <option value="">Выбери брейнрота</option>
                {list.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {formatCoins(b.price)} B
                  </option>
                ))}
              </select>
            </span>
          </label>
        )}
        <label className="field">
          <span className="field__label">
            Комментарий <span className="field__optional">(где опубликуешь)</span>
          </span>
          <span className="field__control">
            <input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
          </span>
        </label>
        <button
          type="submit"
          className="btn btn--primary btn--block"
          disabled={busy || code.trim().length < 2 || !(Number(uses) > 0) || (type === 'coins' ? !(Number(amount) > 0) : !brainrot)}
        >
          Отправить заявку
        </button>
      </form>
      {r.promoRequests.length > 0 && (
        <ul className="media-list">
          {r.promoRequests.map((p) => (
            <li key={p.id}>
              <span>
                <code>{p.code}</code> · {p.maxUses} активаций
              </span>
              <small>{p.rewardType === 'coins' ? `${p.amount} B` : (catalog.byId.get(p.brainrotId ?? '')?.name ?? 'брейнрот')} за активацию</small>
              <b>{STATUS_TEXT[p.status]}</b>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

interface LeagueRow {
  place: number;
  name: string;
  platform: string;
  rp: number;
  week: number;
  league: string;
  leagueLabel: string;
  next: { label: string; need: number } | null;
  idle: number | null;
  state: 'hot' | 'cooling' | 'frozen' | 'new';
  me: boolean;
}

const STATE_LABEL: Record<LeagueRow['state'], string> = { hot: '🔥 в деле', cooling: '🧊 остывает', frozen: '❄️ заморожен', new: '· без контента' };

/** «Медиа-лига»: the rating of every media partner — only a rating, no rewards (the owner, 2026-11-07). */
function League() {
  const q = useQuery({ queryKey: ['media-league'], queryFn: () => api<{ rows: LeagueRow[] }>('/api/media/league'), staleTime: 30_000 });
  if (!q.data) return <p className="hint">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>;
  const mine = q.data.rows.find((x) => x.me);
  return (
    <div className="mleague">
      {mine && (
        <div className={cx('mleague__me', `mleague--${mine.league}`)}>
          <span className="mleague__place">#{mine.place}</span>
          <span className="mleague__who">
            <b>{mine.leagueLabel}</b>
            <small>
              {mine.rp} RP · за неделю +{mine.week} · {STATE_LABEL[mine.state]}
            </small>
            {mine.next && (
              <small>
                До лиги «{mine.next.label}» — {mine.next.need} RP
              </small>
            )}
          </span>
        </div>
      )}
      <details className="mleague__rules">
        <summary>Как считается рейтинг</summary>
        <p>
          Видео, одобренное админом: 10 RP + 1 за каждые 1 000 просмотров (до +30). Стрим: 15 RP + 1 за каждые 10 зрителей на
          пике (до +30). Друг по твоей ссылке, который сыграл на 50 B: 3 RP.
        </p>
        <p>
          Без нового контента рейтинг остывает: с 4-го дня −2% в день, с 8-го — −5% в день. Упал рейтинг — опустилась и лига.
          Любое одобренное видео или стрим сразу останавливает остывание. Лиги: Бронза, Серебро (50), Золото (150), Алмаз (400),
          Шторм (1000). Это только рейтинг, наград за него нет.
        </p>
      </details>
      {!q.data.rows.length && <p className="hint">В лиге пока никого — она появится, когда у медиа будет одобренный контент.</p>}
      <ol className="mleague__list">
        {q.data.rows.map((x) => (
          <li key={x.place} className={cx('mleague__row', `mleague--${x.league}`, x.me && 'is-me', x.state === 'frozen' && 'is-frozen')}>
            <span className="mleague__place">{x.place}</span>
            <span className="mleague__who">
              <b>
                {x.name} {x.me && <small>(ты)</small>}
              </b>
              <small>
                {x.leagueLabel} · {STATE_LABEL[x.state]}
                {x.idle !== null && x.idle > 0 ? ` · ${x.idle} дн. без контента` : ''}
              </small>
            </span>
            <span className="mleague__rp">
              {x.rp}
              <small>+{x.week} за неделю</small>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
