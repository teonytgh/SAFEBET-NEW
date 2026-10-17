import { useState } from 'react';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { resetProgress } from '../store/game';
import { toast } from '../store/toast';
import { closeSheet, useUi } from '../store/ui';

export function SettingsSheet() {
  const { sheet } = useUi();
  const [confirming, setConfirming] = useState(false);

  function close() {
    setConfirming(false);
    closeSheet();
  }

  return (
    <Sheet open={sheet === 'settings'} onClose={close} title="Настройки">
      <div className="settings">
        <div className="settings__row">
          <div>
            <p className="settings__title">Демо-прогресс</p>
            <p className="settings__text">Баланс, инвентарь и история хранятся на этом устройстве.</p>
          </div>
        </div>
        {confirming ? (
          <div className="settings__confirm">
            <p>Удалить баланс и все брейнроты? Это нельзя отменить.</p>
            <div className="settings__actions">
              <button type="button" className="btn btn--ghost" onClick={() => setConfirming(false)}>
                Отмена
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={() => {
                  resetProgress();
                  toast('Прогресс сброшен');
                  close();
                }}
              >
                Сбросить
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn--ghost btn--block" onClick={() => setConfirming(true)}>
            <Icon name="reset" size={18} /> Сбросить прогресс
          </button>
        )}
      </div>
    </Sheet>
  );
}
