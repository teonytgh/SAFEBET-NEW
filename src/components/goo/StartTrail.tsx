import { FIRST_DEPOSIT_MAX, FIRST_DEPOSIT_MIN, FIRST_DEPOSIT_PERCENT } from '../../../shared/firstDeposit';
import type { CaseDef } from '../../../shared/types';
import { useMe } from '../../api/queries';
import { cx } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { openSheet } from '../../store/ui';
import { Glyph, type GooIcon } from '../Glyph';
import { Icon } from '../Icon';
import '../../styles/goo/trail.css';

interface Stop {
  key: string;
  icon: GooIcon;
  done: boolean;
  title: string;
  text: string;
  cta: string;
  href?: string;
}

/**
 * A newcomer's first walk through the park: three stops on one path — the free case, the first deposit with its bonus, the
 * upgrader. Each shows what it REALLY gives; no extra reward for walking it. Gone once all three are done.
 */
export function StartTrail({ freeCase }: { freeCase: CaseDef | undefined }) {
  const u = useMe().user;
  const stops: Stop[] = [
    { key: 'free', icon: 'cases', done: u.stats.casesOpened > 0 || u.freeCaseAt !== null, title: 'Открой бесплатный кейс', text: 'Брейнрот в подарок — каждые 12 часов', cta: 'Открыть', href: freeCase ? routeHref('case', freeCase.id) : routeHref('bonuses') },
    { key: 'deposit', icon: 'sell', done: u.deposited > 0, title: `Пополни — +${FIRST_DEPOSIT_PERCENT}% к первому депозиту`, text: `От ${FIRST_DEPOSIT_MIN} B, бонус до ${FIRST_DEPOSIT_MAX} B. Звёзды или брейнроты`, cta: 'Пополнить' },
    { key: 'upgrade', icon: 'upgrade', done: u.stats.upgrades > 0, title: 'Подними брейнрота в апгрейде', text: 'Ставишь своего — целишься в дороже. Шанс виден заранее', cta: 'В апгрейд', href: routeHref('upgrader') },
  ];
  const done = stops.filter((s) => s.done).length;
  if (done === stops.length) return null;
  const at = stops.findIndex((s) => !s.done);
  const now = stops[at]!;
  return (
    <section className="trail" aria-labelledby="trail-title">
      <div className="trail__head">
        <h2 id="trail-title">Три шага — и ты в игре</h2>
        <span className="g-tag" aria-label={`Сделано ${done} из ${stops.length}`}>
          {done}/{stops.length}
        </span>
      </div>
      <ol className="trail__map">
        {stops.map((s, i) => (
          <li key={s.key} className={cx('trail__stop', s.done && 'is-done', i === at && 'is-now')}>
            <span className="trail__flag">
              <Glyph name={s.icon} size={34} />
              {s.done && (
                <i>
                  <Icon name="check" size={13} />
                </i>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="trail__now" style={{ ['--at' as string]: at }}>
        <span>
          <b>{now.title}</b>
          <small>{now.text}</small>
        </span>
        {now.href ? (
          <a className="btn btn--gold btn--sm" href={now.href}>
            {now.cta}
          </a>
        ) : (
          <button type="button" className="btn btn--gold btn--sm" onClick={() => openSheet('deposit')}>
            {now.cta}
          </button>
        )}
      </div>
    </section>
  );
}
