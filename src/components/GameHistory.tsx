import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../api/client';
import { useCatalog } from '../api/queries';
import { cx, formatCoins } from '../lib/format';
import { Coin } from './Coin';
import { Icon } from './Icon';

interface Row {
  id: number;
  game: string;
  win: boolean;
  stake: number;
  brainrotId: string | null;
  coins: number;
  at: number;
}

/**
 * «История действий» under a game (2026-11-27, the owner's sketch): folded by default; opened, it shows the player's
 * own last rounds of this game from /api/history (the last 40 drops of every game, filtered here).
 */
export function GameHistory({ game, title = 'История действий' }: { game: string; title?: string }) {
  const [open, setOpen] = useState(false);
  const catalog = useCatalog();
  const q = useQuery({ queryKey: ['history'], queryFn: () => api<Row[]>('/api/history'), enabled: open, staleTime: 0 });
  const rows = (q.data ?? []).filter((r) => r.game === game).slice(0, 15);
  return (
    <section className={cx('ghist', open && 'is-open')}>
      <button type="button" className="ghist__head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{title}</span>
        <Icon name="chevronDown" size={18} />
      </button>
      {open && (
        <ul className="ghist__list">
          {q.isLoading && <li className="ghist__empty">Загружаем…</li>}
          {!q.isLoading && rows.length === 0 && <li className="ghist__empty">Пока пусто — сыграй первый раз</li>}
          {rows.map((r) => {
            const b = r.brainrotId ? catalog.byId.get(r.brainrotId) : null;
            return (
              <li key={r.id} className={cx('ghist__row', r.win ? 'is-win' : 'is-lose')}>
                {b ? <img src={b.image} alt="" width={36} height={36} /> : <span className="ghist__dot" />}
                <span className="ghist__text">
                  <b>{r.win ? (b ? b.name : 'Выигрыш') : 'Мимо'}</b>
                  <small>{new Date(r.at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</small>
                </span>
                <span className="ghist__sum">
                  <Coin size={12} /> {formatCoins(r.win ? (b?.price ?? r.coins) : r.stake)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
