import { useQuery } from '@tanstack/react-query';
import { Coin } from './Coin';
import { MediaBadge } from './MediaBadge';
import { Sheet } from './Sheet';
import { TitleBadges } from './TitleBadge';
import { Scene } from './WithdrawSheet';
import { Locker, Shelves } from './goo/Locker';
import { ParkPass } from './goo/ParkPass';
import { BestDrop, StatStickers } from './goo/ProfStickers';
import { SheetPane } from './goo/SheetPane';
import { api, errorMessage } from '../api/client';
import { useCatalog } from '../api/queries';
import type { PublicProfile } from '../../server/players';
import { formatCoins } from '../lib/format';
import { closePlayer, useUi } from '../store/ui';

const joined = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

/** Another player's profile, opened from the top drop: stats, best drop and what they hold — never their balance. */
export function PlayerSheet() {
  const { player } = useUi();
  const catalog = useCatalog();
  const profile = useQuery({
    queryKey: ['player', player],
    queryFn: () => api<PublicProfile>(`/api/players/${player}`),
    enabled: !!player,
    staleTime: 20_000,
  });
  const p = profile.data;
  // Only the Telegram name: other players never see the @username.
  const display = p?.name ?? '';
  const best = p?.bestDrop ? catalog.byId.get(p.bestDrop.brainrotId) : null;
  const items = (p?.inventory ?? []).flatMap((i) => {
    const b = catalog.byId.get(i.brainrotId);
    return b ? [{ b, count: i.count, demo: i.demo ?? 0 }] : [];
  });
  const total = items.reduce((s, i) => s + i.b.price * i.count, 0);

  return (
    <Sheet open={!!player} onClose={closePlayer} title="Профиль игрока" className="psheet">
      <SheetPane>
        {profile.isPending && <p className="pane__note">Загружаем профиль…</p>}
        {profile.isError && (
          <div className="pstate">
            <Scene tone="grape" mood="sleep" />
            <p className="pstate__text">{errorMessage(profile.error)}</p>
          </div>
        )}
        {p && (
          <>
            <ParkPass
              user={p}
              name={display}
              publicId={player ?? undefined}
              tone="rk-rare"
              title="Гость парка"
              sub={`В игре с ${joined.format(p.joinedAt)}`}
              badges={
                <>
                  <TitleBadges titles={p.titles} owner={display} />
                  {p.media && <MediaBadge platform={p.media} />}
                </>
              }
            />
            <div className="prf-brag">
              <BestDrop b={best ?? null} />
              <StatStickers stats={p.stats} />
            </div>
            <Locker
              title="Шкафчик"
              sub={
                <>
                  {formatCoins(items.reduce((s, i) => s + i.count, 0))} шт. · {formatCoins(total)} <Coin size={15} />
                </>
              }
            >
              {items.length ? (
                <Shelves cells={items.map(({ b, count, demo }) => ({ key: b.id, b, count, demo: demo > 0, title: demo ? `${b.name} — из них демо: ${demo}` : b.name }))} />
              ) : (
                <p className="locker__void">Пусто — всё продано или выведено.</p>
              )}
            </Locker>
            {items.some((i) => i.demo > 0) && <p className="pane__note">Значок колбы — выдано игроку для демо: играть можно, вывести нельзя.</p>}
          </>
        )}
      </SheetPane>
    </Sheet>
  );
}
