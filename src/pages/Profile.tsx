import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import '../styles/goo/profile.css';

import { Avatar } from '../components/Avatar';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { DemoTag } from '../components/DemoTag';
import { Glyph, type GooIcon } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { MediaBadge } from '../components/MediaBadge';
import { PromoForm } from '../components/PromoForm';
import { RankBadge } from '../components/RankBadge';
import { TitleBadges } from '../components/TitleBadge';
import { WagerStrip } from '../components/Wager';
import { isOpenWithdrawal, openWithdrawMany, useCurrentWithdrawal, type Withdrawal } from '../components/WithdrawSheet';
import { Dock } from '../components/goo/Dock';
import { FrameSheet } from '../components/goo/Frames';
import { Krash } from '../components/goo/Krash';
import { Locker, Shelves } from '../components/goo/Locker';
import { ParkPass } from '../components/goo/ParkPass';
import { BestDrop, StatStickers } from '../components/goo/ProfStickers';
import { SectionHead } from '../components/goo/SectionHead';
import { HelpLine } from '../components/goo/SheetPane';
import { StreakChip } from '../components/goo/Streak';
import { useHat } from '../components/goo/hat';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { cx, formatCoins, plural } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic, openTelegramLink } from '../lib/telegram';
import { NEWS_URL, SUPPORT_URL } from '../../shared/links';
import { RANKS, nextRank } from '../../shared/ranks';
import { WITHDRAW_STATUS_LABEL, formatMsk, withdrawBlock } from '../../shared/withdraw';
import { toast } from '../store/toast';
import { openPlayer, openSheet, openWithdraw } from '../store/ui';

const GAME_LABEL: Record<string, string> = {
  case: 'Кейс', upgrade: 'Апгрейд', dice: 'Дайс', crash: 'Краш', battle: 'Батл', mines: 'Мины', button: 'Кнопка', bottle: 'Бутылочка', machine: 'Автомат', ritual: 'Ритуал',
  pumpkins: 'Тыквы', halloween: 'Забег', trick: 'Сладость или гадость', fuse: 'Winter Fuse',
};
const time = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const until = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });
const round = (n: number) => Math.round(n * 100) / 100;

interface HistoryRow {
  id: number;
  game: string;
  win: boolean;
  stake: number;
  brainrotId: string | null;
  coins: number;
  at: number;
  /** Played with demo coins or brainrots (iteration 35). */
  demo?: boolean;
}

/**
 * «Профиль» = the park pass and the locker (2027-01, «Goo Park»): who you are, your money with its two actions, then what people
 * come here for — the brainrots on the shelves. Tap one or several: «Продать» and «Вывести» come up under the thumb.
 */
export function Profile() {
  const me = useMe();
  const { user } = me;
  const catalog = useCatalog();
  const hat = useHat();
  const [frames, setFrames] = useState(false);

  // Titles, gifts and partner badges come from admins — refresh when the player opens the profile.
  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: ['me'] });
  }, []);

  const current = useCurrentWithdrawal();
  const openWd = isOpenWithdrawal(current.data) ? current.data : null;
  const frozen = !!user.frozen;
  const display = user.username ? `@${user.username}` : user.name;
  const best = user.bestDrop ? (catalog.byId.get(user.bestDrop) ?? null) : null;
  const rank = RANKS[user.rank] ?? RANKS[0]!;

  return (
    <section className="prf" aria-labelledby="profile-title">
      <h1 id="profile-title" className="visually-hidden">
        Профиль
      </h1>
      <FrameSheet open={frames} onClose={() => setFrames(false)} />

      <div className="prf__col prf__col--id">
        {user.frozen && (
          <div className="g-card prf-frozen" data-tone="sky" role="status">
            <Glyph name="lock" size={40} />
            <p>
              <b>Аккаунт заморожен {user.frozen.until ? `до ${until.format(user.frozen.until)}` : 'бессрочно'}</b>
              <span>Можно только смотреть.{user.frozen.reason ? ` Причина: ${user.frozen.reason}` : ''}</span>
            </p>
          </div>
        )}

        <ParkPass
          user={user}
          name={display}
          publicId={user.publicId}
          tone={`rk-${rank.tier}`}
          isPrivate
          onPhoto={() => setFrames(true)}
          badges={
            <>
              <StreakChip />
              <TitleBadges titles={user.titles} owner={display} />
              {user.media && <MediaBadge platform={user.media} />}
            </>
          }
          corner={
            <button type="button" className="prf__gear" aria-label="Настройки" onClick={() => openSheet('settings')}>
              <Glyph name="gear" size={32} />
            </button>
          }
        >
          <Krash pose="peek" mood={frozen ? 'sad' : user.balance > 0 || me.inventory.length ? 'win' : 'idle'} hat={hat} className="prf__peek" />
          <RankRibbon level={user.rank} deposited={user.deposited} />
        </ParkPass>

        <Wallet openWd={openWd} frozen={frozen} />
      </div>

      <div className="prf__col prf__col--main">
        <MyLocker openWd={openWd} frozen={frozen} />

        <div className="prf-brag">
          <BestDrop b={best} />
          <StatStickers stats={user.stats} />
        </div>
        {user.stats.withdrawn > 0 && (
          <p className="prf-out">
            <Glyph name="send" size={34} />
            <span>Выведено в Roblox</span>
            <b>
              {formatCoins(user.stats.withdrawn)} <Coin size={18} />
            </b>
          </p>
        )}
      </div>

      <div className="prf__col prf__col--side">
        <Links />
        <div className="prf-coupon">
          <img src="/goo/i/tag.svg" width={44} height={44} alt="" decoding="async" />
          <div>
            <h2>Есть промокод?</h2>
            <p>Монеты, брейнрот, кейс, бонус к пополнению или код друга</p>
          </div>
          <PromoForm inline />
        </div>
        <PlayerSearch />
      </div>

      <div className="prf__col prf__col--log">
        <Journal />
      </div>
    </section>
  );
}

// ---------- The rank on a ribbon across the pass ----------

/** The brainrot rank with the way to the next one (the ranks page opens from here: the menu no longer lists it). */
function RankRibbon({ level, deposited }: { level: number; deposited: number }) {
  const rank = RANKS[level] ?? RANKS[0]!;
  const next = nextRank(rank);
  const share = next ? Math.min(1, Math.max(0, (deposited - rank.from) / (next.from - rank.from))) : 1;
  return (
    <a className={cx('prf-rank', `rk-${rank.tier}`)} href={routeHref('ranks')} data-tour="rank">
      <span className="prf-rank__ribbon">
        <RankBadge rank={rank} size={58} />
        <span className="prf-rank__name">
          <small>Ранг</small>
          <b>{rank.name}</b>
        </span>
        <span className="prf-rank__perk">
          кэшбэк <b>{rank.cashback.toLocaleString('ru-RU')}%</b>
        </span>
        <Glyph name="chevron" size={18} />
      </span>
      <span className="prf-rank__next">
        <span className="g-bar" aria-hidden="true">
          <i style={{ '--f': share } as React.CSSProperties} />
        </span>
        <small>{next ? `До «${next.name}» ещё ${formatCoins(round(Math.max(0, next.from - deposited)))} B пополнений · подарок ${formatCoins(next.gift)} B` : 'Высший ранг — все подарки открыты'}</small>
      </span>
    </a>
  );
}

// ---------- Money ----------

function Wallet({ openWd, frozen }: { openWd: Withdrawal | null; frozen: boolean }) {
  const me = useMe();
  const { user } = me;
  return (
    <section className="prf-wallet" aria-label="Кошелёк">
      <img className="prf-wallet__cash" src="/goo/prof/cash.svg" width={150} height={96} alt="" decoding="async" />
      <div className="prf-wallet__in">
        <span className="prf-wallet__label">Баланс</span>
        <span className="prf-wallet__sum" data-private="balance">
          {formatCoins(user.balance)} <Coin size={32} />
        </span>
        {user.demoBalance > 0 && (
          <HelpLine
            className="prf-wallet__demo"
            more="Демо-монеты платят, когда их хватает на всю цену. Выигрыш с них тоже демо: играть можно, вывести нельзя."
          >
            <span data-private="balance">
              <DemoTag /> Из них демо: {formatCoins(user.demoBalance)} B
            </span>
          </HelpLine>
        )}
        <div className="prf-wallet__acts">
          <button type="button" className="btn btn--primary btn--lg" onClick={() => openSheet('deposit')} data-private="money">
            <Glyph name="plus" size={24} /> Пополнить
          </button>
          <button type="button" className={cx('btn btn--lg', openWd && 'is-busy')} data-tone={openWd ? 'sun' : 'sky'} disabled={(!me.inventory.length && !openWd) || frozen} onClick={() => openWithdraw()} data-private="money">
            <Glyph name={openWd ? 'hourglass' : 'send'} size={25} /> {openWd ? WITHDRAW_STATUS_LABEL[openWd.status] : 'Вывести'}
          </button>
        </div>
        <WagerStrip wager={user.wager} rules={me.withdrawRules} />
      </div>
      <i className="prf-wallet__clasp" aria-hidden="true" />
    </section>
  );
}

// ---------- Inventory ----------

type Sort = 'expensive' | 'cheap' | 'new';
type Filter = 'all' | 'own' | 'out' | 'demo';
const SORTS: Sort[] = ['expensive', 'cheap', 'new'];
const SORT_LABEL: Record<Sort, string> = { expensive: 'Дороже', cheap: 'Дешевле', new: 'Новые' };
/** The same key as the stake pickers (InventoryGrid): one order everywhere. */
const SORT_KEY = 'brainrotcrash:inventorySort';
const FIRST = 12;

function savedSort(): Sort {
  try {
    const v = localStorage.getItem(SORT_KEY);
    return v === 'cheap' || v === 'new' ? v : 'expensive';
  } catch {
    return 'expensive';
  }
}

function MyLocker({ openWd, frozen }: { openWd: Withdrawal | null; frozen: boolean }) {
  const me = useMe();
  const catalog = useCatalog();
  const hat = useHat();
  const rules = me.withdrawRules;
  const [sort, setSort] = useState<Sort>(savedSort);
  const [filter, setFilter] = useState<Filter>('all');
  const [all, setAll] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);

  // Brainrots on the withdrawal go last; they can't be sold.
  const items = useMemo(() => {
    const list = me.inventory.flatMap((i) => {
      const b = catalog.byId.get(i.brainrotId);
      return b ? [{ i, b }] : [];
    });
    return list.sort((x, y) => Number(!!x.i.withdrawalId) - Number(!!y.i.withdrawalId) || (sort === 'new' ? y.i.id - x.i.id : sort === 'cheap' ? x.b.price - y.b.price : y.b.price - x.b.price));
  }, [me.inventory, catalog.byId, sort]);

  const demoCount = items.filter((x) => x.i.demo).length;
  const canGo = (x: (typeof items)[number]) => !x.i.demo && !x.i.withdrawalId && !withdrawBlock(x.b, rules);
  const goCount = items.filter(canGo).length;
  const filters: { id: Filter; label: string; n: number }[] = [
    { id: 'all', label: 'Все', n: items.length },
    ...(goCount && goCount < items.length ? [{ id: 'out' as const, label: 'Выводятся', n: goCount }] : []),
    ...(demoCount ? [{ id: 'own' as const, label: 'Свои', n: items.length - demoCount }, { id: 'demo' as const, label: 'Демо', n: demoCount }] : []),
  ];
  const shownFilter = filters.some((f) => f.id === filter) ? filter : 'all';
  const visible = items.filter((x) => (shownFilter === 'demo' ? x.i.demo : shownFilter === 'own' ? !x.i.demo : shownFilter === 'out' ? canGo(x) : true));
  const shelf = all ? visible : visible.slice(0, FIRST);

  const sellable = items.filter((x) => !x.i.withdrawalId);
  const sum = (list: typeof items) => round(list.reduce((s, x) => s + x.b.price, 0));
  const chosen = items.filter((x) => picked.includes(x.i.id) && !x.i.withdrawalId);
  const chosenOut = chosen.filter((x) => !x.i.demo);

  function toggle(id: number) {
    sfx.tap();
    setConfirmAll(false);
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  }

  async function sell(body: { itemIds?: number[]; all?: boolean }) {
    setBusy(true);
    try {
      const r = await act<{ sold: number; coins: number }>('/api/inventory/sell', body);
      setMe(r.me);
      setPicked([]);
      sfx.coin();
      haptic('success');
      toast(`Продано ${r.result.sold} шт. за ${formatCoins(r.result.coins)} B`, 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
      setConfirmAll(false);
    }
  }

  function takeOut() {
    if (openWd) {
      toast('Один вывод уже открыт — новый можно после него');
      openWithdraw();
      return;
    }
    openWithdrawMany(chosenOut.map((x) => x.i.id));
    setPicked([]);
  }

  return (
    <>
      <Locker
        id="inv-title"
        title="Мой шкафчик"
        sub={
          <span data-private="balance" className="locker__sub">
            {items.length} шт. · {formatCoins(sum(items))} <Coin size={15} />
          </span>
        }
        tools={
          items.length > 1 && (
            <>
              {filters.length < 2 && <p className="prf-hint">Нажми — продать или вывести</p>}
              <div className="prf-filters" role="radiogroup" aria-label="Какие брейнроты показать" hidden={filters.length < 2}>
                {filters.length > 1 &&
                  filters.map((f) => (
                    <button key={f.id} type="button" role="radio" aria-checked={shownFilter === f.id} className={cx('chip chip--sm', shownFilter === f.id && 'is-active')} onClick={() => setFilter(f.id)}>
                      {f.label} {f.n}
                    </button>
                  ))}
              </div>
              <button
                type="button"
                className="chip chip--sm prf-sort"
                aria-label={`Порядок: ${SORT_LABEL[sort]}. Сменить`}
                onClick={() => {
                  const next = SORTS[(SORTS.indexOf(sort) + 1) % SORTS.length]!;
                  setSort(next);
                  try {
                    localStorage.setItem(SORT_KEY, next);
                  } catch {
                    // The order just isn't remembered.
                  }
                }}
              >
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path d={sort === 'new' ? 'M8 3 V8 L11.500 10 M8 1.500 A6.500 6.500 0 1 0 8 14.500 A6.500 6.500 0 1 0 8 1.500' : sort === 'cheap' ? 'M5 14 V2 M1.500 5.500 L5 2 L8.500 5.500 M11 4 H15 M11 8 H14 M11 12 H13' : 'M5 2 V14 M1.500 10.500 L5 14 L8.500 10.500 M11 4 H13 M11 8 H14 M11 12 H15'} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {SORT_LABEL[sort]}
              </button>
            </>
          )
        }
        foot={
          items.length > 0 &&
          (confirmAll ? (
            <div className="prf-confirm" role="alertdialog" aria-label="Продать всё">
              <p>
                Продать {sellable.length} {plural(sellable.length, 'брейнрота', 'брейнротов', 'брейнротов')} за <b>{formatCoins(sum(sellable))} B</b>?{sellable.length < items.length && ' Те, что на выводе, останутся.'}
              </p>
              <button type="button" className="btn btn--ghost" onClick={() => setConfirmAll(false)}>
                Оставить
              </button>
              <button type="button" className="btn btn--danger" disabled={busy} onClick={() => sell({ all: true })}>
                Продать всё
              </button>
            </div>
          ) : (
            <>
              {visible.length > FIRST && (
                <button type="button" className="btn btn--sm" data-tone="sky" onClick={() => setAll((v) => !v)}>
                  {all ? 'Свернуть' : `Показать ещё ${visible.length - FIRST}`}
                </button>
              )}
              <button type="button" className="btn btn--ghost btn--sm" disabled={!sellable.length || frozen || busy} onClick={() => setConfirmAll(true)}>
                Продать всё
              </button>
            </>
          ))
        }
      >
        {items.length === 0 ? (
          <div className="prf-empty">
            <img className="prf-empty__web" src="/goo/prof/web.svg" width={90} height={90} alt="" decoding="async" />
            <Krash pose="stand" mood="sleep" hat={hat} className="prf-empty__krash" />
            <p>
              <b>На полках пусто</b>
              <span>Открой кейс — брейнрот встанет сюда</span>
            </p>
            <a className="btn btn--primary" href={routeHref('home')}>
              К кейсам
            </a>
          </div>
        ) : (
          <Shelves
            cells={shelf.map(({ i, b }) => ({
              key: i.id,
              b,
              demo: i.demo,
              locked: !!i.withdrawalId,
              selected: picked.includes(i.id),
              disabled: frozen || busy,
              title: i.demo ? 'Демо: играть можно, вывести нельзя' : undefined,
              // A locked one opens the withdrawal (status, «Отменить»).
              onTap: i.withdrawalId ? () => openWithdraw() : () => toggle(i.id),
            }))}
          />
        )}
      </Locker>

      {chosen.length > 0 && (
        <Dock className="prf-dock">
          <button type="button" className="icon-btn prf-dock__x" aria-label="Снять выбор" onClick={() => setPicked([])}>
            <Icon name="close" size={20} />
          </button>
          <button type="button" className="btn btn--gold" disabled={busy || frozen} onClick={() => sell({ itemIds: chosen.map((x) => x.i.id) })}>
            <span className="prf-dock__two">
              Продать {chosen.length > 1 && chosen.length}
              <small>
                +{formatCoins(sum(chosen))} <Coin size={14} />
              </small>
            </span>
          </button>
          <button type="button" className="btn btn--primary" disabled={busy || frozen || !chosenOut.length} onClick={takeOut} data-private="money">
            <span className="prf-dock__two">
              Вывести {chosenOut.length > 1 && chosenOut.length}
              <small>{chosenOut.length ? 'в Roblox' : 'демо не выводится'}</small>
            </span>
          </button>
        </Dock>
      )}
    </>
  );
}

// ---------- Links ----------

function Links() {
  const { user } = useMe();
  const links: { icon: GooIcon; tone: string; label: string; href?: string; go?: () => void; note?: ReactNode }[] = [
    { icon: 'bonus', tone: 'pink', label: 'Бонусы', href: routeHref('bonuses') },
    { icon: 'quests', tone: 'mint', label: 'Задания', href: routeHref('quests'), note: user.tickets > 0 ? formatCoins(user.tickets) : null },
    { icon: 'friends', tone: 'sky', label: 'Друзья', href: routeHref('referrals'), note: user.refBalance > 0 ? `${formatCoins(user.refBalance)} B` : null },
    { icon: 'crown', tone: 'sun', label: 'Лидеры', href: routeHref('leaders') },
    { icon: 'gear', tone: 'stone', label: 'Настройки', go: () => openSheet('settings') },
    { icon: 'shield', tone: 'mint', label: 'Честность', go: () => openSheet('fair') },
    { icon: 'megaphone', tone: 'orange', label: 'Канал', go: () => openTelegramLink(NEWS_URL) },
    { icon: 'support', tone: 'grape', label: 'Поддержка', go: () => openTelegramLink(SUPPORT_URL) },
  ];
  const body = (l: (typeof links)[number]) => (
    <>
      <i className="prf-link__ico" aria-hidden="true">
        <Glyph name={l.icon} size={36} />
      </i>
      <span>{l.label}</span>
      {l.note && <b className="prf-link__note">{l.note}</b>}
    </>
  );
  return (
    <nav className="prf-links" aria-label="Разделы профиля">
      {links.map((l) =>
        l.href ? (
          <a key={l.label} className="prf-link" data-tone={l.tone} href={l.href}>
            {body(l)}
          </a>
        ) : (
          <button key={l.label} type="button" className="prf-link" data-tone={l.tone} onClick={l.go}>
            {body(l)}
          </button>
        ),
      )}
      {(user.media || user.isAdmin) && (
        <a className="btn btn--sm prf-links__staff" data-tone="pink" href={routeHref('media')}>
          <Glyph name="media" size={24} /> Медиа-панель
        </a>
      )}
      {user.isAdmin && (
        <a className="btn btn--sm btn--danger prf-links__staff" href={routeHref('admin')}>
          <Glyph name="key" size={24} /> Админ-панель
        </a>
      )}
    </nav>
  );
}

// ---------- «Найти игрока» ----------

/** By name, profile ID or the exact @username; a tap opens their public profile. */
function PlayerSearch() {
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQuery(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);
  const enabled = query.replace(/^@/, '').length >= 2;
  const found = useQuery({
    queryKey: ['player-search', query],
    queryFn: () => api<{ publicId: string; name: string; photoUrl: string | null }[]>(`/api/players/search?q=${encodeURIComponent(query)}`),
    enabled,
    staleTime: 30_000,
  });
  return (
    <section className="prf-find">
      <SectionHead icon="search" title="Найти игрока" />
      <label className="pf__box">
        <Icon name="users" size={20} />
        <input
          type="search"
          placeholder="Имя, ID или @username"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 40))}
          aria-label="Найти игрока"
          autoCapitalize="off"
          autoComplete="off"
          spellCheck={false}
        />
        {text && (
          <button type="button" className="prf-find__x" aria-label="Очистить" onClick={() => setText('')}>
            <Icon name="close" size={16} />
          </button>
        )}
      </label>
      {enabled && found.isPending && <p className="pf__hint">Ищем…</p>}
      {enabled && found.isError && <p className="pf__hint is-bad">{errorMessage(found.error)}</p>}
      {enabled && found.data?.length === 0 && <p className="pf__hint">Никого не нашли — проверь имя или ID</p>}
      {!!found.data?.length && enabled && (
        <ul className="prf-find__list">
          {found.data.map((p) => (
            <li key={p.publicId}>
              <button type="button" onClick={() => openPlayer(p.publicId)}>
                <Avatar user={{ name: p.name, photoUrl: p.photoUrl }} size={42} />
                <span>
                  <b>{p.name}</b>
                  <small>ID {p.publicId}</small>
                </span>
                <Glyph name="chevron" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// ---------- History on a till receipt ----------

function Journal() {
  const catalog = useCatalog();
  const [tab, setTab] = useState<'games' | 'out' | null>(null);
  const history = useQuery({ queryKey: ['history'], queryFn: () => api<HistoryRow[]>('/api/history'), enabled: tab === 'games', staleTime: 0 });
  const withdrawals = useQuery({ queryKey: ['withdrawals'], queryFn: () => api<Withdrawal[]>('/api/withdrawals'), enabled: tab === 'out' });
  const tabs = [
    { id: 'games' as const, label: 'Мои игры' },
    { id: 'out' as const, label: 'Выводы' },
  ];
  const wait = tab === 'games' ? history : withdrawals;
  return (
    <section className="prf-log" aria-label="История">
      <SectionHead icon="log" title="История" />
      <div className="prf-log__tabs">
        {tabs.map((t) => (
          <button key={t.id} type="button" className={cx('chip', tab === t.id && 'is-active')} aria-expanded={tab === t.id} onClick={() => setTab((v) => (v === t.id ? null : t.id))}>
            {t.label}
          </button>
        ))}
      </div>
      {tab && (
        <div className="prf-paper g-rise">
          {wait.isPending && <p className="prf-paper__msg">Печатаем…</p>}
          {wait.isError && <p className="prf-paper__msg">{errorMessage(wait.error)}</p>}
          {tab === 'games' && history.data?.length === 0 && <p className="prf-paper__msg">Пока пусто — самое время сыграть</p>}
          {tab === 'games' &&
            history.data?.map((h) => {
              const b = h.brainrotId ? catalog.byId.get(h.brainrotId) : null;
              return (
                <div key={h.id} className={cx('prf-row', h.win ? 'is-win' : 'is-lose')} data-private="balance">
                  {b ? <BrainrotThumb brainrot={b} size={42} /> : <i className="prf-row__mark" aria-hidden="true">{h.win ? '+' : '–'}</i>}
                  <span className="prf-row__what">
                    <b>
                      {GAME_LABEL[h.game] ?? h.game} {h.demo && <DemoTag />}
                    </b>
                    <span>{h.win ? [b?.name, h.coins ? `${formatCoins(h.coins)} B` : null].filter(Boolean).join(' + ') || 'Выигрыш' : 'Проигрыш'}</span>
                  </span>
                  <time>{time.format(h.at)}</time>
                </div>
              );
            })}
          {tab === 'out' && withdrawals.data?.length === 0 && <p className="prf-paper__msg">Выводов ещё не было</p>}
          {tab === 'out' &&
            withdrawals.data?.map((w) => {
              const b = w.items[0] ? catalog.byId.get(w.items[0].brainrotId) : undefined;
              const pieces = w.items.reduce((s, i) => s + i.count, 0);
              const open: boolean = isOpenWithdrawal(w);
              const body = (
                <>
                  {b && <BrainrotThumb brainrot={b} size={42} />}
                  <span className="prf-row__what">
                    <b>
                      {pieces} шт. · {formatCoins(w.value)} B
                    </b>
                    <span>{w.items.map((i) => (i.count > 1 ? `${i.name} ×${i.count}` : i.name)).join(', ')}</span>
                    <small>
                      #{w.id} · {time.format(w.createdAt)}
                      {w.scheduledAt && w.status === 'scheduled' ? ` · на ${formatMsk(w.scheduledAt)}` : ''}
                    </small>
                  </span>
                  <em className={cx('prf-row__stamp', `is-${w.status}`)}>{WITHDRAW_STATUS_LABEL[w.status]}</em>
                </>
              );
              return open ? (
                <button key={w.id} type="button" className="prf-row" onClick={() => openWithdraw()}>
                  {body}
                </button>
              ) : (
                <div key={w.id} className="prf-row">
                  {body}
                </div>
              );
            })}
        </div>
      )}
    </section>
  );
}
