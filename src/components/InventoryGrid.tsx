import type { ReactNode } from 'react';
import { BrainrotCard } from './BrainrotCard';
import { EmptyState } from './EmptyState';
import { useCatalog, type Me } from '../api/queries';

export type InventoryItem = Me['inventory'][number];

interface Props {
  items: InventoryItem[];
  selectedUid?: number | null;
  disabled?: boolean;
  onPick: (item: InventoryItem) => void;
  onOpenShop: () => void;
  meta?: (item: InventoryItem) => ReactNode;
}

export function InventoryGrid({ items, selectedUid, disabled, onPick, onOpenShop, meta }: Props) {
  const catalog = useCatalog();
  const known = items.filter((i) => catalog.byId.has(i.brainrotId));
  if (known.length === 0) {
    return (
      <EmptyState
        icon="box"
        title="Инвентарь пуст"
        text="Открой кейс или купи брейнрота в магазине — и сразу в игру."
        action={
          <button type="button" className="btn btn--primary" onClick={onOpenShop}>
            Открыть магазин
          </button>
        }
      />
    );
  }
  const sorted = [...known].sort((a, b) => catalog.byId.get(b.brainrotId)!.price - catalog.byId.get(a.brainrotId)!.price);
  return (
    <div className="grid">
      {sorted.map((item) => (
        <BrainrotCard
          key={item.id}
          brainrot={catalog.byId.get(item.brainrotId)!}
          selected={selectedUid === item.id}
          disabled={disabled}
          meta={meta?.(item)}
          onClick={() => onPick(item)}
        />
      ))}
    </div>
  );
}
