import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Sheet } from './Sheet';
import { Switch } from './Toggle';
import { Icon } from './Icon';
import { api, errorMessage } from '../api/client';
import { act, queryClient, setMe, useMe } from '../api/queries';
import { cx } from '../lib/format';
import { VOLUME_EVENT, getVolume, isMuted, setMuted, setVolume, sfx } from '../lib/sound';
import { bgMusic, useBgMusic } from '../lib/bgMusic';
import { closeSheet, openSheet, useUi } from '../store/ui';
import { routeHref } from '../lib/router';
import { STREAMER_PARTS, setStreamer, useStreamer, type BlurLevel } from '../store/streamer';
import { autumnSeason, winterSeason } from '../lib/season';
import { setLeaves, useLeaves } from '../store/leaves';
import { THEMES, currentTheme, liteChoice, liteOn, setLite, setTheme, weakDevice } from '../lib/look';
import { FAIR_GAMES_PER_PAIR, CLIENT_SEED_MAX, fairMessage, rollFromHex } from '../../shared/fair';
import { toast } from '../store/toast';

const BLURS: { value: BlurLevel; label: string }[] = [
  { value: 'low', label: 'Слабо' },
  { value: 'mid', label: 'Средне' },
  { value: 'high', label: 'Сильно' },
];

/** One card of the settings: title, a line under it, the control on the right (or below with `wide`). */
function Card({ title, text, children, wide, extra }: { title: ReactNode; text?: ReactNode; children?: ReactNode; wide?: boolean; extra?: ReactNode }) {
  return (
    <div className={cx('set-card', wide && 'set-card--wide')}>
      <div className="set-card__text">
        <p className="set-card__title">{title}</p>
        {text && <p className="set-card__sub">{text}</p>}
        {extra}
      </div>
      {children && <div className="set-card__ctl">{children}</div>}
    </div>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="set-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={cx('set-seg__opt', value === o.id && 'is-on')} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Режим стримера: the streamer's own private things blurred on screen (src/store/streamer.ts). */
function StreamerCard() {
  const sm = useStreamer();
  return (
    <div className="set-card set-card--wide">
      <div className="set-card__row">
        <div className="set-card__text">
          <p className="set-card__title">
            Режим стримера {sm.on && <span className="sm__badge">в эфире</span>}
          </p>
          <p className="set-card__sub">Прячет твоё личное на стриме: баланс, историю, пополнение и вывод, свои ставки, данные аккаунта</p>
        </div>
        <Switch on={sm.on} label="Режим стримера" onChange={(on) => setStreamer((s) => ({ ...s, on }))} />
      </div>
      {sm.on && (
        <div className="set-sub" role="group" aria-label="Что прятать">
          {STREAMER_PARTS.map((p) => (
            <div key={p.id} className="set-card__row">
              <div className="set-card__text">
                <p className="set-card__title set-card__title--sm">{p.title}</p>
                <p className="set-card__sub">{p.text}</p>
              </div>
              <Switch on={sm.parts[p.id]} label={p.title} onChange={(on) => setStreamer((s) => ({ ...s, parts: { ...s.parts, [p.id]: on } }))} />
            </div>
          ))}
          <p className="set-card__title set-card__title--sm">Сила размытия</p>
          <Segmented value={sm.blur} label="Сила размытия" options={BLURS.map((b) => ({ id: b.value, label: b.label }))} onChange={(blur) => setStreamer((s) => ({ ...s, blur }))} />
          <div className="set-card__row">
            <div className="set-card__text">
              <p className="set-card__title set-card__title--sm">Показывать под курсором</p>
              <p className="set-card__sub">Наводишь на размытое — видно, пока курсор на нём</p>
            </div>
            <Switch on={sm.reveal} label="Показывать под курсором" onChange={(reveal) => setStreamer((s) => ({ ...s, reveal }))} />
          </div>
        </div>
      )}
    </div>
  );
}

function VolumeCard() {
  const [v, setV] = useState(getVolume);
  useEffect(() => {
    const on = () => setV(getVolume());
    window.addEventListener(VOLUME_EVENT, on);
    return () => window.removeEventListener(VOLUME_EVENT, on);
  }, []);
  return (
    <Card title="Громкость">
      <input
        className="set-range"
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(v * 100)}
        aria-label="Громкость"
        style={{ '--p': `${Math.round(v * 100)}%` } as React.CSSProperties}
        onChange={(e) => setVolume(Number(e.target.value) / 100)}
        onPointerUp={() => sfx.coin()}
      />
    </Card>
  );
}

function HideStatsCard() {
  const me = useMe();
  const [busy, setBusy] = useState(false);
  const on = me.user.hideStats ?? false;
  return (
    <Card title="Скрыть свою статистику" text="В LIVE, топах и розыгрышах вместо имени — первая и последняя буква, твой профиль никто не сможет открыть">
      <Switch
        on={on}
        disabled={busy}
        label="Скрыть свою статистику"
        onChange={async (hideStats) => {
          setBusy(true);
          try {
            const r = await act<{ hideStats: boolean }>('/api/privacy', { hideStats });
            setMe(r.me);
          } catch (e) {
            toast(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
    </Card>
  );
}

function TrollCard() {
  const me = useMe();
  const [busy, setBusy] = useState(false);
  const on = me.user.trollOk ?? false;
  return (
    <Card title="Разрешить троллинг" text="Для стримеров: админы смогут присылать тебе безобидные приколы на экран — надписи, курсор-призрак, «бу» от Meowl. Деньги и кнопки они не трогают">
      <Switch
        on={on}
        disabled={busy}
        label="Разрешить троллинг"
        onChange={async (allow) => {
          setBusy(true);
          try {
            const r = await act<{ trollOk: boolean }>('/api/troll/consent', { allow });
            setMe(r.me);
          } catch (e) {
            toast(errorMessage(e));
          } finally {
            setBusy(false);
          }
        }}
      />
    </Card>
  );
}

function LiteCard() {
  const [on, setOn] = useState(liteOn);
  const auto = liteChoice() === null;
  const weak = weakDevice();
  return (
    <Card
      title="Облегчённые эффекты"
      text="Меньше анимаций и декора — плавнее на слабом телефоне или ПК"
      extra={auto && <p className="set-card__auto">{weak ? 'Автоматически: слабое устройство' : 'Автоматически: устройство тянет всё'}</p>}
    >
      <Switch
        on={on}
        label="Облегчённые эффекты"
        onChange={(v) => {
          setLite(v);
          setOn(v);
        }}
      />
    </Card>
  );
}

export function SettingsSheet() {
  const { sheet } = useUi();
  const [sound, setSound] = useState(() => !isMuted());
  const music = useBgMusic();
  const leaves = useLeaves();
  const theme = currentTheme();

  return (
    <Sheet open={sheet === 'settings'} onClose={closeSheet} title="Настройки">
      <div className="set">
        <Card title="Звук" text="Звуки кейсов, игр и кнопок">
          <Switch
            on={sound}
            label="Звук"
            onChange={(on) => {
              setSound(on);
              setMuted(!on);
              if (on) sfx.coin();
            }}
          />
        </Card>
        <VolumeCard />
        <Card title="Фоновая музыка" text="Спокойный плейлист на фоне, тише звуков игры">
          <Switch on={music} label="Фоновая музыка" onChange={(on) => bgMusic.set(on)} />
        </Card>
        <StreamerCard />
        <HideStatsCard />
        <TrollCard />
        <LiteCard />
        {autumnSeason() && (
          <Card title="Листопад" text="Осенние листья падают поверх страниц">
            <Switch on={leaves} label="Листопад" onChange={setLeaves} />
          </Card>
        )}
        {winterSeason() && (
          <Card title="Снегопад" text="Снег сыплет пару секунд, когда открываешь приложение">
            <Switch on={leaves} label="Снегопад" onChange={setLeaves} />
          </Card>
        )}
        {/* «Nova» (2026-11-10) is one look for everybody: the older themes come back with it switched off in index.html. */}
        {document.documentElement.dataset.ui !== 'nova' && (
          <Card title="Тема оформления" text={THEMES.find((t) => t.id === theme)?.note} wide>
            <Segmented value={theme} label="Тема оформления" options={THEMES} onChange={(id) => id !== theme && setTheme(id)} />
          </Card>
        )}
        <button type="button" className="set-card set-card--link" onClick={() => openSheet('fair')}>
          <span className="set-card__text">
            <span className="set-card__title">Честная игра</span>
            <span className="set-card__sub">Свой client seed и смена пары сидов (provably fair)</span>
          </span>
          <Icon name="chevronRight" size={20} />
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

interface FairState {
  active: { id: number; hash: string; clientSeed: string; games: number; of: number };
  revealed: { id: number; seed: string; hash: string; clientSeed: string; games: number; from: number; to: number }[];
}

const FAIR_KEY = ['fair'] as const;

function copy(text: string) {
  void navigator.clipboard?.writeText(text).then(
    () => toast('Скопировано', 'success'),
    () => toast('Не удалось скопировать', 'error'),
  );
}

function Seed({ value }: { value: string }) {
  return (
    <div className="fair__seed">
      <code>{value}</code>
      <button type="button" className="icon-btn icon-btn--ghost" aria-label="Скопировать" onClick={() => copy(value)}>
        <Icon name="copy" size={18} />
      </button>
    </div>
  );
}

async function hmacHex(key: string, msg: string) {
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(s: string) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  return Array.from(d, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** A revealed pair: its hash checked in the browser, and any game of it recomputed by its number. */
function Revealed({ p }: { p: FairState['revealed'][number] }) {
  const [hashOk, setHashOk] = useState<boolean | null>(null);
  const [nonce, setNonce] = useState(1);
  const [roll, setRoll] = useState<number | null>(null);
  useEffect(() => {
    void sha256Hex(p.seed).then((h) => setHashOk(h === p.hash));
  }, [p.seed, p.hash]);
  return (
    <div className="fair__past">
      <Seed value={p.seed} />
      <p className="fair__note">
        Его SHA-256 = {p.hash.slice(0, 16)}… {hashOk === null ? '' : hashOk ? '✓ совпадает с хэшем, который был виден до игр' : '✗ не совпадает'} · client seed «{p.clientSeed}» · игр: {p.games}
      </p>
      {p.games > 0 && (
        <div className="fair__check">
          <label>
            Игра №
            <input type="number" min={1} max={p.games} value={nonce} onChange={(e) => setNonce(Math.max(1, Math.min(p.games, Number(e.target.value) || 1)))} />
          </label>
          <button type="button" className="btn btn--ghost btn--sm" onClick={async () => setRoll(rollFromHex(await hmacHex(p.seed, fairMessage(p.clientSeed, nonce))))}>
            Посчитать
          </button>
          {roll !== null && (
            <span className="fair__roll">
              r = {roll.toFixed(6)} <small>(апгрейд: победа, если r меньше шанса)</small>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/** «Честная игра»: the active pair's hash, the client seed, games on the pair, «Сменить пару сидов», revealed seeds. */
export function FairSheet() {
  const { sheet } = useUi();
  const open = sheet === 'fair';
  const q = useQuery({ queryKey: FAIR_KEY, queryFn: () => api<FairState>('/api/fair'), enabled: open, staleTime: 5_000 });
  const [seed, setSeed] = useState('');
  const [busy, setBusy] = useState(false);
  const st = q.data;
  useEffect(() => {
    if (st) setSeed(st.active.clientSeed);
  }, [st]);

  const rotate = async (clientSeed?: string) => {
    setBusy(true);
    try {
      const next = await api<FairState>('/api/fair/rotate', { body: clientSeed ? { clientSeed } : {} });
      queryClient.setQueryData(FAIR_KEY, next);
      toast(clientSeed ? 'Client seed сохранён — новая пара сидов' : 'Пара сменена — прошлый server seed раскрыт', 'success');
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={() => openSheet('settings')} title="Честная игра">
      <div className="fair">
        <p className="fair__intro">
          Каждый дроп в кейсах и каждый результат апгрейдера считается из пары сидов: наш <b>server seed</b> (до игр ты видишь только его хэш) и твой{' '}
          <b>client seed</b>. Число игры r = HMAC-SHA256(server seed, «client seed:номер игры»). После смены пары server seed раскрывается — любую игру
          можно пересчитать здесь же.
        </p>
        {!st ? (
          <p className="hint">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>
        ) : (
          <>
            <p className="fair__label">Server seed (хэш активной пары)</p>
            <Seed value={st.active.hash} />
            <p className="fair__label">Client seed</p>
            <div className="fair__client">
              <input value={seed} maxLength={CLIENT_SEED_MAX} spellCheck={false} onChange={(e) => setSeed(e.target.value.replace(/\s/g, ''))} aria-label="Client seed" />
              <button type="button" className="btn btn--ghost" disabled={busy || !seed || seed === st.active.clientSeed} onClick={() => rotate(seed)}>
                Сохранить
              </button>
            </div>
            <p className="fair__note">До {CLIENT_SEED_MAX} символов без пробелов. Новый client seed начинает новую пару — прошлый server seed раскроется.</p>
            <div className="fair__games">
              <span>Игр на этой паре</span>
              <b>
                {st.active.games} из {FAIR_GAMES_PER_PAIR}
              </b>
            </div>
            <button type="button" className="btn btn--primary btn--block" disabled={busy} onClick={() => rotate()}>
              Сменить пару сидов
            </button>
            <p className="fair__note">Пара меняется и сама — каждые {FAIR_GAMES_PER_PAIR} игр.</p>
            {st.revealed.length > 0 && (
              <>
                <p className="fair__label">Раскрытый server seed прошлой пары</p>
                <Revealed p={st.revealed[0]!} />
              </>
            )}
            <p className="fair__note fair__note--small">
              По сидам считаются кейсы и апгрейдер. Мины и FUSE — свой ключ раунда (его хэш показан до игры), точка падения в Краше фиксируется при
              создании раунда.
            </p>
          </>
        )}
      </div>
    </Sheet>
  );
}
