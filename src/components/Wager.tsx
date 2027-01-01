import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { useCatalog, useMe } from '../api/queries';
import type { WinterState } from '../../shared/winter';
import { FIRST_DEPOSIT_MAX, FIRST_DEPOSIT_MIN, FIRST_DEPOSIT_PERCENT, firstDepositBonus } from '../../shared/firstDeposit';
import { useBlackFriday } from '../lib/winter';
import { Glyph } from './Glyph';
import { HelpLine } from './goo/SheetPane';
import { formatCoins } from '../lib/format';
import { wagerProgress, type Wager, type WithdrawRules } from '../../shared/withdraw';
import '../styles/goo/money.css';

const times = (x: number) => `×${x.toLocaleString('ru-RU', { maximumFractionDigits: 2 })}`;
const share = (f: number) => ({ '--f': f }) as React.CSSProperties;

/** The rule in words (the withdraw sheet, the deposit sheet): the same numbers the server uses. */
export function wagerRule(rules: WithdrawRules): string {
  return `Перед выводом пополнения отыгрываются ${times(rules.wagerDeposit)}, бонусы и призы — ${times(rules.wagerBonus)}: поставь эту сумму в любых играх. Каждая ставка засчитывается целиком, выигрыши со своих ставок отыгрывать не нужно.`;
}

/** The wallet's line: how much is left to play before «Вывести» works. Nothing when it is played out. */
export function WagerStrip({ wager, rules }: { wager: Wager; rules: WithdrawRules }) {
  if (wager.left <= 0) return null;
  const pct = Math.round(wagerProgress(wager) * 100);
  return (
    <div className="wgr" role="group" aria-label="Отыгрыш перед выводом">
      <HelpLine more={<p>{wagerRule(rules)}</p>}>
        <span data-private="money">
          Отыгрыш: осталось <b>{formatCoins(wager.left)} B</b>
        </span>
      </HelpLine>
      <span className="g-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Отыграно ${pct}%`}>
        <i style={share(pct / 100)} />
      </span>
    </div>
  );
}

/**
 * «Отыгрыш» (iteration 36) in the withdraw sheet: a barrier that opens when the round is played out; how much is left and
 * the way back to the games.
 */
export function WagerMeter({ wager, rules, onPlay }: { wager: Wager; rules: WithdrawRules; onPlay?: () => void }) {
  if (wager.left <= 0) return null;
  const pct = Math.round(wagerProgress(wager) * 100);
  const played = Math.max(0, Math.round((wager.total - wager.left) * 100) / 100);
  return (
    <section className="wgate" aria-label="Отыгрыш перед выводом">
      <i className="wgate__pole" aria-hidden="true" />
      <p className="wgate__title" data-private="money">
        Отыгрыш: осталось {formatCoins(wager.left)} B
      </p>
      <span className="g-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`Отыграно ${pct}%`}>
        <i style={share(pct / 100)} />
      </span>
      <HelpLine more={<p>{wagerRule(rules)}</p>}>
        <span data-private="money">
          Отыграно {formatCoins(played)} из {formatCoins(wager.total)} B · {pct}%
        </span>
      </HelpLine>
      {onPlay && (
        <button type="button" className="btn btn--sm" data-tone="sun" onClick={onPlay}>
          <Glyph name="dice" size={22} /> Отыграть в играх
        </button>
      )}
    </section>
  );
}

/** One short line under a deposit form (said before paying); the whole rule behind «?». */
export function DepositWagerNote({ rules }: { rules: WithdrawRules }) {
  if (rules.wagerDeposit <= 0) return null;
  return (
    <HelpLine
      className="dwn"
      more={<p>{wagerRule(rules)}</p>}
    >
      Перед выводом пополнение нужно отыграть {times(rules.wagerDeposit)} — поставить в любых играх. Выигрыши со своих ставок отыгрывать не нужно.
    </HelpLine>
  );
}

/** What the next deposit of `paid` coins gets on top, by the server's own rules: the first-deposit gift and Black Friday. */
export function useDepositExtras() {
  const me = useMe();
  const catalog = useCatalog();
  const bf = useBlackFriday(catalog.winter);
  const staff = !!me.user.isAdmin;
  const first = me.user.deposited <= 0 && !staff;
  return {
    first,
    /** The percent of today's Black Friday (once per Friday, on its first deposit), or null. */
    friday: bf && !staff && catalog.winter ? catalog.winter.bf : null,
    firstBonus: (paid: number) => (first ? firstDepositBonus(paid) : 0),
  };
}

/** Before an account's first deposit: +20 % on it (shared/firstDeposit.ts), said plainly with its wagering. */
function FirstDepositBanner() {
  const me = useMe();
  const { first } = useDepositExtras();
  if (!first) return null;
  return (
    <div className="fdep" role="note">
      <span className="fdep__burst" aria-hidden="true">
        <b>+{FIRST_DEPOSIT_PERCENT}%</b>
      </span>
      <span className="fdep__text">
        <b>Бонус на первое пополнение</b>
        <small>
          От {FIRST_DEPOSIT_MIN} B — +{FIRST_DEPOSIT_PERCENT}% монетами сверху, до {FIRST_DEPOSIT_MAX} B. Один раз на аккаунт, бонус отыгрывается {times(me.withdrawRules.wagerBonus)}.
        </small>
      </span>
    </div>
  );
}

/** Black Friday is on: the percent comes on the first deposit of the Friday. */
function FridayBanner() {
  const { friday } = useDepositExtras();
  // Once per Friday: whoever has had it today isn't promised it again (the same query as the «Новый год» page).
  const w = useQuery({ queryKey: ['winter'], queryFn: () => api<WinterState>('/api/winter'), staleTime: 15_000, enabled: !!friday });
  if (!friday || friday.depositPercent <= 0 || !w.data || w.data.bf.depositUsed) return null;
  return (
    <div className="fdep fdep--friday" role="note">
      <span className="fdep__burst" aria-hidden="true">
        <b>+{friday.depositPercent}%</b>
      </span>
      <span className="fdep__text">
        <b>Чёрная пятница</b>
        <small>
          к первому пополнению за пятницу, до +{friday.depositCap} B
        </small>
      </span>
    </div>
  );
}

/** What a deposit gets on top today; nothing when there is nothing. */
export const DepositGifts = () => (
  <>
    <FirstDepositBanner />
    <FridayBanner />
  </>
);
