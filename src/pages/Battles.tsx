import { useQuery } from '@tanstack/react-query';
import type { Brainrot } from '../../shared/types';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Avatar } from '../components/Avatar';
import { CaseArt } from '../components/CaseArt';
import { Coin } from '../components/Coin';
import { Confetti } from '../components/Fx';
import { Glyph } from '../components/Glyph';
import { ArenaFloor, Belt, BotFace, Glove, Mic, PosterBack, RingRopes } from '../components/goo/BattleArt';
import { Bang } from '../components/goo/ButtonArt';
import { Dock } from '../components/goo/Dock';
import { GameHead, reduced } from '../components/goo/G2Bits';
import { useHat } from '../components/goo/hat';
import { Krash, type KrashMood } from '../components/goo/Krash';
import { SpinReel } from '../components/SpinReel';
import { Sheet } from '../components/Sheet';
import { api, errorMessage } from '../api/client';
import { act, queryClient, serverOffset, setMe, useCatalog, useMe } from '../api/queries';
import type { BattleView } from '../../server/battles';
import { round2 } from '../../shared/money';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { navigate, routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import { openPlayer, openSheet } from '../store/ui';
import { tierOf } from '../lib/tier';
import '../styles/goo/battles.css';

const COUNTDOWN_MS = 5000;
const SPIN_MS = 5200;
const REROLL_MS = 2000;
/** More ties than this are skipped straight to the deciding round. */
const SHOWN_REROLLS = 2;

type Player = BattleView['creator'];

const who = (p: Player | null) => (p ? p.name : '—');

const HOW = [
  { icon: 'cases' as const, title: 'Ставишь кейс', text: 'Соперник ставит такой же. Платите поровну, своими монетами.' },
  { icon: 'battle' as const, title: 'Оба открываются разом', text: 'По одному дропу на каждого, шансы те же, что и в обычном кейсе.' },
  { icon: 'trophy' as const, title: 'Дороже — забирает оба', text: 'Одинаковая цена — ничья, каждый остаётся со своим дропом.' },
];
const HOW_NOTE = 'Если за 5 минут никто не зайдёт, кейс просто откроется тебе. Ждать не хочется — сыграй с ботом, правила те же.';

/** The verdict may mount under the dock of a short phone: bring it up just enough. */
const show = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });

/** A fighter's round portrait; the house's bot has our robot for a face. */
function Face({ user, bot, size }: { user: Player | null; bot?: boolean; size: number }) {
  return (
    <span className="bat-face" style={{ width: size, height: size }}>
      {bot ? <BotFace /> : user ? <Avatar user={user} size={size} /> : <b>?</b>}
    </span>
  );
}

export function Battles({ id }: { id: string | null }) {
  return id ? <BattleRoom id={id} /> : <BattleLobby />;
}

// ---------- Lobby ----------

function BattleLobby() {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  // A floating price («Биткоин») could change between the two players' stakes: never in battles (the server refuses).
  const paid = catalog.cases.filter((c) => c.kind === 'paid' && !c.priceCycle && !c.bonus && !c.limit);
  const [caseId, setCaseId] = useState(() => paid[0]?.id ?? null);
  const [busy, setBusy] = useState(false);
  const [creating, setCreating] = useState(false);
  const hat = useHat();
  const list = useQuery({
    queryKey: ['battles'],
    queryFn: () => api<{ waiting: BattleView[]; recent: BattleView[]; mine: BattleView[] }>('/api/battles'),
    refetchInterval: 4000,
    staleTime: 0,
  });
  const kase = paid.find((c) => c.id === caseId) ?? null;
  // Battles take the player's own coins only (iteration 35): demo coins don't count here.
  const own = round2(me.user.balance - me.user.demoBalance);
  const short = kase ? own < kase.price : false;
  const frozen = !!me.user.frozen;

  async function create() {
    if (!kase || busy) return;
    setBusy(true);
    try {
      const r = await act<BattleView>('/api/battles', { caseId: kase.id });
      setMe(r.me);
      queryClient.setQueryData(['battle', String(r.result.id)], r.result);
      sfx.coin();
      navigate('battle', String(r.result.id));
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function join(b: BattleView) {
    setBusy(true);
    try {
      const r = await act<BattleView>(`/api/battles/${b.id}/join`);
      queryClient.setQueryData(['battle', String(b.id)], r.result);
      // The result lands after the countdown + spin; the balance updates now.
      setMe(r.me);
      navigate('battle', String(b.id));
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void list.refetch();
    } finally {
      setBusy(false);
    }
  }

  const waiting = list.data?.waiting ?? [];
  const mine = list.data?.mine ?? [];
  const recent = list.data?.recent ?? [];
  const openCreate = () => {
    sfx.tap();
    setCreating(true);
  };

  return (
    <section className="bat" aria-labelledby="battles-title">
      <GameHead id="battles-title" title="Кейс-батлы" how="Правила ринга" steps={HOW} note={HOW_NOTE} />

      <div className="bat-main">
        <div className="bat-poster" aria-hidden="true">
          <PosterBack />
          <Glove className="bat-poster__red" />
          <Glove blue className="bat-poster__blue" />
          <span className="bat-poster__krash">
            <Krash pose="stand" mood="win" hat={hat} />
          </span>
          <Mic />
          <RingRopes />
          <span className="bat-poster__band">
            Чей дроп дороже, тот <b>забирает оба</b>
          </span>
        </div>

        <h2 className="bat-h">
          Ждут соперника {waiting.length > 0 && <i>{waiting.length}</i>}
        </h2>
        {list.isPending && <p className="bat-note">Смотрим, кто на ринге…</p>}
        {list.isError && !list.data && <p className="bat-note">{errorMessage(list.error)}</p>}
        {list.data && !waiting.length && (
          <button type="button" className="bat-empty" onClick={openCreate}>
            <span className="bat-empty__krash">
              <Krash pose="face" mood="sleep" />
            </span>
            <span>
              <b>Ринг пустой</b>
              <small>Выйди первым: создай батл и жди соперника или зови бота</small>
            </span>
            <Glyph name="plus" size={26} />
          </button>
        )}
        <div className="bat-posters">
          {waiting.map((b) => {
            const k = catalog.caseById.get(b.caseId);
            const own_ = b.you === 'creator';
            const poor = own < b.price;
            return (
              <article key={b.id} className={cx('bat-fight', own_ && 'is-mine')}>
                <span className="bat-fight__pins" aria-hidden="true" />
                <div className="bat-fight__ring">
                  <button type="button" className="bat-fight__side" onClick={() => openPlayer(b.creator.publicId)} aria-label={`Профиль: ${who(b.creator)}`}>
                    <Face user={b.creator} size={56} />
                    <b>{own_ ? 'Ты' : who(b.creator)}</b>
                  </button>
                  <a className="bat-fight__case" href={routeHref('battle', String(b.id))} aria-label={`Батл ${b.id}: ${b.caseName}`}>
                    {k && <CaseArt kase={k} lazy />}
                  </a>
                  <span className="bat-fight__side is-blue">
                    <Face user={null} size={56} />
                    <b>{own_ ? 'Кто-то?' : 'Ты?'}</b>
                  </span>
                  <span className="bat-vs" aria-hidden="true">
                    VS
                  </span>
                </div>
                <div className="bat-fight__foot">
                  <span className="bat-fight__what">
                    <b>{b.caseName}</b>
                    <small>
                      <Glyph name="clock" size={17} /> {formatCountdown(Math.max(0, b.expiresAt - now)).slice(3)}
                    </small>
                  </span>
                  {own_ ? (
                    <a className="btn btn--sm" href={routeHref('battle', String(b.id))}>
                      На ринг
                    </a>
                  ) : poor ? (
                    <button type="button" className="btn btn--gold btn--sm" onClick={() => openSheet('deposit')}>
                      Не хватает {formatCoins(round2(b.price - own))}
                    </button>
                  ) : (
                    <button type="button" className="btn btn--primary btn--sm" disabled={busy || frozen} onClick={() => void join(b)}>
                      Войти · {formatCoins(b.price)} <Coin size={16} />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div className="bat-hist">
        {mine.length > 0 && (
          <>
            <h2 className="bat-h">Мои бои</h2>
            <BattleHistory items={mine} />
          </>
        )}
        {recent.length > 0 && (
          <>
            <h2 className="bat-h">Недавние бои</h2>
            <BattleHistory items={recent} />
          </>
        )}
      </div>

      <Dock>
        {frozen ? (
          <button type="button" className="btn btn--lg" disabled>
            Аккаунт заморожен — играть нельзя
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg" onClick={openCreate}>
            <Glyph name="battle" size={30} /> Создать батл
          </button>
        )}
      </Dock>

      <Sheet open={creating} onClose={() => setCreating(false)} title="Какой кейс ставим?">
        <div className="bat-pick" role="radiogroup" aria-label="Кейс для батла">
          {paid.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={caseId === c.id} className={cx('bat-pick__case', caseId === c.id && 'is-on', own < c.price && 'is-poor')} onClick={() => (sfx.tap(), setCaseId(c.id))}>
              <CaseArt kase={c} lazy />
              <span>{c.name}</span>
              <b>
                <Coin size={14} /> {formatCoins(c.price)}
              </b>
            </button>
          ))}
        </div>
        <div className="bat-pick__foot">
          {short ? (
            <button type="button" className="btn btn--gold btn--lg btn--block" onClick={() => openSheet('deposit')}>
              Пополнить — не хватает {formatCoins(round2(kase!.price - own))}
            </button>
          ) : (
            <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!kase || busy || frozen} onClick={() => void create()}>
              {busy ? 'Секунду…' : <>На ринг {kase ? `за ${formatCoins(kase.price)}` : ''} {kase && <Coin size={20} />}</>}
            </button>
          )}
          {me.user.demoBalance > 0 && <small>Батлы только на свои монеты: демо-монеты здесь не тратятся.</small>}
        </div>
      </Sheet>
    </section>
  );
}

/** Past fights as ticket stubs with a stamp of how it ended. */
function BattleHistory({ items }: { items: BattleView[] }) {
  const catalog = useCatalog();
  return (
    <div className="bat-stubs">
      {items.map((b) => {
        const k = catalog.caseById.get(b.caseId);
        const winner = b.winner === 'creator' ? b.creator : b.winner === 'opponent' ? b.opponent : null;
        const won = !!b.you && b.winner === b.you;
        const [stamp, tone] =
          b.status === 'solo' ? ['без боя', 'stone'] : b.status === 'cancelled' ? ['отмена', 'stone'] : !b.winner ? ['ничья', 'sky'] : b.you ? (won ? ['победа', 'lime'] : ['проигрыш', 'red']) : ['бой', 'orange'];
        const name = (side: 'creator' | 'opponent') => (b.you === side ? 'Ты' : who(b[side]));
        return (
          <a key={b.id} className="bat-stub" href={routeHref('battle', String(b.id))}>
            <span className="bat-stub__case">{k && <CaseArt kase={k} lazy />}</span>
            <span className="bat-stub__text">
              <b>{b.opponent ? `${name('creator')} против ${b.vsBot ? 'бота' : b.you === 'opponent' ? 'тебя' : who(b.opponent)}` : name('creator')}</b>
              <small>
                {b.caseName} · {formatCoins(b.price)} <Coin size={13} />
              </small>
              {winner && !b.you && <small>победа: {who(winner)}</small>}
            </span>
            <em className="bat-stub__stamp" data-tone={tone}>
              {stamp}
            </em>
          </a>
        );
      })}
    </div>
  );
}

// ---------- One battle ----------

type Stage = { kind: 'countdown' } | { kind: 'spin'; round: number } | { kind: 'tie'; round: number; ties: number } | { kind: 'done' };

function BattleRoom({ id }: { id: string }) {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(250);
  const own = round2(me.user.balance - me.user.demoBalance);
  const hat = useHat();
  const [busy, setBusy] = useState(false);
  const battle = useQuery({
    queryKey: ['battle', id],
    queryFn: () => api<BattleView>(`/api/battles/${id}`),
    refetchInterval: (q) => (q.state.data?.status === 'waiting' ? 1500 : false),
    staleTime: 0,
  });
  const b = battle.data;
  const kase = b ? catalog.caseById.get(b.caseId) ?? null : null;
  const pool = useMemo(
    () => (kase ? kase.items.flatMap((i) => (catalog.byId.has(i.brainrotId) ? [{ brainrot: catalog.byId.get(i.brainrotId)!, weight: i.weight }] : [])) : []),
    [kase, catalog.byId],
  );

  // Animate only battles that started moments ago; older ones open on the final result.
  // Server time: a phone whose clock is off would skip the spin or count down for half a minute.
  const offset = serverOffset();
  const fresh = !!b && b.status === 'finished' && !!b.startedAt && now + offset - b.startedAt < COUNTDOWN_MS + 20_000;
  const [stage, setStage] = useState<Stage | null>(null);
  const started = useRef(false);
  useEffect(() => {
    if (!b || started.current || b.status !== 'finished') return;
    started.current = true;
    if (!fresh || !b.startedAt) {
      setStage({ kind: 'done' });
      return;
    }
    const wait = Math.max(0, b.startedAt + COUNTDOWN_MS - (Date.now() + serverOffset()));
    setStage(wait > 0 ? { kind: 'countdown' } : { kind: 'spin', round: 0 });
    if (wait > 0) setTimeout(() => setStage({ kind: 'spin', round: 0 }), wait);
  }, [b, fresh]);

  const countdown = b?.startedAt ? Math.ceil((b.startedAt + COUNTDOWN_MS - (now + offset)) / 1000) : 0;
  const lastBeep = useRef(0);
  useEffect(() => {
    if (stage?.kind === 'countdown' && countdown > 0 && countdown !== lastBeep.current) {
      lastBeep.current = countdown;
      sfx.tick();
      haptic('tap');
    }
  }, [stage, countdown]);

  function landed(round: number) {
    if (!b) return;
    const r = b.rounds[round]!;
    const pa = catalog.byId.get(r.creator)?.price ?? 0;
    const po = r.opponent ? catalog.byId.get(r.opponent)?.price ?? 0 : 0;
    if (pa === po && round < b.rounds.length - 1) {
      sfx.land();
      const last = b.rounds.length - 1;
      // Long tie streaks (one cheap item dominating the case) jump to the deciding round.
      const next = round + 1 >= SHOWN_REROLLS ? last : round + 1;
      setStage({ kind: 'tie', round, ties: next === last ? last : round + 1 });
      setTimeout(() => setStage({ kind: 'spin', round: next }), 1100);
      return;
    }
    setStage({ kind: 'done' });
    if (b.you && b.winner === b.you) {
      sfx.bigWin();
      haptic('success');
    } else if (b.you) {
      sfx.lose();
      haptic('error');
    } else sfx.win();
    void queryClient.invalidateQueries({ queryKey: ['me'] });
    void queryClient.invalidateQueries({ queryKey: ['battles'] });
  }

  async function join() {
    setBusy(true);
    try {
      const r = await act<BattleView>(`/api/battles/${id}/join`);
      setMe(r.me);
      queryClient.setQueryData(['battle', id], r.result);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void battle.refetch();
    } finally {
      setBusy(false);
    }
  }

  /** «Играть с ботом» (2026-11-17): the creator stops waiting and plays the house's bot right now. */
  async function playBot() {
    setBusy(true);
    try {
      const r = await act<BattleView>(`/api/battles/${id}/bot`);
      setMe(r.me);
      queryClient.setQueryData(['battle', id], r.result);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      void battle.refetch();
    } finally {
      setBusy(false);
    }
  }

  async function cancel() {
    setBusy(true);
    try {
      const r = await act<BattleView>(`/api/battles/${id}/cancel`);
      setMe(r.me);
      queryClient.setQueryData(['battle', id], r.result);
      toast('Батл отменён — ставка вернулась', 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const back = (
    <a className="icon-btn bat-back" href={routeHref('battle')} aria-label="Все батлы">
      <Glyph name="chevron" size={20} />
    </a>
  );
  if (battle.isPending)
    return (
      <section className="bat-room">
        <p className="bat-note">Готовим ринг…</p>
      </section>
    );
  if (!b)
    return (
      <section className="bat-room">
        <header className="g2-head">
          {back}
          <h1>Батл</h1>
        </header>
        <p className="bat-note">{errorMessage(battle.error)}</p>
      </section>
    );

  const round = stage?.kind === 'spin' || stage?.kind === 'tie' ? stage.round : b.rounds.length - 1;
  const r = b.rounds[Math.max(0, round)];
  const done = stage?.kind === 'done' || b.status === 'solo' || b.status === 'cancelled';
  const a = r ? catalog.byId.get(r.creator) : null;
  const o = r?.opponent ? catalog.byId.get(r.opponent) : null;
  const total = round2((a?.price ?? 0) + (o?.price ?? 0));
  const waiting = b.status === 'waiting';
  const over = done && b.status === 'finished';
  const youWon = !!b.you && b.winner === b.you;
  const short = own < b.price;
  const mood: KrashMood = waiting ? 'sly' : stage?.kind === 'spin' || stage?.kind === 'countdown' ? 'wow' : over ? (b.winner === null ? 'idle' : b.you && !youWon ? 'sad' : 'win') : stage?.kind === 'tie' ? 'wow' : 'sleep';
  const call = waiting
    ? b.you === 'creator'
      ? `Ждём соперника ${formatCountdown(Math.max(0, b.expiresAt - now)).slice(3)}`
      : 'Место свободно!'
    : b.status === 'cancelled'
      ? 'Бой отменён, ставка вернулась'
      : b.status === 'solo'
        ? 'Никто не зашёл — кейс открыт'
        : stage?.kind === 'tie'
          ? `Ничья${stage.ties > 1 ? ` ×${stage.ties}` : ''} — ещё раз!`
          : over
            ? b.winner === null
              ? 'Ничья!'
              : 'Бой окончен!'
            : stage?.kind === 'spin'
              ? 'Бой!'
              : 'Приготовились…';

  return (
    <section className="bat-room" aria-labelledby="battle-title">
      <header className="g2-head">
        {back}
        <h1 id="battle-title">Батл #{b.id}</h1>
        <span className="bat-stake">
          {kase && <CaseArt kase={kase} />}
          <span>
            <small>{b.caseName}</small>
            <b>
              <Coin size={15} /> {formatCoins(b.price)}
            </b>
          </span>
        </span>
      </header>

      <div className={cx('bat-arena', over && 'is-over', over && b.winner && `won-${b.winner}`, stage?.kind === 'countdown' && 'is-counting')}>
        <span className="bat-arena__krash" aria-hidden="true">
          <Krash pose="stand" mood={mood} hat={hat} />
        </span>
        <p className="bat-arena__call" key={waiting ? 'wait' : call}>
          {call}
        </p>
        <RingRopes />
        <ArenaFloor />
        <div className="bat-corners">
          <Corner
            side="red"
            player={b.creator}
            you={b.you === 'creator'}
            winner={over && b.winner === 'creator'}
            loser={over && b.winner === 'opponent'}
            reel={r && stage?.kind === 'spin' && kase ? <SpinReel key={`c${round}`} pool={pool} won={a!} durationMs={round ? REROLL_MS : SPIN_MS} mystery={kase.mystery} onLanded={() => landed(round)} /> : null}
            drop={(done || stage?.kind === 'tie') && a ? a : null}
            idle={kase && b.status !== 'cancelled' ? <CaseArt kase={kase} /> : null}
          />
          <Corner
            side="blue"
            player={b.opponent}
            bot={b.vsBot}
            you={b.you === 'opponent'}
            winner={over && b.winner === 'opponent'}
            loser={over && b.winner === 'creator'}
            reel={r?.opponent && stage?.kind === 'spin' && kase ? <SpinReel key={`o${round}`} pool={pool} won={o!} durationMs={round ? REROLL_MS : SPIN_MS} mystery={kase.mystery} ticks={false} /> : null}
            drop={(done || stage?.kind === 'tie') && o ? o : null}
            idle={b.opponent && kase ? <CaseArt kase={kase} /> : <Glove blue className="bat-corner__ghost" />}
          />
        </div>
        {stage?.kind === 'countdown' ? (
          <span className="bat-count" key={countdown}>
            {Math.max(1, countdown)}
          </span>
        ) : !over ? (
          <span className="bat-vs bat-vs--big" aria-hidden="true">
            VS
          </span>
        ) : null}
        {over && b.winner && (
          <span className="bat-hit" aria-hidden="true">
            <Glove blue={b.winner === 'opponent'} className="bat-hit__glove" />
            <Bang text="БАМ!" className="bat-hit__bang" />
          </span>
        )}
      </div>

      {over && (
        <div className={cx('bat-verdict', b.winner === null ? 'is-even' : b.you ? (youWon ? 'is-win' : 'is-lose') : 'is-win')} role="status" ref={show}>
          {b.winner !== null && <Belt />}
          <b>{b.winner === null ? 'Каждый забрал свой дроп' : b.you ? (youWon ? 'Победа! Оба дропа твои' : 'В этот раз мимо') : `Победил ${who(b.winner === 'creator' ? b.creator : b.opponent)}`}</b>
          <span>
            {b.winner !== null && b.you && !youWon ? `Оба забирает ${who(b.winner === 'creator' ? b.creator : b.opponent)} · ` : ''}
            Банк {formatCoins(total)} <Coin size={16} />
            {b.rounds.length > 1 && ` · перебоев: ${b.rounds.length - 1}`}
          </span>
        </div>
      )}
      {waiting && b.you === 'creator' && <p className="bat-note">Кинь ссылку другу или позови бота. Если никто не зайдёт за 5 минут, кейс откроется тебе сам.</p>}
      {waiting && b.you !== 'creator' && short && me.user.demoBalance > 0 && <p className="bat-note">Демо-монеты в батлах не играют.</p>}

      <Dock>
        {waiting ? (
          b.you === 'creator' ? (
            <>
              <button type="button" className="btn btn--lg bat-cancel" disabled={busy} onClick={() => void cancel()} aria-label={`Отменить и вернуть ${formatCoins(b.price)} B`}>
                Отменить
              </button>
              <button type="button" className="btn btn--primary btn--lg" disabled={busy} onClick={() => void playBot()}>
                <Glyph name="robot" size={30} /> Играть с ботом
              </button>
            </>
          ) : me.user.frozen ? (
            <button type="button" className="btn btn--lg" disabled>
              Аккаунт заморожен — играть нельзя
            </button>
          ) : short ? (
            <button type="button" className="btn btn--gold btn--lg" onClick={() => openSheet('deposit')}>
              Пополнить — не хватает {formatCoins(round2(b.price - own))}
            </button>
          ) : (
            <button type="button" className="btn btn--primary btn--lg" disabled={busy} onClick={() => void join()}>
              <Glyph name="battle" size={30} /> Войти за {formatCoins(b.price)} <Coin size={20} />
            </button>
          )
        ) : done ? (
          <a className="btn btn--primary btn--lg" href={routeHref('battle')}>
            <Glyph name="battle" size={30} /> Ещё батл
          </a>
        ) : (
          <button type="button" className="btn btn--lg" disabled>
            Бой идёт…
          </button>
        )}
      </Dock>
      {over && youWon && fresh && <Confetti count={50} />}
    </section>
  );
}

function Corner({ side, player, bot, you, winner, loser, reel, drop, idle }: { side: 'red' | 'blue'; player: Player | null; bot?: boolean; you: boolean; winner: boolean; loser: boolean; reel: ReactNode; drop: Brainrot | null; idle: ReactNode }) {
  return (
    <div className={cx('bat-corner', `is-${side}`, winner && 'is-winner', loser && 'is-loser')}>
      <div className="bat-corner__head">
        <Face user={player} bot={bot} size={58} />
        <b>{player ? (you ? 'Ты' : who(player)) : 'Соперник'}</b>
      </div>
      <div className={cx('bat-corner__box', drop && !reel && `tier-${tierOf(drop.price)} is-drop`)}>
        {reel ?? (drop ? <img className="g-pop" src={drop.image} alt={drop.name} /> : idle)}
      </div>
      <div className="bat-corner__foot">
        {drop && !reel ? (
          <>
            <span>{drop.name}</span>
            <b>
              <Coin size={16} /> {formatCoins(drop.price)}
            </b>
          </>
        ) : (
          <span>{reel ? 'крутится…' : player ? 'готов' : 'ждём…'}</span>
        )}
      </div>
    </div>
  );
}
