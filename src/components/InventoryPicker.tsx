import { useState } from 'react';
import { InventoryGrid, type InventoryItem } from './InventoryGrid';
import { Sheet } from './Sheet';
import { Shop } from './Shop';
import { Tabs } from './Tabs';
import { useMe } from '../api/queries';

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (item: InventoryItem) => void;
  selectedUid?: number | null;
}

export function InventoryPicker({ open, onClose, onPick, selectedUid }: Props) {
  const me = useMe();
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
          items={me.inventory}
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
