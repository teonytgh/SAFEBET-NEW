import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe } from '../api/queries';
import { ACH_GROUPS, TIER_LABEL, type AchGroup, type AchTier } from '../../shared/achievements';
import { cx, formatCoins } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';

export const ACH_KEY = ['achievements'] as const;

interface AchView {
  id: string;
  group: AchGroup;
  tier: AchTier;
  title: string;
  desc: string;
  icon: string | null;
  secret: boolean;
  goal: number;
  value: number | null;
  at: number | null;
  percent: number;
}

type Filter = 'all' | 'got' | AchGroup;

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

/** «у 3,4% игроков», «меньше чем у 0,1%», «ни у кого». */
function rarity(p: number) {
  if (p <= 0) return 'пока ни у кого';
  if (p < 0.1) return 'меньше чем у 0,1% игроков';
  return `у ${String(p).replace('.', ',')}% игроков`;
}

/**
 * «Достижения» (2026-11-07, the owner): 136 achievements, each one a title — earned by playing, worn next to the name.
 * No prizes. Secret ones show «???» until earned.
 */
export function Achievements() {
  const [filter, setFilter] = useState<Filter>('all');
  const [busy, setBusy] = useState<string | null>(null);
  const { data, isLoading, isError } = useQuery({ queryKey: ACH_KEY, queryFn: () => api<{ worn: string | null; items: AchView[] }>('/api/achievements') });

  const items = useMemo(() => data?.items ?? [], [data]);
  const got = items.filter((a) => a.at !== null).length;
  const worn = items.find((a) => a.id === data?.worn) ?? null;
  const shown = useMemo(() => {
    const list = filter === 'all' ? items : filter === 'got' ? items.filter((a) => a.at !== null) : items.filter((a) => a.group === filter);
    // Earned first (newest on top), then the closest to done.
    return [...list].sort((a, b) => (b.at ?? 0) - (a.at ?? 0) || (b.value ?? 0) / b.goal - (a.value ?? 0) / a.goal);
  }, [items, filter]);

  const wear = async (id: string | null) => {
    if (busy) return;
    setBusy(id ?? 'off');
    try {
      const r = await act<{ worn: string | null }>('/api/achievements/wear', { id });
      if (r.me) setMe(r.me);
      queryClient.setQueryData(ACH_KEY, (old: typeof data) => (old ? { ...old, worn: r.result.worn } : old));
      sfx.coin();
      haptic('success');
      toast(id ? 'Титул надет' : 'Титул снят');
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="ach" aria-labelledby="ach-title">
      <h1 id="ach-title" className="page-title">
        Достижения
      </h1>
      <div className="ach-head">
        <div className="ach-head__count">
          <b>{got}</b>
          <span>из {items.length || '…'}</span>
        </div>
        <div className="ach-head__bar" aria-hidden="true">
          <i style={{ transform: `scaleX(${items.length ? got / items.length : 0})` }} />
        </div>
        <p className="ach-head__note">Каждое достижение — титул. Надень любой полученный, и его увидят рядом с твоим именем.</p>
        {worn && (
          <div className={cx('ach-worn', `ach-tier--${worn.tier}`)}>
            {worn.icon && <img src={`/brainrots/${worn.icon}.webp`} alt="" />}
            <span>
              <small>Сейчас надет</small>
              <b>{worn.title}</b>
            </span>
            <button type="button" className="btn btn--ghost btn--sm" disabled={!!busy} onClick={() => wear(null)}>
              Снять
            </button>
          </div>
        )}
      </div>

      <div className="ach-filters" role="tablist" aria-label="Разделы">
        {([['all', 'Все'], ['got', `Полученные · ${got}`], ...ACH_GROUPS.map((g) => [g.id, g.label])] as [Filter, string][]).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={filter === id} className={cx('chip', filter === id && 'is-active')} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>

      {isLoading && <p className="hint">Загружаем…</p>}
      {isError && <p className="hint">Не получилось загрузить достижения</p>}
      {!isLoading && !shown.length && <p className="hint">Здесь пока пусто — играй, и титулы появятся.</p>}

      <ul className="ach-grid">
        {shown.map((a) => {
          const done = a.at !== null;
          const isWorn = data?.worn === a.id;
          const p = a.value === null ? 0 : Math.min(1, a.value / a.goal);
          return (
            <li key={a.id} className={cx('ach-card', `ach-tier--${a.tier}`, done && 'is-done', isWorn && 'is-worn', a.secret && !done && 'is-secret')}>
              <span className="ach-card__art">{a.icon ? <img src={`/brainrots/${a.icon}.webp`} alt="" loading="lazy" /> : <b aria-hidden="true">?</b>}</span>
              <span className="ach-card__body">
                <span className="ach-card__tier">{TIER_LABEL[a.tier]}</span>
                <b className="ach-card__title">{a.title}</b>
                <span className="ach-card__desc">{a.desc}</span>
                {done ? (
                  <span className="ach-card__meta">
                    Получено {dateFmt.format(a.at!)} · {rarity(a.percent)}
                  </span>
                ) : a.value !== null ? (
                  <span className="ach-card__prog">
                    <span className="ach-card__track" aria-hidden="true">
                      <i style={{ transform: `scaleX(${p})` }} />
                    </span>
                    <small>
                      {formatCoins(a.value)} / {formatCoins(a.goal)} · {rarity(a.percent)}
                    </small>
                  </span>
                ) : (
                  <span className="ach-card__meta">{rarity(a.percent)}</span>
                )}
              </span>
              {done && (
                <button
                  type="button"
                  className={cx('btn btn--sm', isWorn ? 'btn--ghost' : 'btn--primary')}
                  disabled={!!busy || isWorn}
                  onClick={() => wear(a.id)}
                >
                  {isWorn ? 'Надет' : 'Надеть'}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
