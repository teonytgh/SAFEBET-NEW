import type { ReactNode } from 'react';
import { Coin } from './Coin';
import { TIER_LABEL, brainrotImage, tierOf, type Brainrot } from '../data/brainrots';
import { cx, formatCoins } from '../lib/format';

interface Props {
  brainrot: Brainrot;
  selected?: boolean;
  disabled?: boolean;
  muted?: boolean;
  meta?: ReactNode;
  onClick?: () => void;
}

export function BrainrotCard({ brainrot, selected, disabled, muted, meta, onClick }: Props) {
  const tier = tierOf(brainrot.price);
  return (
    <button
      type="button"
      className={cx('bcard', `tier-${tier}`, selected && 'is-selected', muted && 'is-muted')}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      <span className="bcard__art">
        <img src={brainrotImage(brainrot.id)} alt="" loading="lazy" decoding="async" />
      </span>
      <span className="bcard__name">{brainrot.name}</span>
      <span className="bcard__price">
        <Coin size={14} />
        {formatCoins(brainrot.price)}
      </span>
      <span className="visually-hidden">{TIER_LABEL[tier]}</span>
      {meta && <span className="bcard__meta">{meta}</span>}
    </button>
  );
}

export function BrainrotThumb({ brainrot, size = 40 }: { brainrot: Brainrot; size?: number }) {
  return (
    <span className={cx('bthumb', `tier-${tierOf(brainrot.price)}`)} style={{ width: size, height: size }}>
      <img src={brainrotImage(brainrot.id)} alt="" decoding="async" />
    </span>
  );
}
