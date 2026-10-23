import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe } from '../api/queries';
import type { QuestView } from '../../shared/quests';
import { cx, formatCoins } from '../lib/format';
import { timeLeft } from '../lib/halloween';
import { routeHref, type RouteName } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';

const KEY = ['quests'] as const;
/** Where a quest is played. */
const GO: Partial<Record<QuestView['metric'], RouteName>> = { case: 'home', upgrade: 'upgrader', battle: 'battle', friend: 'referrals' };
const UNIT: Record<QuestView['metric'], string> = { case: 'B', upgrade: 'B', battle: 'B', friend: 'друг', days: 'дн.' };

/** «Задания»: play — collect coins. Daily ones reset at 00:00 MSK, weekly ones on Monday. */
export function Quests() {
  const now = useNow(1000);
  const list = useQuery({ queryKey: KEY, queryFn: () => api<QuestView[]>('/api/quests'), staleTime: 15_000 });
  const [busy, setBusy] = useState<string | null>(null);

  async function claim(q: QuestView) {
    if (busy) return;
    setBusy(q.id);
    try {
      const r = await act<{ reward: number; quests: QuestView[] }>(`/api/quests/${q.id}/claim`);
      setMe(r.me);
      queryClient.setQueryData(KEY, r.result.quests);
      sfx.cashout();
      haptic('success');
      toast(`+${formatCoins(r.result.reward)} B за «${q.name}»`, 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void list.refetch();
    } finally {
      setBusy(null);
    }
  }

  const quests = list.data ?? [];
  const groups = [
    { kind: 'daily' as const, title: 'Ежедневные', items: quests.filter((q) => q.kind === 'daily') },
    { kind: 'weekly' as const, title: 'Еженедельные', items: quests.filter((q) => q.kind === 'weekly') },
  ];

  return (
    <section className="quests" aria-labelledby="quests-title">
      <h1 id="quests-title" className="page-title">
        Задания
      </h1>
      <p className="quests__lead">Играй в кейсы, апгрейдер и батлы — забирай монеты за каждое выполненное задание.</p>
      {list.isPending && <p className="hint">Загружаем задания…</p>}
      {groups.map((g) =>
        g.items.length ? (
          <section key={g.kind} className="quests__group" aria-label={g.title}>
            <div className="quests__head">
              <h2 className="section-title">{g.title}</h2>
              <span className="quests__reset">
                <Icon name="clock" size={13} /> новые через {timeLeft(g.items[0]!.endsAt - now)}
              </span>
            </div>
            <ul className="quests__list">
              {g.items.map((q) => {
                const done = q.progress >= q.target;
                const share = Math.min(1, q.progress / q.target);
                const go = GO[q.metric];
                return (
                  <li key={q.id} className={cx('quest', done && 'is-done', q.claimed && 'is-claimed')}>
                    <img className="quest__art" src={`/brainrots/${q.mascot}.webp`} alt="" loading="lazy" />
                    <div className="quest__body">
                      <b className="quest__name">{q.name}</b>
                      <span className="quest__text">{q.text}</span>
                      <span className="quest__bar" aria-hidden="true">
                        <i style={{ transform: `scaleX(${share})` }} />
                      </span>
                      <span className="quest__progress">
                        {formatCoins(Math.min(q.progress, q.target))} / {formatCoins(q.target)} {UNIT[q.metric]}
                      </span>
                    </div>
                    <div className="quest__side">
                      <span className="quest__reward">
                        +{q.reward} <Coin size={13} />
                      </span>
                      {q.claimed ? (
                        <span className="quest__got">
                          <Icon name="check" size={14} /> Получено
                        </span>
                      ) : done ? (
                        <button type="button" className="btn btn--primary btn--sm" disabled={!!busy} onClick={() => void claim(q)}>
                          {busy === q.id ? '…' : 'Забрать'}
                        </button>
                      ) : go ? (
                        <a className="btn btn--ghost btn--sm" href={routeHref(go)}>
                          Играть
                        </a>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null,
      )}
      <p className="hint hint--left">
        Считаются только платные ставки: бесплатные кейсы и ключи в задания не идут. Награду за каждое задание можно забрать один раз
        за день или неделю.
      </p>
    </section>
  );
}
