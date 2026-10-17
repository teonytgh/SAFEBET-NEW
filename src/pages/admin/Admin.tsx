import { Icon, type IconName } from '../../components/Icon';
import { useMe } from '../../api/queries';
import { cx, formatCoins } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { Catalog, Cases, Promos, Titles } from './Content';
import { Admins, Blacklist, Give, Media, Punish, Users } from './People';
import { ItemDeposits } from './Deposits';
import { Logs, Luck, Maintenance, Payments, Withdrawals } from './System';
import { Card, type AdminApi, type Data, useAdminQuery } from './ui';

export const SECTIONS: { id: string; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Обзор', icon: 'gauge' },
  { id: 'give', label: 'Выдача', icon: 'gift' },
  { id: 'punish', label: 'Наказания', icon: 'shield' },
  { id: 'blacklist', label: 'Чёрный список', icon: 'close' },
  { id: 'promos', label: 'Промокоды', icon: 'tag' },
  { id: 'media', label: 'Медиа', icon: 'sparkle' },
  { id: 'maintenance', label: 'Тех. работы', icon: 'settings' },
  { id: 'catalog', label: 'Каталог', icon: 'box' },
  { id: 'cases', label: 'Кейсы', icon: 'bag' },
  { id: 'titles', label: 'Титулы', icon: 'trophy' },
  { id: 'users', label: 'Игроки', icon: 'home' },
  { id: 'withdrawals', label: 'Выводы', icon: 'arrowDown' },
  { id: 'payments', label: 'Платежи', icon: 'star' },
  { id: 'deposits', label: 'Пополнения', icon: 'box' },
  { id: 'luck', label: 'x2 Удача', icon: 'sparkle' },
  { id: 'admins', label: 'Админы', icon: 'shield' },
  { id: 'logs', label: 'Журнал', icon: 'quests' },
];

export function Admin({ section }: { section: string | null }) {
  const current = SECTIONS.find((s) => s.id === section)?.id ?? 'overview';
  return (
    <section className="admin" aria-labelledby="admin-title">
      <h1 id="admin-title" className="page-title">
        Админ-панель
      </h1>
      <nav className="admin-nav" aria-label="Разделы админки">
        {SECTIONS.map((s) => (
          <a key={s.id} href={routeHref('admin', s.id)} className={cx('admin-nav__link', current === s.id && 'is-on')} aria-current={current === s.id ? 'page' : undefined}>
            <Icon name={s.icon} size={16} />
            {s.label}
          </a>
        ))}
      </nav>
      <div className="admin__body">
        {current === 'overview' && <Overview />}
        {current === 'give' && <Give />}
        {current === 'punish' && <Punish />}
        {current === 'blacklist' && <Blacklist />}
        {current === 'promos' && <Promos />}
        {current === 'media' && <Media />}
        {current === 'maintenance' && <Maintenance />}
        {current === 'catalog' && <Catalog />}
        {current === 'cases' && <Cases />}
        {current === 'titles' && <Titles />}
        {current === 'users' && <Users />}
        {current === 'withdrawals' && <Withdrawals />}
        {current === 'payments' && <Payments />}
        {current === 'deposits' && <ItemDeposits />}
        {current === 'luck' && <Luck />}
        {current === 'admins' && <Admins />}
        {current === 'logs' && <Logs />}
      </div>
    </section>
  );
}

const TILES: { key: string; label: string; coins?: boolean }[] = [
  { key: 'users', label: 'Игроков' },
  { key: 'active24', label: 'Активны за 24 ч' },
  { key: 'games24', label: 'Игр за 24 ч' },
  { key: 'cases_total', label: 'Кейсов открыто' },
  { key: 'stars24', label: 'Звёзд за 24 ч' },
  { key: 'stars', label: 'Звёзд всего' },
  { key: 'coins', label: 'Монет на балансах', coins: true },
  { key: 'items', label: 'Предметов у игроков' },
  { key: 'withdrawals', label: 'Выводов в очереди' },
  { key: 'bans', label: 'Активных банов' },
  { key: 'freezes', label: 'Заморозок' },
];

function Overview() {
  const me = useMe();
  const stats = useAdminQuery<Data<typeof AdminApi.stats>>(['stats'], '/stats');
  return (
    <>
      <Card title={`Привет, ${me.user.username ? `@${me.user.username}` : me.user.name}`}>
        <p className="acard__text">{me.user.isOwner ? 'Ты владелец — доступно всё, включая управление админами.' : 'Ты админ. Управлять админами могут только владельцы.'}</p>
      </Card>
      <div className="atiles">
        {TILES.map((t) => (
          <div key={t.key} className={cx('atile', t.key === 'withdrawals' && (stats.data?.withdrawals ?? 0) > 0 && 'is-alert')}>
            <span className="atile__value">{stats.data ? formatCoins(stats.data[t.key] ?? 0) : '…'}</span>
            <span className="atile__label">{t.label}</span>
          </div>
        ))}
      </div>
      <div className="ashortcuts">
        {SECTIONS.slice(1).map((s) => (
          <a key={s.id} className="ashortcut" href={routeHref('admin', s.id)}>
            <Icon name={s.icon} size={20} />
            {s.label}
          </a>
        ))}
      </div>
    </>
  );
}
