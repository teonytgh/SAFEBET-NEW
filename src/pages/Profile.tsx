import { AchPill } from '../components/AchPill';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { RankBadge } from '../components/RankBadge';
import { RANKS, nextRank } from '../../shared/ranks';
import { Avatar } from '../components/Avatar';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';
import { Glyph, type GlyphName } from '../components/Glyph';
import { WagerChip } from '../components/Wager';
import { MediaBadge } from '../components/MediaBadge';
import { PromoForm } from '../components/PromoForm';
import { TitleBadges } from '../components/TitleBadge';
import { isOpenWithdrawal, useCurrentWithdrawal, type Withdrawal } from '../components/WithdrawSheet';
import { WITHDRAW_STATUS_LABEL, formatMsk } from '../../shared/withdraw';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic, openTelegramLink } from '../lib/telegram';
import { NEWS_URL, SUPPORT_URL } from '../../shared/links';
import { tierOf } from '../lib/tier';
import { toast } from '../store/toast';
import { openPlayer, openSheet, openWithdraw } from '../store/ui';
import { copyText } from '../lib/copy';
import { DemoTag } from '../components/DemoTag';

const GAME_LABEL: Record<string, string> = { case: 'Кейс', upgrade: 'Апгрейд', dice: 'Дайс', crash: 'Краш', battle: 'Батл', pumpkins: 'Тыквы', halloween: 'Забег', trick: 'Сладость или гадость', fuse: 'Winter Fuse' };
const time = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const until = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' });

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

/** The brainrot rank with the way to the next one (the ranks page opens from here: the menu no longer lists it). */
function ProfileRank({ rank: level, deposited }: { rank: number; deposited: number }) {
  const rank = RANKS[level] ?? RANKS[0]!;
  const next = nextRank(rank);
  const share = next ? Math.min(1, Math.max(0, (deposited - rank.from) / (next.from - rank.from))) : 1;
  return (
    <a className={cx('prank', `prank--${rank.tier}`)} href={routeHref('ranks')} data-tour="rank">
      <RankBadge rank={rank} size={44} />
      <span className="prank__body">
        <span className="prank__title">
          Ранг: <b>{rank.name}</b> · кэшбэк {rank.cashback}%
        </span>
        <span className="prank__bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${share})` }} />
        </span>
        <small>{next ? `до «${next.name}» ещё ${formatCoins(Math.max(0, next.from - deposited))} B пополнений · подарок ${formatCoins(next.gift)} B` : 'Высший ранг — все подарки открыты'}</small>
      </span>
      <Icon name="chevronRight" size={18} />
    </a>
  );
}

/** «Найти игрока»: by name, profile ID or the exact @username; a tap opens their public profile. */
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
    <div className="panel psearch">
      <h2 className="panel__title">Найти игрока</h2>
      <label className="search">
        <Icon name="users" size={18} />
        <input
          type="search"
          placeholder="Имя, ID профиля или @username"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 40))}
          aria-label="Найти игрока"
          autoCapitalize="off"
          spellCheck={false}
        />
      </label>
      {enabled && found.isPending && <p className="hint hint--left">Ищем…</p>}
      {enabled && found.isError && <p className="hint hint--left">{errorMessage(found.error)}</p>}
      {enabled && found.data?.length === 0 && <p className="hint hint--left">Никого не нашли — проверь имя или ID</p>}
      {!!found.data?.length && enabled && (
        <ul className="psearch__results">
          {found.data.map((p) => (
            <li key={p.publicId}>
              <button type="button" className="psearch__row" onClick={() => openPlayer(p.publicId)}>
                <Avatar user={{ name: p.name, photoUrl: p.photoUrl }} size={40} />
                <span>
                  <b>{p.name}</b>
                  <small>ID: {p.publicId}</small>
                </span>
                <Icon name="chevronRight" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Profile() {
  const me = useMe();
  const catalog = useCatalog();
  const { user } = me;
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmSellAll, setConfirmSellAll] = useState(false);
  const [busy, setBusy] = useState(false);

  // Titles, gifts and partner badges come from admins — refresh when the player opens the profile.
  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: ['me'] });
  }, []);

  const [invFilter, setInvFilter] = useState<'all' | 'own' | 'demo'>('all');
  const history = useQuery({ queryKey: ['history'], queryFn: () => api<HistoryRow[]>('/api/history'), enabled: historyOpen, staleTime: 0 });
  const withdrawals = useQuery({ queryKey: ['withdrawals'], queryFn: () => api<Withdrawal[]>('/api/withdrawals') });
  const current = useCurrentWithdrawal();
  const openWd = isOpenWithdrawal(current.data) ? current.data : null;

  // Brainrots on the withdrawal go last; they can't be sold.
  const items = me.inventory
    .filter((i) => catalog.byId.has(i.brainrotId))
    .sort((a, b) => Number(!!a.withdrawalId) - Number(!!b.withdrawalId) || catalog.byId.get(b.brainrotId)!.price - catalog.byId.get(a.brainrotId)!.price);
  // Own and demo brainrots apart (2026-11-04, the owner: «инвентарь с демо различал»).
  const demoCount = items.filter((i) => i.demo).length;
  const visible = invFilter === 'all' || !demoCount ? items : items.filter((i) => (invFilter === 'demo' ? i.demo : !i.demo));
  const sellable = items.filter((i) => !i.withdrawalId);
  const inventoryValue = items.reduce((s, i) => s + catalog.byId.get(i.brainrotId)!.price, 0);
  const sellableValue = sellable.reduce((s, i) => s + catalog.byId.get(i.brainrotId)!.price, 0);
  const best = user.bestDrop ? catalog.byId.get(user.bestDrop) : null;
  const frozen = !!user.frozen;
  const display = user.username ? `@${user.username}` : user.name;

  async function sell(body: { itemIds?: number[]; all?: boolean }) {
    setBusy(true);
    try {
      const r = await act<{ sold: number; coins: number }>('/api/inventory/sell', body);
      setMe(r.me);
      sfx.coin();
      haptic('success');
      toast(`Продано ${r.result.sold} шт. за ${formatCoins(r.result.coins)} B`, 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
      setConfirmSellAll(false);
    }
  }

  return (
    <section className="profile-page" aria-labelledby="profile-title">
      <h1 id="profile-title" className="visually-hidden">
        Профиль
      </h1>

      {user.frozen && (
        <div className="notice notice--frozen" role="status">
          <Icon name="clock" size={20} />
          <span>
            Аккаунт заморожен {user.frozen.until ? `до ${until.format(user.frozen.until)}` : 'бессрочно'}. Можно только смотреть.
            {user.frozen.reason && <span className="notice__sub">Причина: {user.frozen.reason}</span>}
          </span>
        </div>
      )}

      {/* 2026-11-17 redesign (the owner: «профиль редизайн, функции те же»): a hero with the name and ID, the balance
          with its two actions, a row of shortcuts (achievements moved here from the menu), then the rank. */}
      <div className="prof">
        <div className="prof__hero">
          <Avatar user={user} size={64} />
          <div className="prof__who">
            <span className="prof__name">
              <span data-private="account">{display}</span>
              <TitleBadges titles={user.titles} owner={display} />
            </span>
            <span className="prof__meta">
              {user.media && <MediaBadge platform={user.media} />}
              <AchPill t={user.achTitle} />
              <button type="button" className="prof__id" onClick={() => copyText(user.publicId, 'ID скопирован')} aria-label="Скопировать ID">
                ID {user.publicId} <Icon name="copy" size={13} />
              </button>
            </span>
          </div>
          <button type="button" className="prof__gear" aria-label="Настройки" onClick={() => openSheet('settings')}>
            <Icon name="settings" size={20} />
          </button>
        </div>

        <div className="prof__wallet">
          <span className="prof__label">Баланс</span>
          <span className="prof__coins" data-private="balance">
            {formatCoins(user.balance)} <Coin size={22} />
          </span>
          {user.demoBalance > 0 && (
            <span className="prof__demo" data-private="balance">
              <DemoTag /> из них {formatCoins(user.demoBalance)} B демо — платят, когда их хватает на всю цену, выигрыш с них тоже демо
            </span>
          )}
          <div className="prof__wallet-actions">
            <button type="button" className="btn btn--primary" onClick={() => openSheet('deposit')} data-private="money">
              <Icon name="plus" size={18} /> Пополнить
            </button>
            <button type="button" className="btn btn--ghost" disabled={(!items.length && !openWd) || frozen} onClick={() => openWithdraw()} data-private="money">
              <Icon name="arrowUp" size={18} /> {openWd ? WITHDRAW_STATUS_LABEL[openWd.status] : 'Вывод'}
            </button>
          </div>
        </div>

        {/* «BC Glass» (2026-11-28, the owner's references): iOS-style grouped rows with a coloured icon square. */}
        <IosGroup title="Награды">
          <IosRow href={routeHref('bonuses')} tone="gold" icon="bonus" label="Бонусы" />
          <IosRow href={routeHref('quests')} tone="green" icon="quests" label="Задания и тикеты" value={formatCoins(user.tickets)} />
          <IosRow href={routeHref('referrals')} tone="violet" icon="friends" label="Реферальная программа" value={user.refBalance > 0 ? `${formatCoins(user.refBalance)} B` : undefined} />
          <IosRow href={routeHref('achievements')} tone="orange" icon="trophy" label="Достижения" />
          <IosRow href={routeHref('leaders')} tone="sky" icon="crown" label="Лидеры недели" />
        </IosGroup>
        <IosGroup title="Ещё">
          <IosRow onClick={() => openSheet('settings')} tone="grey" icon="sliders" label="Настройки" />
          <IosRow onClick={() => openSheet('fair')} tone="blue" icon="shield" label="Честная игра" />
          <IosRow onClick={() => openTelegramLink(NEWS_URL)} tone="sky" icon="send" label="Telegram-канал" />
          <IosRow onClick={() => openTelegramLink(SUPPORT_URL)} tone="orange" icon="support" label="Связаться с поддержкой" />
        </IosGroup>
        {(user.media || user.isAdmin) && (
          <IosGroup title="Панели">
            {(user.media || user.isAdmin) && <IosRow href={routeHref('media')} tone="red" icon="media" label="Медиа-панель" />}
            {user.isAdmin && <IosRow href={routeHref('admin')} tone="red" icon="shield" label="Админ-панель" />}
          </IosGroup>
        )}

        <ProfileRank rank={user.rank} deposited={user.deposited} />
      </div>

      <PlayerSearch />

      <div className="prof-stats">
        <div className="prof-stats__grid">
          {(
            [
              ['Кейсов', user.stats.casesOpened],
              ['Апгрейдов', user.stats.upgrades],
              ['Дайсов', user.stats.diceRolls],
              ['Крашей', user.stats.crashRounds],
            ] as const
          ).map(([label, n]) => (
            <div key={label} className="prof-stats__cell">
              <b>{formatCoins(n)}</b>
              <span>{label}</span>
            </div>
          ))}
          <div className="prof-stats__cell prof-stats__cell--wide">
            <b>
              {formatCoins(user.stats.withdrawn)} <Coin size={16} />
            </b>
            <span>Выведено</span>
          </div>
        </div>
        {best ? (
          <div className={cx('prof-best', `tier-${tierOf(best.price)}`)}>
            <img src={best.image} alt="" />
            <span className="prof-best__body">
              <span className="prof-best__label">Лучший дроп</span>
              <span className="prof-best__name">{best.name}</span>
              <span className="prof-best__price">
                {formatCoins(best.price)} <Coin size={15} />
              </span>
            </span>
          </div>
        ) : (
          <p className="hint hint--left">Лучшего дропа пока нет — открой кейс или сыграй в апгрейдер.</p>
        )}
      </div>

      <div className="panel">
        <button type="button" className="panel__toggle" aria-expanded={historyOpen} onClick={() => setHistoryOpen((o) => !o)}>
          <span>
            <span className="panel__title">Активность</span>
            <span className="panel__big">Общая история</span>
          </span>
          <Icon name="chevronDown" className={cx('panel__chev', historyOpen && 'is-open')} />
        </button>
        {historyOpen && (
          <div className="history-list">
            {history.isPending && <p className="hint hint--left">Загружаем…</p>}
            {history.data?.length === 0 && <p className="hint hint--left">Пока пусто — самое время сыграть.</p>}
            {history.data?.map((h) => {
              const b = h.brainrotId ? catalog.byId.get(h.brainrotId) : null;
              return (
                <div key={h.id} className={cx('history-row', h.win ? 'is-win' : 'is-lose')}>
                  {b ? <BrainrotThumb brainrot={b} size={38} /> : <span className="history-row__dot" aria-hidden="true" />}
                  <span className="history-row__body">
                    <span className="history-row__game">
                      {GAME_LABEL[h.game] ?? h.game}
                      {h.demo && <DemoTag className="history-row__demo" />}
                    </span>
                    <span className="history-row__what">
                      {h.win ? [b?.name, h.coins ? `${formatCoins(h.coins)} B` : null].filter(Boolean).join(' + ') || 'Выигрыш' : 'Проигрыш'}
                    </span>
                  </span>
                  <time className="history-row__time">{time.format(h.at)}</time>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="panel" data-tour="inventory">
        <div className="panel__row">
          <div>
            <h2 className="panel__title">Инвентарь</h2>
            <p className="panel__sub" data-private="balance">
              {items.length} шт. · {formatCoins(inventoryValue)} <Coin size={13} />
            </p>
            <WagerChip wager={me.user.wager} />
          </div>
          <div className="panel__actions">
            <button
              type="button"
              className={cx('btn btn--sm', openWd ? 'btn--primary' : 'btn--ghost')}
              disabled={(!items.length && !openWd) || frozen}
              onClick={() => openWithdraw()}
              data-private="money"
            >
              {openWd ? `Вывод · ${WITHDRAW_STATUS_LABEL[openWd.status]}` : 'Вывод'}
            </button>
            <button type="button" className="btn btn--ghost btn--sm" disabled={!sellable.length || frozen || busy} onClick={() => setConfirmSellAll(true)}>
              Продать всё
            </button>
          </div>
        </div>
        {confirmSellAll && (
          <div className="confirm">
            <p>
              Продать {sellable.length} шт. за {formatCoins(sellableValue)} B?{sellable.length < items.length ? ' Брейнроты на выводе останутся.' : ''}
            </p>
            <div className="confirm__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirmSellAll(false)}>
                Отмена
              </button>
              <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={() => sell({ all: true })}>
                Продать всё
              </button>
            </div>
          </div>
        )}
        {demoCount > 0 && (
          <div className="inv-filter" role="tablist" aria-label="Какие брейнроты показать">
            {(
              [
                ['all', `Все · ${items.length}`],
                ['own', `Свои · ${items.length - demoCount}`],
                ['demo', `Демо · ${demoCount}`],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={invFilter === k} className={cx('inv-filter__btn', invFilter === k && 'is-on', k === 'demo' && 'is-demo')} onClick={() => setInvFilter(k)}>
                {label}
              </button>
            ))}
          </div>
        )}
        {items.length === 0 ? (
          <EmptyState
            icon="box"
            title="Инвентарь пуст"
            text="Открой кейс — брейнроты появятся здесь."
            action={
              <a className="btn btn--primary" href={routeHref('home')}>
                К кейсам
              </a>
            }
          />
        ) : (
          <div className="inv-grid">
            {visible.map((item) => {
              const b = catalog.byId.get(item.brainrotId)!;
              if (item.withdrawalId) {
                // Locked: tapping it opens the withdrawal (status, «Отменить»).
                return (
                  <button key={item.id} type="button" className={cx('inv-card inv-card--locked', `tier-${tierOf(b.price)}`)} onClick={() => openWithdraw()}>
                    <img src={b.image} alt="" loading="lazy" />
                    <span className="inv-card__name">{b.name}</span>
                    <span className="inv-card__price">
                      {formatCoins(b.price)} <Coin size={13} />
                    </span>
                    <span className="inv-card__lock">НА ВЫВОДЕ</span>
                  </button>
                );
              }
              return (
                <div key={item.id} className={cx('inv-card', `tier-${tierOf(b.price)}`, item.demo && 'inv-card--demo')}>
                  <img src={b.image} alt="" loading="lazy" />
                  {item.demo && <DemoTag corner />}
                  <span className="inv-card__name">{b.name}</span>
                  <span className="inv-card__price">
                    {formatCoins(b.price)} <Coin size={13} />
                  </span>
                  <span className="inv-card__acts">
                    <button type="button" className="btn btn--primary btn--sm" disabled={frozen || busy} onClick={() => sell({ itemIds: [item.id] })}>
                      Продать
                    </button>
                    {item.demo ? (
                      // A demo gift never leaves the game: no «Вывод» button to tap in vain.
                      <span className="inv-card__demo-note">Не выводится</span>
                    ) : (
                      <button type="button" className="btn btn--ghost btn--sm inv-card__wd" aria-label="Вывести" title="Вывести" disabled={frozen || !!openWd} onClick={() => openWithdraw(item.id)} data-private="money">
                        <Icon name="arrowUp" size={16} />
                      </button>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!!withdrawals.data?.length && (
        <div className="panel">
          <h2 className="panel__title">История выводов</h2>
          <div className="history-list">
            {withdrawals.data.map((w) => {
              const b = w.items[0] ? catalog.byId.get(w.items[0].brainrotId) : undefined;
              const pieces = w.items.reduce((s, i) => s + i.count, 0);
              return (
                <button key={w.id} type="button" className={cx('history-row', `wd-${w.status}`)} onClick={() => isOpenWithdrawal(w) && openWithdraw()}>
                  {b && <BrainrotThumb brainrot={b} size={38} />}
                  <span className="history-row__body">
                    <span className="history-row__game">
                      #{w.id} · {time.format(w.createdAt)}
                      {w.scheduledAt && w.status === 'scheduled' ? ` · на ${formatMsk(w.scheduledAt)}` : ''}
                    </span>
                    <span className="history-row__what">
                      {w.items.map((i) => (i.count > 1 ? `${i.name} ×${i.count}` : i.name)).join(', ')} · {pieces} шт. · {formatCoins(w.value)} B
                    </span>
                  </span>
                  <span className={cx('pill', w.status === 'done' && 'pill--green', (w.status === 'rejected' || w.status === 'expired') && 'pill--red', isOpenWithdrawal(w) && 'pill--gold')}>
                    {WITHDRAW_STATUS_LABEL[w.status]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="panel">
        <h2 className="panel__title">Промокод</h2>
        <p className="panel__sub">Введи код — монеты, предмет, открытие кейса, бонус к депозиту или код друга.</p>
        <PromoForm inline />
      </div>

    </section>
  );
}

type Tone = 'gold' | 'green' | 'violet' | 'orange' | 'sky' | 'blue' | 'grey' | 'red';

function IosGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="ios-group">
      <h2 className="ios-group__title">{title}</h2>
      <div className="ios-group__list">{children}</div>
    </section>
  );
}

function IosRow({ href, onClick, tone, icon, label, value }: { href?: string; onClick?: () => void; tone: Tone; icon: GlyphName; label: string; value?: string }) {
  const body = (
    <>
      <span className={`ios-row__ico ios-row__ico--${tone}`} aria-hidden="true">
        <Glyph name={icon} size={18} flat />
      </span>
      <span className="ios-row__label">{label}</span>
      {value && <span className="ios-row__value">{value}</span>}
      <Icon name="chevronRight" size={18} className="ios-row__chev" />
    </>
  );
  return href ? (
    <a className="ios-row" href={href}>
      {body}
    </a>
  ) : (
    <button type="button" className="ios-row" onClick={onClick}>
      {body}
    </button>
  );
}
