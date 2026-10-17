import { useState } from 'react';
import { InventoryGrid } from './InventoryGrid';
import { Sheet } from './Sheet';
import { Shop } from './Shop';
import { Tabs } from './Tabs';
import { useGame, visibleInventory, type InventoryItem } from '../store/game';

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (item: InventoryItem) => void;
  selectedUid?: string | null;
}

export function InventoryPicker({ open, onClose, onPick, selectedUid }: Props) {
  const state = useGame();
  const [tab, setTab] = useState<'mine' | 'shop'>('mine');

  return (
    <Sheet open={open} onClose={onClose} title="Выбери брейнрота">
      <Tabs
        label="Источник"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: 'Мои предметы' },
          { value: 'shop', label: 'Магазин' },
        ]}
      />
      {tab === 'mine' ? (
        <InventoryGrid
          items={visibleInventory(state)}
          selectedUid={selectedUid}
          onPick={(item) => {
            onPick(item);
            onClose();
          }}
          onOpenShop={() => setTab('shop')}
        />
      ) : (
        <Shop onBought={() => setTab('mine')} />
      )}
    </Sheet>
  );
}
