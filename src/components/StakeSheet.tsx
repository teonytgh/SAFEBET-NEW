import { useState } from 'react';
import { InventoryGrid, type InventoryItem } from './InventoryGrid';
import { Sheet } from './Sheet';
import { Shop } from './Shop';
import { Tabs } from './Tabs';
import { useMe } from '../api/queries';

/** Picks several brainrots for a stake (in order), with the shop one tab away. */
export function StakeSheet({ open, onClose, picked, max, onToggle }: { open: boolean; onClose: () => void; picked: number[]; max: number; onToggle: (item: InventoryItem) => void }) {
  const me = useMe();
  const [tab, setTab] = useState<'mine' | 'shop'>('mine');
  return (
    <Sheet open={open} onClose={onClose} title={`Ставка — до ${max} брейнротов`}>
      <Tabs
        label="Источник"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mine', label: `Мои предметы${picked.length ? ` · ${picked.length}/${max}` : ''}` },
          { value: 'shop', label: 'Магазин' },
        ]}
      />
      {tab === 'mine' ? <InventoryGrid items={me.inventory} selected={picked} onPick={onToggle} onOpenShop={() => setTab('shop')} sortable /> : <Shop onBought={() => setTab('mine')} />}
      <button type="button" className="btn btn--primary btn--block stake-sheet__done" onClick={onClose}>
        Готово{picked.length ? ` · ${picked.length}` : ''}
      </button>
    </Sheet>
  );
}
