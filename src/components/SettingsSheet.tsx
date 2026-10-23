import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { Switch } from './Toggle';
import { cx } from '../lib/format';
import { isMuted, setMuted, sfx } from '../lib/sound';
import { fullscreenApi, isDesktopTelegram } from '../lib/telegram';
import { setLayoutPref, useLayout, type LayoutPref } from '../store/layout';
import { closeSheet, useUi } from '../store/ui';
import { routeHref } from '../lib/router';
import { startTour } from '../store/tour';

const VIEWS: { value: LayoutPref; label: string }[] = [
  { value: 'auto', label: 'Авто' },
  { value: 'phone', label: 'Телефон' },
  { value: 'pc', label: 'ПК' },
];

export function SettingsSheet() {
  const { sheet } = useUi();
  const { pref, mode } = useLayout();
  const [sound, setSound] = useState(() => !isMuted());
  const [fs] = useState(fullscreenApi);
  const [fullscreen, setFullscreen] = useState(() => !!fs?.on);

  useEffect(() => fs?.subscribe(() => setFullscreen(fs.on)), [fs]);

  function chooseView(v: LayoutPref) {
    setLayoutPref(v);
    sfx.tap();
    // A PC layout needs room: in Telegram Desktop the Mini App window starts narrow.
    if (v === 'pc' && fs && !fs.on && isDesktopTelegram()) fs.enter();
  }

  return (
    <Sheet open={sheet === 'settings'} onClose={closeSheet} title="Настройки">
      <div className="settings">
        <div className="settings__row settings__row--stack">
          <div>
            <p className="settings__title">Вид</p>
            <p className="settings__text">
              {pref === 'auto' ? `Авто — сейчас ${mode === 'pc' ? 'ПК' : 'телефон'}: на широком окне включается режим ПК.` : mode === 'pc' ? 'Широкая раскладка с меню слева.' : 'Раскладка под экран телефона.'}
            </p>
          </div>
          <div className="segmented" role="radiogroup" aria-label="Вид приложения">
            {VIEWS.map((v) => (
              <button key={v.value} type="button" role="radio" aria-checked={pref === v.value} className={cx('segmented__opt', pref === v.value && 'is-on')} onClick={() => chooseView(v.value)}>
                {v.label}
              </button>
            ))}
          </div>
        </div>
        {fs && (
          <div className="settings__row">
            <div>
              <p className="settings__title">Во весь экран</p>
              <p className="settings__text">Растянуть приложение на всё окно Telegram.</p>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => (fullscreen ? fs.exit() : fs.enter())}>
              <Icon name={fullscreen ? 'close' : 'arrowRight'} size={16} /> {fullscreen ? 'Выйти' : 'Включить'}
            </button>
          </div>
        )}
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
        <button
          type="button"
          className="settings__tour"
          onClick={() => {
            closeSheet();
            startTour();
          }}
        >
          <img src="/meowl/body.webp" alt="" />
          <span>
            Обучение с Meowl
            <small>Пройти заново: бесплатный кейс, разделы, задания</small>
          </span>
          <Icon name="chevronRight" size={18} />
        </button>
        <p className="settings__docs">
          <a href={routeHref('terms')} onClick={closeSheet}>
            Пользовательское соглашение
          </a>
          <a href={routeHref('privacy')} onClick={closeSheet}>
            Политика конфиденциальности
          </a>
          <span>18+ · играй ради удовольствия</span>
        </p>
      </div>
    </Sheet>
  );
}
