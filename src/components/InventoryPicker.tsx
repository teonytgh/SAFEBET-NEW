import type { InventoryItem } from './InventoryGrid';
import { Sheet } from './Sheet';
import { MyBrainrots } from './goo/PickGrid';
import { useMe } from '../api/queries';

interface Props {
  open: boolean;
  onClose: () => void;
  onPick: (item: InventoryItem) => void;
  selectedUid?: number | null;
}

/** Picks one brainrot from the player's inventory; the tap closes the sheet. */
export function InventoryPicker({ open, onClose, onPick, selectedUid }: Props) {
  const me = useMe();
  return (
    <Sheet open={open} onClose={onClose} title="Выбери брейнрота" className="pk-sheet">
      <MyBrainrots
        single
        items={me.inventory}
        selected={selectedUid == null ? [] : [selectedUid]}
        onPick={(item) => {
          onPick(item);
          onClose();
        }}
      />
    </Sheet>
  );
}
