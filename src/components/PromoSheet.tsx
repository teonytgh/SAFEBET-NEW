import { Sheet } from './Sheet';
import { PromoForm } from './PromoForm';
import { SheetPane } from './goo/SheetPane';
import { closeSheet, useUi } from '../store/ui';

/** «Промокод»: a tear-off coupon with the one field for every kind of code. */
export function PromoSheet() {
  const { sheet } = useUi();
  return (
    <Sheet open={sheet === 'promo'} onClose={closeSheet} title="Промокод" className="psheet psheet--sly">
      <SheetPane>
        <div className="coupon">
          <div className="coupon__prizes" aria-hidden="true">
            <img src="/goo/prof/bag-2.svg" width={74} height={64} alt="" />
            <img src="/goo/i/cases.svg" width={58} height={58} alt="" />
            <img src="/goo/i/tag.svg" width={54} height={54} alt="" />
          </div>
          <p className="coupon__text">Монеты, брейнрот, кейс, бонус к пополнению или код друга — всё сюда</p>
          <PromoForm onDone={closeSheet} />
        </div>
        <p className="pane__note">Авто-промокод на главной меняется каждые 2 часа. Подарочные — в нашем канале.</p>
      </SheetPane>
    </Sheet>
  );
}
