import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Coin } from '../components/Coin';
import { Glyph } from '../components/Glyph';
import { Krash } from '../components/goo/Krash';
import { HelpLine } from '../components/goo/SheetPane';
import { useHat } from '../components/goo/hat';
import { RankBadge } from '../components/RankBadge';
import { api, errorMessage } from '../api/client';
import { act, setMe, useCatalog } from '../api/queries';
import { RANKS, RANK_GIFT_TURNOVER } from '../../shared/ranks';
import { cx, formatCoins } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/ranks.css';

interface RankState {
  rank: number;
  deposited: number;
  played: number;
  next: { level: number; from: number } | null;
  gifts: { level: number; gift: number; needPlayed: number; taken: boolean; reached: boolean; ready: boolean }[];
}

/** «Брейнрот-ранги»: the VIP club — the rank from everything deposited, its cashback and a one-time gift per rank. */
export function Ranks() {
  const catalog = useCatalog();
  const hat = useHat();
  const state = useQuery({ queryKey: ['ranks'], queryFn: () => api<RankState>('/api/ranks'), staleTime: 15_000 });
  const [busy, setBusy] = useState<number | null>(null);
  const s = state.data;
  const rank = RANKS[s?.rank ?? 0]!;
  const next = s?.next ? RANKS[s.next.level]! : null;
  const toNext = next && s ? Math.max(0, next.from - s.deposited) : 0;
  const share = next && s ? Math.min(1, (s.deposited - rank.from) / (next.from - rank.from)) : 1;

  async function claim(level: number) {
    if (busy !== null) return;
    setBusy(level);
    try {
      const r = await act<{ brainrotId: string | null; coins: number; value: number }>(`/api/ranks/${level}/claim`);
      setMe(r.me);
      void state.refetch();
      const b = r.result.brainrotId ? catalog.byId.get(r.result.brainrotId) : null;
      sfx.bigWin();
      haptic('success');
      toast(`Подарок ранга «${RANKS[level]!.name}»: ${b ? b.name : `${formatCoins(r.result.coins)} B`}`, 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(null);
    }
  }

  const ready = s?.gifts.filter((g) => g.ready) ?? [];

  return (
    <section className="rks" aria-labelledby="ranks-title">
      <h1 id="ranks-title" className="page-title">
        Брейнрот-ранги
      </h1>
      <div className={cx('rks-hero', `rk-${rank.tier}`)}>
        <i className="rks-hero__rays g-rays" aria-hidden="true" />
        <RankBadge rank={rank} size={112} />
        <div className="rks-hero__who">
          <small>Твой ранг</small>
          <b>{rank.name}</b>
          <span>
            Кэшбэк <b>{rank.cashback}%</b> по пятницам
          </span>
        </div>
        {s && (
          <div className="rks-hero__way">
            <span className="g-bar" aria-hidden="true">
              <i style={{ '--f': share } as React.CSSProperties} />
            </span>
            <p>
              <span>Пополнено {formatCoins(s.deposited)} B</span>
              <span>{next ? `до «${next.name}» ещё ${formatCoins(toNext)} B` : 'высший ранг'}</span>
            </p>
          </div>
        )}
      </div>
      {ready.map((g) => (
        <button key={g.level} type="button" className="btn btn--primary btn--lg btn--block" disabled={busy !== null} onClick={() => void claim(g.level)}>
          <Glyph name="bonus" size={26} /> {busy === g.level ? 'Открываем…' : `Забрать подарок «${RANKS[g.level]!.name}»`}
        </button>
      ))}

      <div className="tower">
        <img className="tower__bell" src="/goo/prof/bell.svg" width={120} height={84} alt="" decoding="async" />
        <ol className="tower__list">
          {[...RANKS].reverse().map((r) => {
            const gift = s?.gifts.find((g) => g.level === r.level);
            const reached = (s?.rank ?? 0) >= r.level;
            const fill = reached ? 1 : r.level === rank.level + 1 ? share : 0;
            return (
              <li key={r.level} className={cx('tstep', `rk-${r.tier}`, reached && 'is-reached', r.level === rank.level && 'is-now')} style={{ '--f': fill } as React.CSSProperties} aria-current={r.level === rank.level ? 'true' : undefined}>
                <RankBadge rank={r} size={64} />
                <div className="tstep__plate">
                  <span className="tstep__name">
                    <b>{r.name}</b>
                    <small>{r.from ? `от ${formatCoins(r.from)} B пополнений` : 'с первого дня'}</small>
                  </span>
                  <span className="tstep__perk">
                    <b>{r.cashback}%</b>
                    <small>кэшбэк</small>
                  </span>
                  {r.gift > 0 && (
                    <span className={cx('tstep__gift', gift?.taken && 'is-taken', gift?.ready && 'is-ready')}>
                      <Glyph name="bonus" size={22} />
                      <span>
                        {gift?.taken ? (
                          'Подарок получен'
                        ) : (
                          <>
                            Подарок {formatCoins(r.gift)} <Coin size={14} />
                          </>
                        )}
                      </span>
                      {!gift?.taken && !gift?.ready && gift && reached && s && <small>сыграй ещё {formatCoins(Math.max(0, gift.needPlayed - s.played))} B</small>}
                      {gift?.ready && <small>ждёт тебя</small>}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <div className="tower__foot" aria-hidden="true">
          <Krash pose="stand" mood={rank.level >= 3 ? 'win' : 'sly'} hat={hat} />
          <img src="/goo/prof/mallet.svg" width={84} height={96} alt="" />
        </div>
      </div>
      <HelpLine
        more={
          <>
            <p>Ранг растёт от суммы всех пополнений (звёзды и брейнроты) и никогда не падает.</p>
            <p>
              Кэшбэк — это доля недельного проигрыша в кейсах и батлах, его забирают по пятницам в <a href={routeHref('bonuses')}>«Бонусах»</a>.
            </p>
            <p>Подарок ранга — брейнрот, он открывается, когда сыграешь в кейсах и батлах на сумму в {RANK_GIFT_TURNOVER} раза больше порога ранга.</p>
            <p>Крупные ранги админы видят в очереди выводов.</p>
          </>
        }
      >
        Как растёт ранг и открываются подарки
      </HelpLine>
    </section>
  );
}
