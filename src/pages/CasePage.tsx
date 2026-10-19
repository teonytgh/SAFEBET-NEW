import { useMemo, useState } from 'react';
import { BrainrotCard } from '../components/BrainrotCard';
import { CaseArt } from '../components/CaseArt';
import { CaseOpening, type OpenMode } from '../components/CaseOpening';
import { Coin } from '../components/Coin';
import { FreeGate, freeGateReady, refreshFreeGate, useFreeGate } from '../components/FreeGate';
import { Icon } from '../components/Icon';
import { ApiError, errorMessage } from '../api/client';
import { act, useCatalog, useMe, type Me } from '../api/queries';
import { FREE_CASE_COOLDOWN_MS, type Brainrot } from '../../shared/types';
import { NICK_CASE_COOLDOWN_MS, NICK_TAG } from '../../shared/bonuses';
import { cx, formatCoins, formatCountdown } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { tierOf } from '../lib/tier';
import { useNow } from '../lib/useNow';
import { toast } from '../store/toast';
import { openSheet } from '../store/ui';

const MODE_KEY = 'ggbrainx:caseMode';
const MODES: { value: OpenMode; label: string }[] = [
  { value: 'slow', label: 'Медленно' },
  { value: 'fast', label: 'Быстро' },
  { value: 'skip', label: 'Пропустить' },
];

function readMode(): OpenMode {
  try {
    const v = localStorage.getItem(MODE_KEY);
    return v === 'fast' || v === 'skip' ? v : 'slow';
  } catch {
    return 'slow';
  }
}

interface Opening {
  won: Brainrot;
  /** null for a coin prize: it went straight to the balance. */
  itemId: number | null;
  me: Me;
  key: number;
}

export function CasePage({ id }: { id: string }) {
  const me = useMe();
  const catalog = useCatalog();
  const now = useNow(1000);
  const [mode, setMode] = useState<OpenMode>(readMode);
  const [opening, setOpening] = useState<Opening | null>(null);
  const [busy, setBusy] = useState(false);
  const kase = catalog.caseById.get(id);
  const freeReady = kase?.kind === 'free' && !(me.user.freeCaseAt && me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS > now);
  const gate = useFreeGate(freeReady);

  const pool = useMemo(() => {
    if (!kase) return [];
    return kase.items.flatMap((i) => {
      const brainrot = catalog.byId.get(i.brainrotId);
      return brainrot ? [{ brainrot, weight: i.weight }] : [];
    });
  }, [kase, catalog.byId]);
  const prizes = [...pool].sort((a, b) => b.brainrot.price - a.brainrot.price);

  if (!kase) {
    return (
      <section className="soon">
        <h1 className="page-title page-title--center">Кейс не найден</h1>
        <a className="btn btn--ghost" href="#/">
          На главную
        </a>
      </section>
    );
  }

  const free = kase.kind === 'free';
  const nick = kase.bonus === 'nick';
  const referral = kase.bonus === 'referral';
  const costless = kase.kind !== 'paid';
  const readyAt = free && me.user.freeCaseAt ? me.user.freeCaseAt + FREE_CASE_COOLDOWN_MS : nick && me.user.nickCaseAt ? me.user.nickCaseAt + NICK_CASE_COOLDOWN_MS : 0;
  const cooling = (free || nick) && readyAt > now;
  const short = !costless && me.user.balance < kase.price;
  const frozen = !!me.user.frozen;
  const keys = me.caseKeys[kase.id] ?? 0;
  const gated = free && !cooling && !freeGateReady(gate.data);

  // "Крутить ещё" calls this with the result card still on screen; gift openings are used first.
  async function open(useKey = keys > 0) {
    if (busy || !kase) return;
    setBusy(true);
    try {
      const r = await act<{ brainrotId: string; itemId: number | null; coins: number }>('/api/case/open', { caseId: kase.id, useKey });
      const won = catalog.byId.get(r.result.brainrotId);
      if (!won) throw new Error('unknown item');
      sfx.open();
      setOpening({ won, itemId: r.result.itemId, me: r.me, key: Date.now() });
      // The next free opening asks for a new share.
      if (kase.kind === 'free' && !useKey) void refreshFreeGate();
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
      if (e instanceof ApiError && (e.code === 'need_channel' || e.code === 'need_share')) void refreshFreeGate();
    } finally {
      setBusy(false);
    }
  }

  function chooseMode(m: OpenMode) {
    setMode(m);
    try {
      localStorage.setItem(MODE_KEY, m);
    } catch {
      // Preference just won't persist.
    }
  }

  const label = costless ? (cooling ? `Через ${formatCountdown(readyAt - now)}` : 'Открыть бесплатно') : `Открыть за ${formatCoins(kase.price)}`;

  return (
    <section className="case-page" aria-labelledby="case-title">
      <a className="back-link" href={routeHref('home')}>
        <Icon name="chevronRight" size={18} className="back-link__icon" /> Назад
      </a>
      <h1 id="case-title" className="page-title page-title--center">
        {kase.name}
      </h1>

      {me.luckUntil && me.luckUntil > now && !costless && (
        <p className="luck-pill">
          <img src="/luck-clover.webp" alt="" /> x2 удача · ещё {formatCountdown(me.luckUntil - now)}
        </p>
      )}
      <div className="case-hero">
        <CaseArt kase={kase} />
      </div>

      <div className="case-strip" aria-hidden="true">
        <div className="case-strip__track">
          {[...pool, ...pool].map((p, i) => (
            <span key={i} className={cx('case-strip__item', `tier-${tierOf(p.brainrot.price)}`)}>
              <img src={p.brainrot.image} alt="" />
            </span>
          ))}
        </div>
      </div>

      <div className="segmented" role="radiogroup" aria-label="Скорость открытия">
        {MODES.map((m) => (
          <button key={m.value} type="button" role="radio" aria-checked={mode === m.value} className={cx('segmented__opt', mode === m.value && 'is-on')} onClick={() => chooseMode(m.value)}>
            {m.value === 'slow' && <Icon name="clock" size={16} />}
            {m.value === 'fast' && <Icon name="bolt" size={16} />}
            {m.value === 'skip' && <Icon name="arrowRight" size={16} />}
            {m.label}
          </button>
        ))}
      </div>

      {keys > 0 && (
        <button type="button" className="btn btn--gift btn--lg btn--block case-page__gift" onClick={() => void open(true)} disabled={busy || frozen}>
          <Icon name="gift" size={20} /> {referral ? `Открыть · за друзей ×${keys}` : `Открыть бесплатно · подарок ×${keys}`}
        </button>
      )}
      {nick && !cooling && (
        <div className="nick-gate">
          <p>
            Имя в Telegram должно заканчиваться на <b>{NICK_TAG}</b> — например, «{me.user.name.replace(new RegExp(`\\s*${NICK_TAG}$`, 'i'), '') || 'Игрок'} {NICK_TAG}».
            Проверяем при каждом открытии.
          </p>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => void navigator.clipboard?.writeText(` ${NICK_TAG}`).then(() => toast(`«${NICK_TAG}» скопирован`, 'success'))}
          >
            <Icon name="copy" size={16} /> Скопировать тег
          </button>
        </div>
      )}
      {free && !cooling && gate.data && <FreeGate gate={gate.data} />}
      {free && !cooling && gate.isError && !gate.data && (
        <p className="hint" role="alert">
          Не удалось проверить условия бесплатного кейса.{' '}
          <button type="button" className="link-btn" onClick={() => void gate.refetch()}>
            Повторить
          </button>
        </p>
      )}
      {referral && keys === 0 ? (
        <a className="btn btn--primary btn--lg btn--block" href={routeHref('referrals')}>
          <Icon name="users" size={20} /> Пригласить друга
        </a>
      ) : referral ? null : short ? (
        <button type="button" className="btn btn--primary btn--lg btn--block" onClick={() => openSheet('deposit')}>
          Пополнить — не хватает {formatCoins(kase.price - me.user.balance)} <Coin size={18} />
        </button>
      ) : (
        <button type="button" className={cx('btn btn--lg btn--block case-page__open', keys > 0 ? 'btn--ghost' : 'btn--primary')} onClick={() => void open(false)} disabled={busy || cooling || frozen || gated}>
          {label} {!costless && <Coin size={18} />}
        </button>
      )}
      <p className="hint">
        {frozen
          ? 'Аккаунт заморожен — открывать кейсы нельзя'
          : free
            ? gated && !cooling
              ? 'Выполни условия выше — и кейс твой'
              : 'Бесплатный кейс можно открывать раз в 12 часов'
            : nick
              ? 'Кейс за ник открывается раз в 12 часов'
              : referral
                ? 'Друг заходит по твоей ссылке — и вы оба получаете открытие этого кейса'
                : `${pool.length} предметов внутри`}
        {kase.mystery && ' · мистери: дроп скрыт до остановки'}
      </p>

      <h2 className="section-title">Возможные призы</h2>
      <div className="grid">
        {prizes.map((p) => (
          <BrainrotCard key={p.brainrot.id} brainrot={p.brainrot} />
        ))}
      </div>

      {opening && (
        <CaseOpening
          key={opening.key}
          kase={kase}
          pool={pool}
          won={opening.won}
          itemId={opening.itemId}
          me={opening.me}
          mode={mode}
          again={frozen ? 'none' : (opening.me.caseKeys[kase.id] ?? 0) > 0 ? 'spin' : costless ? 'none' : opening.me.user.balance >= kase.price ? 'spin' : 'deposit'}
          againPrice={(opening.me.caseKeys[kase.id] ?? 0) > 0 ? 0 : kase.price}
          againBusy={busy}
          onClose={() => setOpening(null)}
          onAgain={() => void open((opening.me.caseKeys[kase.id] ?? 0) > 0)}
          onDeposit={() => {
            setOpening(null);
            openSheet('deposit');
          }}
        />
      )}
    </section>
  );
}
