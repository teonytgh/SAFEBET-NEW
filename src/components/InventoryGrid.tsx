import type { ReactNode } from 'react';
import { BrainrotCard } from './BrainrotCard';
import { EmptyState } from './EmptyState';
import { getBrainrot } from '../data/brainrots';
import type { InventoryItem } from '../store/game';

interface Props {
  items: InventoryItem[];
  selectedUid?: string | null;
  disabled?: boolean;
  onPick: (item: InventoryItem) => void;
  onOpenShop: () => void;
  meta?: (item: InventoryItem) => ReactNode;
}

export function InventoryGrid({ items, selectedUid, disabled, onPick, onOpenShop, meta }: Props) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon="box"
        title="Инвентарь пуст"
        text="Купи первого брейнрота в магазине — и сразу в игру."
        action={
          <button type="button" className="btn btn--primary" onClick={onOpenShop}>
            Открыть магазин
          </button>
        }
      />
    );
  }
  const sorted = [...items].sort((a, b) => getBrainrot(b.brainrotId).price - getBrainrot(a.brainrotId).price);
  return (
    <div className="grid">
      {sorted.map((item) => (
        <BrainrotCard
          key={item.uid}
          brainrot={getBrainrot(item.brainrotId)}
          selected={selectedUid === item.uid}
          disabled={disabled}
          meta={meta?.(item)}
          onClick={() => onPick(item)}
        />
      ))}
    </div>
  );
}
