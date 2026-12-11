import { getLang, setLang } from '../lib/i18n';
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
import { liteChoice, liteOn, setLite, weakDevice } from '../lib/look';
import { setSnowOnDevice, setWinterTheme, snowOnDevice, winterThemeOn, winterWindow } from '../lib/season';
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

/** «Зимняя тема» (2026-11-28): the winter look on this device until 15 January; off brings the usual look back. */
function WinterCard() {
  if (!winterWindow()) return null;
  return (
    <Card title="Зимняя тема" text="Снег, гирлянда и зимние цвета. Выключи — вернётся обычный вид (на этом устройстве)">
      <Switch on={winterThemeOn()} label="Зимняя тема" onChange={(v) => setWinterTheme(v)} />
    </Card>
  );
}

/** «Снег» (2026-12-11): snowflakes over every page on this device (an admin may switch them off for everybody). */
function SnowCard() {
  const [on, setOn] = useState(snowOnDevice());
  return (
    <Card title="Снег" text="Падающий снег поверх всех страниц (на этом устройстве)">
      <Switch on={on} label="Снег" onChange={(v) => { setOn(v); setSnowOnDevice(v); }} />
    </Card>
  );
}

export function SettingsSheet() {
  const { sheet } = useUi();
  const [sound, setSound] = useState(() => !isMuted());
  const music = useBgMusic();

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
        <LiteCard />
        <WinterCard />
          <SnowCard />
        <Card title="Язык · Мова" text="Українська — головні екрани; решта поки російською" wide>
          <Segmented value={getLang()} label="Язык" options={[{ id: 'ru' as const, label: 'Русский' }, { id: 'uk' as const, label: 'Українська' }]} onChange={(l) => l !== getLang() && setLang(l)} />
        </Card>
        <button type="button" className="set-card set-card--link" onClick={() => openSheet('fair')}>
          <span className="set-card__text">
            <span className="set-card__title">Честная игра</span>
            <span className="set-card__sub">Проверь любую свою игру одним нажатием</span>
          </span>
          <Icon name="chevronRight" size={20} />
        </button>
        <p className="settings__docs">
          <a href={routeHref('terms')} onClick={closeSheet}>
            Пользовательское соглашение
          </a>
          <a href={routeHref('rules')} onClick={closeSheet}>
            Правила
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

interface FairGame {
  id: number;
  game: string;
  win: boolean;
  pair: number;
  nonce: number;
  r: number;
  chance: number | null;
  name: string | null;
  image: string | null;
  at: number;
}

interface FairState {
  games: FairGame[];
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

const GAME_LABEL: Record<string, string> = { case: 'Кейс', upgrade: 'Апгрейд', bottle: 'Бутылочка', ritual: 'Ритуал' };

type Check = { ok: boolean; r: number } | 'busy';

/** Recomputes one game in the browser from the revealed seed: the same number → ✓. */
async function checkGame(g: FairGame, pair: FairState['revealed'][number]): Promise<{ ok: boolean; r: number }> {
  const hashOk = (await sha256Hex(pair.seed)) === pair.hash;
  const r = rollFromHex(await hmacHex(pair.seed, fairMessage(pair.clientSeed, g.nonce)));
  return { ok: hashOk && Math.abs(r - g.r) < 1e-9, r };
}

/** One recent game: what it was, and a one-tap check once its pair is revealed. */
function FairGameRow({ g, pair, check, onCheck }: { g: FairGame; pair: FairState['revealed'][number] | undefined; check: Check | undefined; onCheck: () => void }) {
  return (
    <li className={cx('fairg', check && check !== 'busy' && (check.ok ? 'is-ok' : 'is-bad'))}>
      <span className="fairg__art">{g.image ? <img src={g.image} alt="" /> : <Icon name="dice" size={20} />}</span>
      <span className="fairg__text">
        <b>{g.name ?? GAME_LABEL[g.game] ?? g.game}</b>
        <small>
          {GAME_LABEL[g.game] ?? g.game}
          {g.game === 'upgrade' && (g.win ? ' · вышел' : ' · мимо')} · игра №{g.nonce}
          {g.chance != null && ` · шанс ${(g.chance * 100).toFixed(2)}%`}
        </small>
        {check && check !== 'busy' && (
          <small className="fairg__res">
            {check.ok ? '✓ Совпало' : '✗ Не совпало'} · число {check.r.toFixed(6)}
            {g.chance != null && (check.r < g.chance ? ' < шанса → победа' : ' ≥ шанса → проигрыш')}
          </small>
        )}
      </span>
      {pair ? (
        check && check !== 'busy' ? (
          <span className={cx('fairg__mark', check.ok ? 'is-ok' : 'is-bad')} aria-label={check.ok ? 'Честно' : 'Не совпало'}>
            {check.ok ? '✓' : '✗'}
          </span>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" disabled={check === 'busy'} onClick={onCheck}>
            Проверить
          </button>
        )
      ) : (
        <span className="fairg__wait">после смены ключа</span>
      )}
    </li>
  );
}

/**
 * «Честная игра» (2026-11-28, the owner: «сделай понятнее разбираться и изи чекать»): three steps in plain words, the
 * player's last games with a one-tap «Проверить» (recomputed in the browser → ✓), one button that reveals the key and
 * checks everything; the seeds and the manual calculator are folded under «Для продвинутых».
 */
export function FairSheet() {
  const { sheet } = useUi();
  const open = sheet === 'fair';
  const q = useQuery({ queryKey: FAIR_KEY, queryFn: () => api<FairState>('/api/fair'), enabled: open, staleTime: 5_000 });
  const [seed, setSeed] = useState('');
  const [busy, setBusy] = useState(false);
  const [checks, setChecks] = useState<Record<number, Check>>({});
  const st = q.data;
  useEffect(() => {
    if (st) setSeed(st.active.clientSeed);
  }, [st]);

  const pairOf = (g: FairGame, s: FairState | undefined = st) => s?.revealed.find((p) => p.id === g.pair);

  const check = async (g: FairGame, s: FairState | undefined = st) => {
    const pair = pairOf(g, s);
    if (!pair) return;
    setChecks((c) => ({ ...c, [g.id]: 'busy' }));
    const res = await checkGame(g, pair);
    setChecks((c) => ({ ...c, [g.id]: res }));
  };

  const checkAll = async (s: FairState) => {
    for (const g of s.games) if (pairOf(g, s)) await check(g, s);
  };

  const rotate = async (clientSeed?: string, thenCheck = false) => {
    setBusy(true);
    try {
      const next = await api<FairState>('/api/fair/rotate', { body: clientSeed ? { clientSeed } : {} });
      queryClient.setQueryData(FAIR_KEY, next);
      toast(clientSeed ? 'Свой ключ сохранён — начата новая пара' : 'Ключ раскрыт — можно проверять', 'success');
      if (thenCheck) await checkAll(next);
    } catch (e) {
      toast(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const waiting = st ? st.games.filter((g) => !pairOf(g)).length : 0;
  const checkable = st ? st.games.filter((g) => pairOf(g)).length : 0;
  const okCount = Object.values(checks).filter((c) => c !== 'busy' && c.ok).length;

  return (
    <Sheet open={open} onClose={closeSheet} title="Честная игра">
      <div className="fair">
        <ol className="fair__steps">
          <li>
            <b>1</b>
            <span>
              Ещё до игры результат зашифрован нашим <em>секретным ключом</em>. Ты видишь только его отпечаток — поменять ключ незаметно мы уже не можем.
            </span>
          </li>
          <li>
            <b>2</b>
            <span>Каждая игра — это номер. Её число считается из нашего ключа, твоего ключа и номера игры. Число решает дроп в кейсе и исход апгрейда.</span>
          </li>
          <li>
            <b>3</b>
            <span>Нажми «Раскрыть ключ и проверить» — мы покажем ключ, а телефон сам пересчитает каждую игру. Совпало — горит ✓.</span>
          </li>
        </ol>
        {!st ? (
          <p className="hint">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>
        ) : (
          <>
            <div className="fair__head">
              <p className="fair__label">Мои последние игры</p>
              {okCount > 0 && <span className="fair__okcount">✓ {okCount} проверено</span>}
            </div>
            {st.games.length ? (
              <ul className="fair__games-list">
                {st.games.map((g) => (
                  <FairGameRow key={g.id} g={g} pair={pairOf(g)} check={checks[g.id]} onCheck={() => void check(g)} />
                ))}
              </ul>
            ) : (
              <p className="fair__note">Пока нет игр. Открой кейс или сыграй в апгрейдер — они появятся здесь.</p>
            )}
            {waiting > 0 && (
              <button type="button" className="btn btn--primary btn--block" disabled={busy} onClick={() => void rotate(undefined, true)}>
                Раскрыть ключ и проверить {waiting === 1 ? 'игру' : `${waiting} ${waiting < 5 ? 'игры' : 'игр'}`}
              </button>
            )}
            {waiting === 0 && checkable > 0 && (
              <button type="button" className="btn btn--ghost btn--block" disabled={busy} onClick={() => void checkAll(st)}>
                Проверить все
              </button>
            )}
            <p className="fair__note">Ключ меняется и сам — каждые {FAIR_GAMES_PER_PAIR} игр. На этом ключе сыграно {st.active.games} из {FAIR_GAMES_PER_PAIR}.</p>

            <details className="fair__adv">
              <summary>Для продвинутых: ключи и ручной пересчёт</summary>
              <p className="fair__note">
                Число игры r = HMAC-SHA256(server seed, «client seed:номер игры»), первые 52 бита / 2⁵². Апгрейд выигран, если r меньше шанса.
              </p>
              <p className="fair__label">Отпечаток (SHA-256) текущего server seed</p>
              <Seed value={st.active.hash} />
              <p className="fair__label">Твой ключ (client seed)</p>
              <div className="fair__client">
                <input value={seed} maxLength={CLIENT_SEED_MAX} spellCheck={false} onChange={(e) => setSeed(e.target.value.replace(/\s/g, ''))} aria-label="Client seed" />
                <button type="button" className="btn btn--ghost" disabled={busy || !seed || seed === st.active.clientSeed} onClick={() => void rotate(seed)}>
                  Сохранить
                </button>
              </div>
              <p className="fair__note">До {CLIENT_SEED_MAX} символов без пробелов. Новый ключ начинает новую пару — прошлый server seed раскроется.</p>
              {st.revealed.length > 0 && (
                <>
                  <p className="fair__label">Раскрытый server seed прошлой пары</p>
                  <Revealed p={st.revealed[0]!} />
                </>
              )}
              <p className="fair__note fair__note--small">
                По ключам считаются кейсы, апгрейдер и бутылочка. Мины, FUSE и Кнопка — свой ключ раунда (его отпечаток показан до игры), точка
                падения в Краше фиксируется при создании раунда.
              </p>
            </details>
          </>
        )}
      </div>
    </Sheet>
  );
}
