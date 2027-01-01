import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { BrainrotThumb } from '../components/BrainrotCard';
import { Coin } from '../components/Coin';
import { Confetti } from '../components/Fx';
import { Glyph } from '../components/Glyph';
import { Bang, ButtonBox, ButtonCap, GlassDome, StrikerBase, StrikerBell } from '../components/goo/ButtonArt';
import { Dock } from '../components/goo/Dock';
import { FairLine, FameBoard, GameHead, ResultBoard, RunChips, StakeTray } from '../components/goo/G2Bits';
import { useHat } from '../components/goo/hat';
import { Krash, type KrashMood } from '../components/goo/Krash';
import type { InventoryItem } from '../components/InventoryGrid';
import { StakeSheet } from '../components/StakeSheet';
import { ApiError, api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useCatalog, useMe } from '../api/queries';
import { floor2, round2 } from '../../shared/money';
import { payoutFor } from '../../shared/payout';
import {
  BUTTON_CONSOLATION,
  BUTTON_STEP_CHANCE,
  MAX_BUTTON_ITEMS,
  MAX_BUTTON_MULT,
  MAX_BUTTON_PAYOUT,
  MIN_BUTTON_STAKE,
  buttonLadder,
  buttonMessage,
  buttonMultiplier,
  pressHolds,
  type ButtonRun,
  type ButtonState,
} from '../../shared/button';
import { cx, formatCoins, plural } from '../lib/format';
import { sha256Hex } from '../lib/halloween';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import { MIXED_DEMO, mixesDemo } from '../lib/demo';
import '../styles/goo/button.css';

const STATE_KEY = ['button'] as const;
const mult = (x: number) => `x${x.toFixed(2)}`;
const CHANCE = Math.round(BUTTON_STEP_CHANCE * 100);
/** On the tower there is room for whole coins only; the exact sum is on «Забрать». */
const rungCoins = (x: number) => formatCoins(x >= 1000 ? Math.floor(x) : x);

/**
 * «Кнопка» (2026-11-12): stake brainrots, then press the big button — every press tries the next rung of the ladder
 * (60 %); after the first held rung «Забрать» takes the prize. A failed press burns the stake and pays 3 % for taking
 * part. The ladder shows what each rung pays (the brainrot that fits + change), the real chance under every step.
 * «Goo Park» (2027-01): the ladder is a high-striker tower with a climbing puck and a bell, the button sits on a striped
 * box under a glass dome — Крашик puts the dome on his head while the round runs.
 */
export function ButtonGame() {
  const me = useMe();
  const catalog = useCatalog();
  const state = useQuery({ queryKey: STATE_KEY, queryFn: () => api<ButtonState>('/api/button'), staleTime: 30_000 });
  const [picked, setPicked] = useState<number[]>([]);
  const [sheet, setSheet] = useState(false);
  const [pending, setPending] = useState<'start' | 'press' | 'cash' | null>(null);
  const [run, setRun] = useState<ButtonRun | null>(null);
  const [down, setDown] = useState(false);
  const [fx, setFx] = useState<{ kind: 'bust' | 'win' | 'step'; key: number } | null>(null);
  const [verified, setVerified] = useState<boolean | null>(null);
  const hat = useHat();

  const serverRun = state.data?.run ?? null;
  useEffect(() => {
    if (serverRun && (!run || run.id !== serverRun.id)) setRun(serverRun);
  }, [serverRun]); // eslint-disable-line react-hooks/exhaustive-deps

  // Provably fair: the revealed key hashes to what was shown, and every press it decided matches the round.
  useEffect(() => {
    if (!run?.seed) return;
    let alive = true;
    const { seed, hash, held, status } = run;
    const presses = held + (status === 'busted' ? 1 : 0);
    Promise.all([sha256Hex(seed), ...Array.from({ length: presses }, (_, i) => sha256Hex(buttonMessage(seed, i + 1)))])
      .then(([h, ...d]) => {
        const ok = h === hash && d.every((x, i) => pressHolds(x) === (i < held));
        if (alive) setVerified(ok);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [run]);

  const frozen = !!me.user.frozen;
  const active = run?.status === 'active';
  const over = !!run && !active;
  const busy = pending !== null;
  const pickedItems = picked.flatMap((id) => {
    const item = me.inventory.find((i) => i.id === id && !i.withdrawalId);
    const b = item ? catalog.byId.get(item.brainrotId) : undefined;
    return item && b ? [{ item, b }] : [];
  });
  const stakeValue = run ? run.stakeValue : round2(pickedItems.reduce((s, p) => s + p.b.price, 0));
  const ladder = useMemo(() => (stakeValue > 0 ? buttonLadder(stakeValue) : buttonLadder(1)), [stakeValue]);
  const held = run?.held ?? 0;
  const nowWin = floor2(stakeValue * buttonMultiplier(held));
  const nextMult = buttonMultiplier(held + 1);
  const atTop = held >= ladder.length;
  const rungs = useMemo(
    () => ladder.map((m) => ({ m, pay: payoutFor(stakeValue * m, catalog.targets) })),
    [ladder, stakeValue, catalog.targets],
  );

  const startProblem = frozen
    ? 'Аккаунт заморожен — играть нельзя'
    : stakeValue < MIN_BUTTON_STAKE
      ? 'Выбери брейнротов в ставку'
      : buttonLadder(stakeValue).length === 0
        ? `Ставка слишком большая: выигрыш до ${formatCoins(MAX_BUTTON_PAYOUT)} B`
        : null;

  function toggle(item: InventoryItem) {
    if (over) reset();
    if (picked.includes(item.id)) {
      sfx.tap();
      setPicked((l) => l.filter((id) => id !== item.id));
      return;
    }
    if (mixesDemo(pickedItems.map((p) => p.item), item)) {
      sfx.error();
      toast(MIXED_DEMO);
      return;
    }
    if (pickedItems.length >= MAX_BUTTON_ITEMS) {
      sfx.error();
      toast(`В ставку — до ${MAX_BUTTON_ITEMS} брейнротов`);
      return;
    }
    sfx.tap();
    setPicked((l) => [...l.filter((id) => pickedItems.some((p) => p.item.id === id)), item.id]);
  }

  function reset() {
    setRun(null);
    setFx(null);
    setVerified(null);
  }

  function onError(e: unknown) {
    sfx.error();
    toast(errorMessage(e), 'error');
    if (e instanceof ApiError && ['no_run', 'run_active', 'limit'].includes(e.code)) void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  function squash() {
    setDown(true);
    sfx.press('cta');
    haptic('tap');
    window.setTimeout(() => setDown(false), 160);
  }

  async function start() {
    if (busy || startProblem || active) return;
    setPending('start');
    try {
      const r = await act<{ run: ButtonRun; nextHash: string }>('/api/button/start', { itemIds: pickedItems.map((p) => p.item.id) });
      setMe(r.me);
      setPicked([]);
      setFx(null);
      setVerified(null);
      setRun(r.result.run);
      sfx.whoosh();
      queryClient.setQueryData<ButtonState>(STATE_KEY, (old) => (old ? { ...old, nextHash: r.result.nextHash, run: r.result.run } : old));
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function press() {
    if (busy) return;
    if (!active) {
      if (over) reset();
      else void start();
      return;
    }
    if (atTop) return;
    squash();
    setPending('press');
    try {
      const r = await act<{ run: ButtonRun; held: boolean }>('/api/button/press');
      const next = r.result.run;
      setRun(next);
      setMe(r.me);
      if (!r.result.held) {
        setFx({ kind: 'bust', key: Date.now() });
        sfx.boom();
        sfx.lose();
        haptic('error');
        finish(next);
      } else if (next.status === 'cashed') {
        won(next);
      } else {
        setFx({ kind: 'step', key: Date.now() });
        sfx.chime(Math.min(next.held, 7));
        haptic('tap');
      }
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  async function cashout() {
    if (busy || !active || held < 1) return;
    setPending('cash');
    try {
      const r = await act<{ run: ButtonRun }>('/api/button/cashout');
      setMe(r.me);
      won(r.result.run);
    } catch (e) {
      onError(e);
    } finally {
      setPending(null);
    }
  }

  function won(r: ButtonRun) {
    setRun(r);
    setFx({ kind: 'win', key: Date.now() });
    if (r.multiplier >= 6) sfx.bigWin();
    else sfx.cashout();
    haptic('success');
    finish(r);
  }

  function finish(r: ButtonRun) {
    queryClient.setQueryData<ButtonState>(STATE_KEY, (old) =>
      old
        ? {
            ...old,
            run: null,
            mine: [
              { held: r.held, multiplier: r.status === 'cashed' ? r.multiplier : 0, won: r.status === 'cashed', value: r.payout?.value ?? r.consolation, stakeValue: r.stakeValue, at: Date.now() },
              ...old.mine,
            ].slice(0, 12),
          }
        : old,
    );
    if (r.status === 'cashed') void queryClient.invalidateQueries({ queryKey: STATE_KEY });
  }

  const prize = over && run.payout?.brainrotId ? catalog.byId.get(run.payout.brainrotId) ?? null : null;
  const top = state.data?.top ?? [];
  const mine = state.data?.mine ?? [];
  const busted = run?.status === 'busted';
  const cashed = run?.status === 'cashed';
  const nothing = !me.inventory.some((i) => !i.withdrawalId && catalog.byId.has(i.brainrotId));
  const runStake = (run?.stake ?? []).flatMap((id) => catalog.byId.get(id) ?? []);
  const ready = !run && !startProblem;
  const openStake = () => {
    sfx.tap();
    setSheet(true);
  };
  /** The red button itself: in a round it presses, before one it starts (or asks for a stake). */
  const tapButton = () => {
    if (active) void press();
    else if (over) reset();
    else if (ready) void start();
    else if (!frozen && !nothing) openStake();
  };
  const mood: KrashMood = busted ? 'sad' : cashed ? 'win' : active ? (held > 2 ? 'wow' : held > 0 ? 'win' : 'sly') : ready ? 'sly' : 'idle';
  const say = busted
    ? `Шаг ${run.held + 1} не удержался`
    : cashed
      ? 'Вовремя забрал!'
      : active
        ? atTop
          ? 'Выше некуда!'
          : held === 0
            ? 'Я в домике. Жми!'
            : 'Держит! Ещё или забираешь?'
        : ready
          ? 'Ставка принята. Начнём?'
          : 'Рискнёшь нажать?';

  return (
    <section className="g2-game btg" aria-labelledby="bg-title">
      <GameHead
        id="bg-title"
        title="Кнопка"
        steps={[
          { icon: 'bag', title: 'Поставь брейнротов', text: `До ${MAX_BUTTON_ITEMS} штук. Чем дороже ставка, тем дороже призы на башне.` },
          { icon: 'button', title: 'Жми кнопку', text: `Каждое нажатие — шаг вверх по башне. Шаг держится с шансом ${CHANCE}%, иначе ставка сгорает.` },
          { icon: 'trophy', title: 'Забери вовремя', text: 'После первого удачного шага можно забрать: самый дорогой брейнрот, что влезает в ставку × множитель, и сдача монетами.' },
        ]}
        note={
          <>
            Сгорело — на баланс приходит <b>{Math.round(BUTTON_CONSOLATION * 100)}% ставки</b> за участие. Множитель — до x{MAX_BUTTON_MULT}, выигрыш — до{' '}
            {formatCoins(MAX_BUTTON_PAYOUT)} B. Брошенный раунд через 30 минут закрывается сам. Каждое нажатие решено ключом раунда заранее: его хэш виден до ставки, сам
            ключ — после.
          </>
        }
      />

      <div className={cx('btg-scene', (active || cashed) && 'is-open', busted && 'is-bust', cashed && 'is-won', active && atTop && 'is-top')} style={{ '--n': Math.max(1, rungs.length), '--k': held } as CSSProperties}>
        <div className="btg-left">
          <p className="btg-say" key={say}>
            {say}
          </p>
          <span className="btg-krash">
            <Krash pose="stand" mood={mood} hat={hat} />
          </span>
          <ButtonBox />
          <button type="button" className={cx('btg-hit', down && 'is-down')} onClick={tapButton} disabled={busy || (active && atTop) || (!run && frozen)} aria-label={active ? 'Нажать кнопку' : over ? 'Новый раунд' : ready ? 'Начать раунд' : 'Выбрать ставку'}>
            <ButtonCap />
          </button>
          <span className="btg-plate">
            <b>{CHANCE}%</b>
            <small>шанс каждого шага</small>
          </span>
          <GlassDome />
          {busted && fx?.kind === 'bust' && <Bang key={fx.key} text="БАБАХ!" />}
          {fx?.kind === 'step' && <span key={fx.key} className="btg-ring" aria-hidden="true" />}
        </div>

        <div className="btg-tower" role="img" aria-label={`Башня множителей: ${rungs.map((r) => mult(r.m)).join(', ')}. Сейчас шаг ${held} из ${rungs.length}`}>
          <StrikerBell key={cashed && held >= ladder.length ? 'ring' : 'bell'} />
          <div className="btg-rungs">
            {rungs.map((r, i) => {
              const k = i + 1;
              return (
                <div key={k} className={cx('btg-rung', k <= held && 'is-done', k === held && 'is-here', busted && k === held + 1 && 'is-bust', k === held + 1 && !over && (active || ready) && 'is-next')}>
                  {stakeValue > 0 && (r.pay.brainrot ? <BrainrotThumb brainrot={r.pay.brainrot} size={30} /> : <Coin size={22} />)}
                  <span>
                    <b>{mult(r.m)}</b>
                    {stakeValue > 0 && <small data-private="stakes">{rungCoins(floor2(stakeValue * r.m))}</small>}
                  </span>
                </div>
              );
            })}
          </div>
          <span className="btg-post" aria-hidden="true">
            <i className="btg-puck" key={busted ? fx?.key ?? 'b' : 'puck'} />
          </span>
          <StrikerBase />
        </div>
      </div>

      <div className="g2-side">
        {over ? (
          <ResultBoard
            key={run.id}
            tone={cashed ? 'win' : 'lose'}
            mood={cashed ? 'win' : 'sad'}
            title={cashed ? `Забрал ${mult(run.multiplier)}` : `Сгорело на шаге ${run.held + 1}`}
            prize={prize}
            onClose={reset}
            closeLabel="Новый раунд"
          >
            {cashed ? (
              <>
                <span className="g2-res__name">{prize?.name ?? 'Монеты'}</span>
                {(run.payout?.coins ?? 0) > 0 && (
                  <>
                    {prize ? 'и сдача ' : ''}+{formatCoins(run.payout!.coins)} <Coin size={15} />
                  </>
                )}
              </>
            ) : (
              <>
                +{formatCoins(run.consolation)} <Coin size={15} /> за участие
              </>
            )}
          </ResultBoard>
        ) : active ? (
          <div className="btg-now" data-private="stakes">
            <span className="btg-now__stake">
              {runStake.slice(0, 3).map((b, i) => (
                <BrainrotThumb key={i} brainrot={b} size={36} />
              ))}
              {runStake.length > 3 && <i>+{runStake.length - 3}</i>}
            </span>
            <dl>
              <div>
                <dt>Ставка</dt>
                <dd>{formatCoins(stakeValue)}</dd>
              </div>
              <div className="is-now">
                <dt>Сейчас</dt>
                <dd>{held > 0 ? formatCoins(nowWin) : '—'}</dd>
              </div>
              <div>
                <dt>Дальше</dt>
                <dd>{atTop ? '—' : mult(nextMult)}</dd>
              </div>
            </dl>
          </div>
        ) : (
          <StakeTray items={pickedItems} max={MAX_BUTTON_ITEMS} value={stakeValue} disabled={frozen || busy} empty={nothing} onOpen={openStake} />
        )}
        <RunChips label="Мои раунды" runs={mine.map((m, i) => ({ key: `${m.at}-${i}`, up: m.won, text: m.won ? mult(m.multiplier) : 'бабах' }))} />
        <FairLine>
          {active ? (
            <>
              Ключ раунда решён заранее, хэш <code>{run.hash.slice(0, 10)}…</code>
            </>
          ) : over && run.seed ? (
            <>
              Ключ раунда <code>{run.seed.slice(0, 10)}…</code> {verified === true && <span className="is-ok">совпал с хэшем</span>}
              {verified === false && <span className="is-bad">не совпадает</span>}
            </>
          ) : (
            <>
              Следующий раунд уже решён, хэш <code>{(state.data?.nextHash ?? '').slice(0, 10)}…</code>
            </>
          )}
        </FairLine>
        <FameBoard
          id="bg-top-title"
          title="Лучшие раунды"
          empty="Пока никто не забрал выигрыш. Будь первым!"
          rows={top.map((t, i) => ({
            key: `${t.at}-${i}`,
            name: t.name,
            sub: `${t.held} ${plural(t.held, 'нажатие', 'нажатия', 'нажатий')} · ${mult(t.multiplier)}`,
            value: t.value,
            b: t.brainrotId ? catalog.byId.get(t.brainrotId) : null,
          }))}
        />
      </div>

      <Dock>
        {active ? (
          <>
            {held > 0 && (
              <button type="button" className="btn btn--gold btn--lg btg-take" disabled={busy} onClick={() => void cashout()}>
                <span>
                  <small>Забрать</small>
                  <b>
                    {formatCoins(nowWin)} <Coin size={18} />
                  </b>
                </span>
              </button>
            )}
            {!atTop && (
              <button type="button" className="btn btn--danger btn--lg" disabled={busy} onClick={() => void press()}>
                <Glyph name="button" size={28} /> {held > 0 ? 'Жать' : 'Жми кнопку!'}
              </button>
            )}
          </>
        ) : frozen ? (
          <button type="button" className="btn btn--lg" disabled>
            {startProblem}
          </button>
        ) : nothing && !over ? (
          <a className="btn btn--primary btn--lg" href="#/">
            <Glyph name="cases" size={28} /> Открыть кейс
          </a>
        ) : over || !pickedItems.length ? (
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={() => {
              if (over) reset();
              openStake();
            }}
          >
            <Glyph name="plus" size={24} /> {over ? 'Новая ставка' : 'Выбрать ставку'}
          </button>
        ) : (
          <button type="button" className="btn btn--primary btn--lg" disabled={!!startProblem || busy} onClick={() => void start()}>
            {pending === 'start' ? (
              'Секунду…'
            ) : (
              startProblem ?? (
                <>
                  Начать за {formatCoins(stakeValue)} <Coin size={20} />
                </>
              )
            )}
          </button>
        )}
      </Dock>

      <StakeSheet open={sheet} onClose={() => setSheet(false)} picked={pickedItems.map((p) => p.item.id)} max={MAX_BUTTON_ITEMS} onToggle={toggle} />
      {over && run.status === 'cashed' && run.multiplier >= 6 && fx && <Confetti key={fx.key} count={70} />}
    </section>
  );
}
