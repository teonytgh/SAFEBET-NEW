import type { CaseDef } from '../../../shared/types';
import { useCatalog, useMe } from '../../api/queries';
import { cx, formatCoins, plural } from '../../lib/format';
import { routeHref } from '../../lib/router';
import { CaseArt } from '../CaseArt';
import { Coin } from '../Coin';
import { Glyph } from '../Glyph';
import { PriceChart, PriceTrend } from '../PriceChart';
import type { Tone } from '../SideMenu';
import { Ticket } from '../Ticket';
import '../../styles/goo/home-cards.css';

/**
 * A case on its stall (2027-01): the picture breaks out above the card, the name hangs on a board, the price is a big tag at
 * the bottom; the whole card is the link. `tone` paints the stage (a stall passes its own). Used by the home page's shelves;
 * any page may reuse it. Everything it says comes from the catalog — a limited case shows what is really left.
 */
export function CaseCard({ kase, tone = 'grape', tour }: { kase: CaseDef; tone?: Tone; tour?: string }) {
  const me = useMe();
  const { byId } = useCatalog();
  const keys = me.caseKeys[kase.id] ?? 0;
  const tickets = kase.kind === 'tickets';
  const limit = kase.limit && kase.limit.total > 0 ? kase.limit : null;
  const gone = !!limit && limit.left <= 0;
  const history = kase.priceHistory && kase.priceHistory.length > 1 ? kase.priceHistory : null;
  return (
    <a
      className={cx('ccard', gone && 'is-gone', limit && !gone && 'is-limited', kase.name.length > 16 && 'is-long')}
      href={routeHref('case', kase.id)}
      data-tone={gone ? 'stone' : tone}
      data-tour={tour}
    >
      <span className="ccard__plate" aria-hidden="true" />
      <span className="ccard__stage">
        {history && <PriceChart prices={history} className="ccard__chart" />}
        <CaseArt kase={kase} className="ccard__art case-art--fit" lazy />
        {gone && <span className="ccard__stamp">Разобрали</span>}
      </span>
      {kase.badge && !gone && <span className={cx('ccard__ribbon', `ccard__ribbon--${kase.badge}`)}>{kase.badge === 'new' ? 'Новый' : 'Редизайн'}</span>}
      {keys > 0 && (
        <span className="ccard__keys" aria-label={`Бесплатных открытий: ${keys}`}>
          <Glyph name="bonus" size={20} />×{keys}
        </span>
      )}
      <span className="ccard__info">
        <span className="ccard__name">
          <span>{kase.name}</span>
        </span>
        <CaseMeta kase={kase} byId={byId} />
        {limit && !gone && (
          <span className="ccard__limit">
            <Glyph name="limit" size={22} />
            <span>
              Осталось <b>{formatCoins(limit.left)}</b> из {formatCoins(limit.total)}
            </span>
            <span className="ccard__meter" aria-hidden="true">
              <i style={{ transform: `scaleX(${Math.max(0.03, Math.min(1, limit.left / limit.total))})` }} />
            </span>
          </span>
        )}
        <span className={cx('ccard__price', tickets && 'ccard__price--tickets', history && 'is-moving')}>
          {tickets ? <Ticket size={21} /> : <Coin size={20} />}
          <b>{formatCoins(tickets ? (kase.ticketPrice ?? 0) : kase.price)}</b>
          {tickets && <small>{plural(kase.ticketPrice ?? 0, 'тикет', 'тикета', 'тикетов')}</small>}
          {kase.priceHistory && <PriceTrend prices={kase.priceHistory} />}
        </span>
      </span>
    </a>
  );
}

/** «до X»: the dearest brainrot the case can really drop, and how many different prizes are inside. */
function CaseMeta({ kase, byId }: { kase: CaseDef; byId: Map<string, { name: string; image: string; price: number }> }) {
  let top: { name: string; image: string; price: number } | undefined;
  if (!kase.mystery)
    for (const it of kase.items) {
      const b = byId.get(it.brainrotId);
      if (b && (!top || b.price > top.price)) top = b;
    }
  return (
    <span className="ccard__meta">
      {top ? (
        <span className="ccard__top" title={top.name}>
          <img src={top.image} alt="" width={24} height={24} loading="lazy" decoding="async" />
          до {formatCoins(top.price)}
        </span>
      ) : (
        <span className="ccard__top">Что внутри — сюрприз</span>
      )}
      {!kase.mystery && <span className="ccard__count">{kase.items.length} шт.</span>}
    </span>
  );
}
