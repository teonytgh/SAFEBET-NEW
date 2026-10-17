import { useState } from 'react';
import { Sheet } from './Sheet';
import { Switch } from './Toggle';
import { isMuted, setMuted, sfx } from '../lib/sound';
import { closeSheet, useUi } from '../store/ui';

export function SettingsSheet() {
  const { sheet } = useUi();
  const [sound, setSound] = useState(() => !isMuted());

  return (
    <Sheet open={sheet === 'settings'} onClose={closeSheet} title="Настройки">
      <div className="settings">
        <div className="settings__row">
          <div>
            <p className="settings__title">Звуки</p>
            <p className="settings__text">Щелчки рулетки, выигрыши, взрыв ракеты.</p>
          </div>
          <Switch
            on={sound}
            label="Звуки"
            onChange={(on) => {
              setSound(on);
              setMuted(!on);
              if (on) sfx.coin();
            }}
          />
        </div>
      </div>
    </Sheet>
  );
}
