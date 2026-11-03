import { useState } from 'react';
import { Sheet } from './Sheet';
import { Switch } from './Toggle';
import { cx } from '../lib/format';
import { isMuted, setMuted, sfx } from '../lib/sound';
import { closeSheet, useUi } from '../store/ui';
import { routeHref } from '../lib/router';
import { STREAMER_PARTS, setStreamer, useStreamer, type BlurLevel } from '../store/streamer';
import { bgMusic, useBgMusic } from '../lib/bgMusic';
import { autumnSeason } from '../lib/season';
import { setLeaves, useLeaves } from '../store/leaves';


const BLURS: { value: BlurLevel; label: string }[] = [
  { value: 'low', label: 'Слабо' },
  { value: 'mid', label: 'Средне' },
  { value: 'high', label: 'Сильно' },
];

/** «Листопад» (iteration 40): the autumn leaves can be switched off on a weak phone. */
function LeavesSetting() {
  const leaves = useLeaves();
  return (
    <div className="settings__row">
      <div>
        <p className="settings__title">Листопад</p>
        <p className="settings__text">Осенние листья падают поверх страниц. Если телефон слабый и что-то подтормаживает — выключи.</p>
      </div>
      <Switch on={leaves} label="Листопад" onChange={setLeaves} />
    </div>
  );
}

/** Режим стримера: the streamer's own private things blurred on screen (src/store/streamer.ts). */
function StreamerSettings() {
  const sm = useStreamer();
  return (
    <>
      <div className="settings__row">
        <div>
          <p className="settings__title">
            Режим стримера {sm.on && <span className="sm__badge">в эфире</span>}
          </p>
          <p className="settings__text">
            Прячет твоё личное, пока ты стримишь: баланс, историю, кнопки пополнения и вывода, свои ставки и данные аккаунта. Ниже можно
            выбрать, что именно.
          </p>
        </div>
        <Switch on={sm.on} label="Режим стримера" onChange={(on) => setStreamer((s) => ({ ...s, on }))} />
      </div>
      {sm.on && (
        <div className="sm" role="group" aria-label="Что прятать">
          <p className="sm__head">Что прятать</p>
          {STREAMER_PARTS.map((p) => (
            <div key={p.id} className="settings__row">
              <div>
                <p className="settings__title">{p.title}</p>
                <p className="settings__text">{p.text}</p>
              </div>
              <Switch on={sm.parts[p.id]} label={p.title} onChange={(on) => setStreamer((s) => ({ ...s, parts: { ...s.parts, [p.id]: on } }))} />
            </div>
          ))}
          <div className="sm__blur">
            <div>
              <p className="settings__title">Сила размытия</p>
              <p className="settings__text">Насколько сильно замыливать.</p>
            </div>
            <div className="segmented" role="radiogroup" aria-label="Сила размытия">
              {BLURS.map((b) => (
                <button
                  key={b.value}
                  type="button"
                  role="radio"
                  aria-checked={sm.blur === b.value}
                  className={cx('segmented__opt', sm.blur === b.value && 'is-on')}
                  onClick={() => setStreamer((s) => ({ ...s, blur: b.value }))}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="settings__row">
            <div>
              <p className="settings__title">Показывать под курсором</p>
              <p className="settings__text">Наводишь на размытое — оно видно, пока курсор на нём. Тебе видно, в записи нет: курсор в кадре твой.</p>
            </div>
            <Switch on={sm.reveal} label="Показывать под курсором" onChange={(reveal) => setStreamer((s) => ({ ...s, reveal }))} />
          </div>
        </div>
      )}
    </>
  );
}

export function SettingsSheet() {
  const { sheet } = useUi();
  const [sound, setSound] = useState(() => !isMuted());
  const music = useBgMusic();

  return (
    <Sheet open={sheet === 'settings'} onClose={closeSheet} title="Настройки">
      <div className="settings">
        <StreamerSettings />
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
        <div className="settings__row">
          <div>
            <p className="settings__title">Фоновая музыка</p>
            <p className="settings__text">
              Две мелодии по кругу, чтобы играть было веселее. Молчит, когда звуки выключены и пока играет Raining Tacos. Музыка: «The
              Arplands» — LordZintick, lofi-луп — omfgdude (CC0, OpenGameArt).
            </p>
          </div>
          <Switch on={music} label="Фоновая музыка" onChange={(on) => bgMusic.set(on)} />
        </div>
        {autumnSeason() && <LeavesSetting />}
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
