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
import { MEDIA_LEVELS } from '../../shared/media';
import { CHANNEL_PLATFORM_NAME, SUBS_LEVELS } from '../../shared/mediaChannels';
import { api as rawApi } from '../api/client';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { share } from '../lib/telegram';
import { toast } from '../store/toast';

type Report = Awaited<ReturnType<typeof mediaReport>>;
type Tab = 'overview' | 'channels' | 'gifts' | 'audience' | 'games';

const GAME: Record<string, string> = {
  case: 'Кейсы',
  battle: 'Батлы',
  upgrade: 'Апгрейд',
  dice: 'Дайсы',
  crash: 'Краш',
  mines: 'Мины',
  fuse: 'FUSE',
  road: 'Дорога',
};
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
    <section className="media" aria-labelledby="media-title">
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
          {r.media.level > 0 ? <Levels r={r} /> : <p className="hint">Ты видишь панель как админ. Уровни, каналы и демо открываются после выдачи статуса медиа.</p>}
          <Tabs<Tab>
            label="Разделы медиа-панели"
            value={tab}
            onChange={setTab}
            options={[
              { value: 'overview', label: 'Обзор' },
              { value: 'channels', label: `Каналы${r.channels.length ? ` · ${r.channels.length}` : ''}` },
              { value: 'gifts', label: `Получено${r.gifts.length ? ` · ${r.gifts.length}` : ''}` },
              { value: 'audience', label: `Аудитория${r.friends.count ? ` · ${r.friends.count}` : ''}` },
              { value: 'games', label: 'Игры' },
            ]}
          />
          <div className="refs__panel" key={tab}>
            {tab === 'overview' && <Overview r={r} />}
            {tab === 'channels' && <Channels r={r} />}
            {tab === 'gifts' && <Gifts r={r} />}
            {tab === 'audience' && <Audience r={r} />}
            {tab === 'games' && <Games r={r} />}
          </div>
        </>
      )}
    </section>
  );
}

function Kpis({ r }: { r: Report }) {
  const tiles: [string, number, boolean, string?][] = [
    ['Баланс', r.money.balance, true, r.money.wagerLeft > 0 ? `отыграть ${formatCoins(r.money.wagerLeft)}` : undefined],
    ['Инвентарь', r.money.inventoryValue, true],
    ['Друзей', r.refs.invited, false, `с пополнением: ${r.refs.active}`],
    ['Они пополнили', r.refs.deposits, true],
    ['Твой доход', r.refs.earned, true, `${r.refs.percent}% с пополнений`],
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

      {r.top.length > 0 && <TopDrops r={r} />}
    </>
  );
}

function TopDrops({ r }: { r: Report }) {
  const catalog = useCatalog();
  return (
    <>
      <h2 className="section-title">Твои лучшие дропы</h2>
      <ul className="media-list">
        {r.top.map((t, i) => (
          <li key={i}>
            <span>{(t.brainrotId && catalog.byId.get(t.brainrotId)?.name) ?? 'Монеты'}</span>
            <small>
              {GAME[t.game] ?? t.game}
              {t.stake > 0 ? ` · ставка ${formatCoins(t.stake)}` : ' · бесплатно'}
            </small>
            <b>
              {formatCoins(t.value)} <Coin size={13} />
            </b>
          </li>
        ))}
      </ul>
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

function Games({ r }: { r: Report }) {
  const total = r.games.reduce((s, g) => s + g.staked, 0);
  if (!r.games.length) return <p className="hint">Ставок пока не было.</p>;
  return (
    <>
      <p className="hint">Ставки своими монетами и брейнротами (демо не считается). Всего поставлено {formatCoins(total)} B.</p>
      <ul className="media-list">
        {r.games.map((g) => (
          <li key={g.game}>
            <span>{GAME[g.game] ?? g.game}</span>
            <small>
              {g.count} игр · поставил {formatCoins(g.staked)}
            </small>
            <b className={g.won >= g.staked ? 'is-up' : 'is-down'}>
              {formatCoins(g.won)} <Coin size={13} />
            </b>
          </li>
        ))}
      </ul>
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
  const next = MEDIA_LEVELS[m.level];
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
          <b>Уровень {m.level} · {MEDIA_LEVELS[m.level - 1]!.name}</b>
          {next ? (
            <small>
              До «{next.name}»: друзей с пополнением {m.active}/{next.needActive} · их пополнения {formatCoins(m.netDeposits)}/{formatCoins(next.needDeposits)} B
            </small>
          ) : (
            <small>Максимальный уровень</small>
          )}
        </span>
      </header>
      {next && (
        <div className="mlevels__bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${Math.min(1, Math.min(m.active / Math.max(1, next.needActive), m.netDeposits / Math.max(1, next.needDeposits)))})` }} />
        </div>
      )}
      <ol className="mlevels__list">
        {MEDIA_LEVELS.map((l) => {
          const open = l.level <= m.level;
          const claimed = m.claimed.includes(l.level);
          return (
            <li key={l.level} className={cx('mlevel', open && 'is-open', l.level === m.level && 'is-current')}>
              <div className="mlevel__top">
                <b>
                  {l.level}. {l.name}
                </b>
                {open ? (
                  claimed ? (
                    <span className="pill">Награда получена</span>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={busy}
                      onClick={go(() => run<{ coins: number; tickets: number }>('/api/media/claim', { level: l.level }, (x) => `Получено: ${x.coins ? `${x.coins} B и ` : ''}${x.tickets} билетов`))}
                    >
                      Забрать награду
                    </button>
                  )
                ) : (
                  <span className="mlevel__lock">
                    <Icon name="lock" size={14} /> {l.needActive} друзей · {formatCoins(l.needDeposits)} B
                  </span>
                )}
              </div>
              <ul>
                {l.perks.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      {m.level >= 2 && <DemoTools r={r} busy={busy} go={go} />}
      <p className="hint">
        Монеты из наград отыгрываются, как любой бонус. Демо нельзя вывести; если показываешь демо в видео — подпиши, что это демо.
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
  const [busy, setBusy] = useState(false);
  const go = async (fn: () => Promise<void>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };
  return (
    <>
      <p className="hint">
        Привяжи YouTube, Twitch или TikTok: мы будем показывать статистику, ставить плашку «В эфире», когда ты стримишь, и видеть ролики со ссылкой на бота. Канал от{' '}
        {SUBS_LEVELS.map(([s, l]) => `${n(s)} подписчиков — ${l}-й уровень`).join(', ')}.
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
        Ролики YouTube со ссылкой на @braincrashbot или твоим кодом {r.refs.code} в описании мы находим сами. Другие — сдай ссылкой. Админ смотрит каждый и начисляет награду (монеты отыгрываются).
        Пометь в ролике, что это реклама.
      </p>
      <form
        className="media-form"
        onSubmit={(e) => {
          e.preventDefault();
          void go(() => call('/api/media/videos', 'POST', { url: video }, 'Ролик отправлен на проверку').then(() => setVideo('')));
        }}
      >
        <input placeholder="Ссылка на ролик" value={video} onChange={(e) => setVideo(e.target.value)} />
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
                {x.views !== null ? `${n(x.views)} просмотров` : CHANNEL_PLATFORM_NAME[x.platform as 'youtube']}
                {VSTATUS[x.status] ? ` · ${VSTATUS[x.status]}` : ''}
              </small>
              {x.status === 'approved' && (
                <b className="is-up">
                  {x.coins ? `+${formatCoins(x.coins)} B ` : ''}
                  {x.tickets ? `+${x.tickets} 🎟` : ''}
                </b>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
