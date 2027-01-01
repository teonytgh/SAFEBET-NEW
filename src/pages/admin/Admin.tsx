import { TestersAdmin } from './TestersAdmin';
import { MailAdmin } from './MailAdmin';
import { WinterAdmin } from './WinterAdmin';
import { MachinesAdmin } from './MachinesAdmin';
import { Music } from './Music';
import '../../styles/admin.css';
import '../../styles/goo/admin.css';
import { useState } from 'react';
import { Glyph, type GooIcon } from '../../components/Glyph';
import { Icon, type IconName } from '../../components/Icon';
import { Sheet } from '../../components/Sheet';
import { useMe } from '../../api/queries';
import { cx, formatCoins } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { Catalog, Cases, Promos, Titles } from './Content';
import { Admins, Blacklist, Give, Media, Punish, Users } from './People';
import { ItemDeposits } from './Deposits';
import { AdminGiveaways } from './Giveaways';
import { Announce } from './Owner';
import { Economy, Sources } from './Growth';
import { Logs, Luck, Maintenance, Payments, Withdrawals } from './System';
import { type AdminApi, type Data, useAdminQuery } from './ui';

export const SECTIONS: { id: string; label: string; icon: IconName; owner?: boolean }[] = [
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
  { id: 'luck', label: 'Ивенты', icon: 'sparkle' },
  { id: 'music', label: 'Музыка и снег', icon: 'volume' },
  { id: 'giveaways', label: 'Розыгрыши', icon: 'trophy' },
  { id: 'admins', label: 'Админы', icon: 'shield' },
  { id: 'logs', label: 'Журнал', icon: 'quests' },
  { id: 'winter', label: 'Новый год', icon: 'sparkle', owner: true },
  { id: 'machines', label: 'Автоматы', icon: 'box', owner: true },
  { id: 'economy', label: 'Экономика', icon: 'gauge', owner: true },
  { id: 'sources', label: 'Источники', icon: 'users', owner: true },
  { id: 'announce', label: 'Рассылка', icon: 'bot', owner: true },
];

/** How the sections are grouped in the navigation; one that isn't named here lands in «Ещё» with its own icon. */
const GROUPS: { title: string; ids: string[] }[] = [
  { title: 'Каждый день', ids: ['withdrawals', 'deposits', 'users', 'give', 'punish', 'blacklist'] },
  { title: 'Кейсы и каталог', ids: ['cases', 'catalog', 'machines', 'promos', 'titles'] },
  { title: 'События', ids: ['luck', 'giveaways', 'winter', 'announce', 'media'] },
  { title: 'Деньги и отчёты', ids: ['payments', 'economy', 'sources', 'logs'] },
  { title: 'Сайт', ids: ['music', 'maintenance', 'admins'] },
];
const SECTION_GLYPH: Record<string, GooIcon> = {
  overview: 'sliders', give: 'bonus', punish: 'skull', blacklist: 'mask', promos: 'tag', media: 'media', maintenance: 'gear', catalog: 'gem', cases: 'chest', machines: 'claw',
  titles: 'medal', users: 'friends', withdrawals: 'send', payments: 'star', deposits: 'wallet', luck: 'bolt', music: 'music', giveaways: 'trophy', admins: 'shield', logs: 'log',
  winter: 'snow', economy: 'cash', sources: 'target', announce: 'megaphone',
};
const glyphOf = (id: string): GooIcon => SECTION_GLYPH[id] ?? 'more';

/** The sections this admin may open: owners also get the economy, the traffic sources, announcements and the danger zone. */
function useSections() {
  const me = useMe();
  return SECTIONS.filter((s) => !s.owner || me.user.isOwner);
}

function useGroups() {
  const sections = useSections();
  const groups = GROUPS.map((g) => ({ title: g.title, items: g.ids.flatMap((id) => sections.filter((s) => s.id === id)) }));
  const named = new Set(['overview', ...GROUPS.flatMap((g) => g.ids)]);
  return [...groups, { title: 'Ещё', items: sections.filter((s) => !named.has(s.id)) }].filter((g) => g.items.length);
}

/** Every section by group: the PC rail, the phone's «Разделы» sheet and the overview draw the same list. */
function SectionGroups({ current, tiles, onPick }: { current?: string; tiles?: boolean; onPick?: () => void }) {
  const groups = useGroups();
  return (
    <>
      {groups.map((g) => (
        <div key={g.title} className="adm-group">
          <h2 className="adm-group__title">{g.title}</h2>
          <div className={tiles ? 'adm-group__tiles' : 'adm-group__rows'}>
            {g.items.map((s) => (
              <a key={s.id} href={routeHref('admin', s.id)} className={cx('adm-link', current === s.id && 'is-on')} aria-current={current === s.id ? 'page' : undefined} onClick={onPick}>
                <Glyph name={glyphOf(s.id)} size={tiles ? 30 : 24} />
                <span>{s.label}</span>
              </a>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function Admin({ section }: { section: string | null }) {
  const sections = useSections();
  const here = sections.find((s) => s.id === section) ?? sections[0]!;
  const current = here.id;
  const [map, setMap] = useState(false);
  return (
    <section className="admin adm" aria-labelledby="admin-title">
      {/* Phone: where you are, always in sight; a tap opens every section. PC: the rail on the left instead. */}
      <button type="button" className="adm-bar" aria-haspopup="dialog" aria-label={`Раздел «${here.label}». Открыть все разделы`} onClick={() => setMap(true)}>
        <Glyph name={glyphOf(current)} size={30} />
        <b>{here.label}</b>
        <span className="adm-bar__go">
          Разделы <Icon name="chevronDown" size={16} />
        </span>
      </button>
      <Sheet open={map} onClose={() => setMap(false)} title="Админка">
        <div className="adm-map">
          <a href={routeHref('admin', 'overview')} className={cx('adm-link adm-link--wide', current === 'overview' && 'is-on')} onClick={() => setMap(false)}>
            <Glyph name="sliders" size={30} />
            <span>Обзор</span>
          </a>
          <SectionGroups current={current} tiles onPick={() => setMap(false)} />
        </div>
      </Sheet>
      <nav className="adm-rail" aria-label="Разделы админки">
        <a href={routeHref('admin', 'overview')} className={cx('adm-link', current === 'overview' && 'is-on')} aria-current={current === 'overview' ? 'page' : undefined}>
          <Glyph name="sliders" size={24} />
          <span>Обзор</span>
        </a>
        <SectionGroups current={current} />
      </nav>
      <h1 id="admin-title" className="adm-title">
        <Glyph name={glyphOf(current)} size={38} />
        {current === 'overview' ? 'Админ-панель' : here.label}
      </h1>
      <div className="admin__body">
        {current === 'overview' && <Overview />}
        {current === 'give' && (
          <>
            <TestersAdmin />
            <Give />
            <MailAdmin />
          </>
        )}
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
        {current === 'giveaways' && <AdminGiveaways />}
        {current === 'admins' && <Admins />}
        {current === 'logs' && <Logs />}
        {current === 'winter' && <WinterAdmin />}
        {current === 'machines' && <MachinesAdmin />}
        {current === 'music' && <Music />}
        {current === 'economy' && <Economy />}
        {current === 'sources' && <Sources />}
        {current === 'announce' && <Announce />}
      </div>
    </section>
  );
}

const TILES: { key: string; label: string }[] = [
  { key: 'online', label: 'Онлайн сейчас' },
  { key: 'active24', label: 'Активны за 24 ч' },
  { key: 'games24', label: 'Игр за 24 ч' },
  { key: 'users', label: 'Игроков всего' },
  { key: 'cases_total', label: 'Кейсов открыто' },
  { key: 'items', label: 'Предметов у игроков' },
  { key: 'coins', label: 'Монет на балансах' },
  { key: 'bans', label: 'Активных банов' },
  { key: 'freezes', label: 'Заморозок' },
];

function Overview() {
  const me = useMe();
  const stats = useAdminQuery<Data<typeof AdminApi.stats>>(['stats'], '/stats');
  const value = (key: string) => (!stats.data ? '…' : stats.data[key] == null ? '—' : formatCoins(stats.data[key] ?? 0));
  const queue = stats.data?.withdrawals ?? 0;
  return (
    <>
      <p className="adm-hello">
        Привет, {me.user.username ? `@${me.user.username}` : me.user.name}! {me.user.isOwner ? 'Ты владелец — доступно всё, включая управление админами.' : 'Ты админ. Управлять админами могут только владельцы.'}
      </p>
      <a className={cx('adm-queue', queue > 0 && 'is-alert')} href={routeHref('admin', 'withdrawals')}>
        <Glyph name="send" size={36} />
        <span>
          <b>{queue > 0 ? 'Выводы ждут' : 'Выводов в очереди нет'}</b>
          <small>{queue > 0 ? 'Назначь время или закрой заявку' : 'Новые придут сюда и в бота'}</small>
        </span>
        <strong>{value('withdrawals')}</strong>
      </a>
      <dl className="adm-stats">
        {TILES.map((t) => (
          <div key={t.key}>
            <dt>{t.label}</dt>
            <dd>{value(t.key)}</dd>
          </div>
        ))}
      </dl>
      <div className="adm-home">
        <SectionGroups tiles />
      </div>
    </>
  );
}
