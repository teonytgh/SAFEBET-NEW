import { getLang, setLang } from '../lib/i18n';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Sheet } from './Sheet';
import { Switch } from './Toggle';
import { Icon } from './Icon';
import { Glyph, type GooIcon } from './Glyph';
import { SheetPane } from './goo/SheetPane';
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
import '../styles/goo/settings.css';

const BLURS: { value: BlurLevel; label: string }[] = [
  { value: 'low', label: 'Слабо' },
  { value: 'mid', label: 'Средне' },
  { value: 'high', label: 'Сильно' },
];

/** One line of the settings: a sticker icon, what it is, the control on the right (or below with `wide`). */
function Row({ icon, tone, title, text, children, wide }: { icon?: GooIcon; tone?: string; title: ReactNode; text?: ReactNode; children?: ReactNode; wide?: boolean }) {
  return (
    <div className={cx('srow', wide && 'srow--wide', !icon && 'srow--sub')}>
      {icon && (
        <i className="srow__ico" data-tone={tone} aria-hidden="true">
          <Glyph name={icon} size={28} />
        </i>
      )}
      <div className="srow__text">
        <b>{title}</b>
        {text && <small>{text}</small>}
      </div>
      {children && <div className="srow__ctl">{children}</div>}
    </div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sgroup">
      <h3>{title}</h3>
      <div className="sgroup__box">{children}</div>
    </section>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className="segmented__opt" onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Режим стримера: the streamer's own private things blurred on screen (src/store/streamer.ts). */
function StreamerRow() {
  const sm = useStreamer();
  return (
    <>
      <Row
        icon="live"
        tone="red"
        title={
          <>
            Режим стримера {sm.on && <em className="g-tag" data-tone="red">в эфире</em>}
          </>
        }
        text="Прячет твоё личное на стриме: баланс, историю, пополнение и вывод, свои ставки, данные аккаунта"
      >
        <Switch on={sm.on} label="Режим стримера" onChange={(on) => setStreamer((s) => ({ ...s, on }))} />
      </Row>
      {sm.on && (
        <div className="ssub" role="group" aria-label="Что прятать">
          {STREAMER_PARTS.map((p) => (
            <Row key={p.id} title={p.title} text={p.text}>
              <Switch on={sm.parts[p.id]} label={p.title} onChange={(on) => setStreamer((s) => ({ ...s, parts: { ...s.parts, [p.id]: on } }))} />
            </Row>
          ))}
          <Row title="Сила размытия" wide>
            <Segmented value={sm.blur} label="Сила размытия" options={BLURS.map((b) => ({ id: b.value, label: b.label }))} onChange={(blur) => setStreamer((s) => ({ ...s, blur }))} />
          </Row>
          <Row title="Показывать под курсором" text="Наводишь на размытое — видно, пока курсор на нём">
            <Switch on={sm.reveal} label="Показывать под курсором" onChange={(reveal) => setStreamer((s) => ({ ...s, reveal }))} />
          </Row>
        </div>
      )}
    </>
  );
}

function VolumeRow({ off }: { off: boolean }) {
  const [v, setV] = useState(getVolume);
  useEffect(() => {
    const on = () => setV(getVolume());
    window.addEventListener(VOLUME_EVENT, on);
    return () => window.removeEventListener(VOLUME_EVENT, on);
  }, []);
  const pct = Math.round(v * 100);
  return (
    <div className={cx('svol', off && 'is-off')}>
      <span>
        Громкость <b>{pct}</b>
      </span>
      <input type="range" min={0} max={100} step={1} value={pct} aria-label="Громкость" style={{ '--p': `${pct}%` } as React.CSSProperties} onChange={(e) => setVolume(Number(e.target.value) / 100)} onPointerUp={() => sfx.coin()} />
    </div>
  );
}

function HideStatsRow() {
  const me = useMe();
  const [busy, setBusy] = useState(false);
  const on = me.user.hideStats ?? false;
  return (
    <Row icon="mask" tone="grape" title="Скрыть свою статистику" text="В LIVE, топах и розыгрышах вместо имени — первая и последняя буква, твой профиль никто не сможет открыть">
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
    </Row>
  );
}

function LiteRow() {
  const [on, setOn] = useState(liteOn);
  const auto = liteChoice() === null;
  return (
    <Row icon="bolt" tone="sun" title="Облегчённые эффекты" text={`Плавнее на слабом телефоне или ПК${auto ? (weakDevice() ? '. Автоматически: слабое устройство' : '. Автоматически: устройство тянет всё') : ''}`}>
      <Switch
        on={on}
        label="Облегчённые эффекты"
        onChange={(v) => {
          setLite(v);
          setOn(v);
        }}
      />
    </Row>
  );
}

/** «Зимняя тема» (2026-11-28): the winter look on this device until 15 January; off brings the usual look back. */
function WinterRow() {
  if (!winterWindow()) return null;
  return (
    <Row icon="calendar" tone="mint" title="Зимняя тема" text="Шапки, гирлянда и снег на карточках">
      <Switch on={winterThemeOn()} label="Зимняя тема" onChange={(v) => setWinterTheme(v)} />
    </Row>
  );
}

/** «Снег» (2026-12-11): snowflakes over every page on this device (an admin may switch them off for everybody). */
function SnowRow() {
  const [on, setOn] = useState(snowOnDevice());
  return (
    <Row icon="snow" tone="sky" title="Снег" text="Падает поверх всех страниц">
      <Switch
        on={on}
        label="Снег"
        onChange={(v) => {
          setOn(v);
          setSnowOnDevice(v);
        }}
      />
    </Row>
  );
}

export function SettingsSheet() {
  const { sheet } = useUi();
  const [sound, setSound] = useState(() => !isMuted());
  const music = useBgMusic();

  return (
    <Sheet open={sheet === 'settings'} onClose={closeSheet} title="Настройки" className="psheet">
      <SheetPane className="setx">
        <Group title="Звук">
          <Row icon="sound" tone="orange" title="Звук" text="Кейсы, игры и кнопки">
            <Switch
              on={sound}
              label="Звук"
              onChange={(on) => {
                setSound(on);
                setMuted(!on);
                if (on) sfx.coin();
              }}
            />
          </Row>
          <VolumeRow off={!sound} />
          <Row icon="music" tone="pink" title="Фоновая музыка" text="Тише звуков игры">
            <Switch on={music} label="Фоновая музыка" onChange={(on) => bgMusic.set(on)} />
          </Row>
        </Group>
        <Group title="Вид">
          <WinterRow />
          <SnowRow />
          <LiteRow />
          <Row icon="world" tone="sky" title="Язык · Мова" text="Українська — головні екрани; решта поки російською" wide>
            <Segmented value={getLang()} label="Язык" options={[{ id: 'ru' as const, label: 'Русский' }, { id: 'uk' as const, label: 'Українська' }]} onChange={(l) => l !== getLang() && setLang(l)} />
          </Row>
        </Group>
        <Group title="Приватность">
          <HideStatsRow />
          <StreamerRow />
        </Group>
        <button type="button" className="sfair" onClick={() => openSheet('fair')}>
          <img src="/goo/prof/fair-3.svg" width={84} height={64} alt="" />
          <span>
            <b>Честная игра</b>
            <small>Проверь любую свою игру одним нажатием</small>
          </span>
          <Glyph name="chevron" size={20} />
        </button>
        <p className="sdocs">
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
      </SheetPane>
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
    <div className="fseed">
      <code>{value}</code>
      <button type="button" className="icon-btn" aria-label="Скопировать" onClick={() => copy(value)}>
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
    <div className="fpast">
      <Seed value={p.seed} />
      <p className="fnote">
        Его SHA-256 = {p.hash.slice(0, 16)}… {hashOk === null ? '' : hashOk ? '✓ совпадает с хэшем, который был виден до игр' : '✗ не совпадает'} · client seed «{p.clientSeed}» · игр: {p.games}
      </p>
      {p.games > 0 && (
        <div className="fcheck">
          <label>
            Игра №
            <input type="number" min={1} max={p.games} value={nonce} onChange={(e) => setNonce(Math.max(1, Math.min(p.games, Number(e.target.value) || 1)))} />
          </label>
          <button type="button" className="btn btn--ghost btn--sm" onClick={async () => setRoll(rollFromHex(await hmacHex(p.seed, fairMessage(p.clientSeed, nonce))))}>
            Посчитать
          </button>
          {roll !== null && (
            <span className="froll">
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
    <li className={cx('fgame', check && check !== 'busy' && (check.ok ? 'is-ok' : 'is-bad'))}>
      <span className="fgame__art">{g.image ? <img src={g.image} alt="" /> : <Icon name="dice" size={20} />}</span>
      <span className="fgame__text">
        <b>{g.name ?? GAME_LABEL[g.game] ?? g.game}</b>
        <small>
          {GAME_LABEL[g.game] ?? g.game}
          {g.game === 'upgrade' && (g.win ? ' · вышел' : ' · мимо')} · игра №{g.nonce}
          {g.chance != null && ` · шанс ${(g.chance * 100).toFixed(2)}%`}
        </small>
        {check && check !== 'busy' && (
          <small className="fgame__res">
            {check.ok ? '✓ Совпало' : '✗ Не совпало'} · число {check.r.toFixed(6)}
            {g.chance != null && (check.r < g.chance ? ' < шанса → победа' : ' ≥ шанса → проигрыш')}
          </small>
        )}
      </span>
      {pair ? (
        check && check !== 'busy' ? (
          <span className={cx('fgame__mark', check.ok ? 'is-ok' : 'is-bad')} aria-label={check.ok ? 'Честно' : 'Не совпало'}>
            {check.ok ? '✓' : '✗'}
          </span>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" disabled={check === 'busy'} onClick={onCheck}>
            Проверить
          </button>
        )
      ) : (
        <span className="fgame__wait">после смены ключа</span>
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
    <Sheet open={open} onClose={closeSheet} title="Честная игра" className={cx('psheet', okCount > 0 && 'psheet--win')}>
      <SheetPane
        foot={
          st && waiting > 0 ? (
            <button type="button" className="btn btn--primary btn--lg btn--block" disabled={busy} onClick={() => void rotate(undefined, true)}>
              Раскрыть ключ и проверить {waiting === 1 ? 'игру' : `${waiting} ${waiting < 5 ? 'игры' : 'игр'}`}
            </button>
          ) : st && checkable > 0 ? (
            <button type="button" className="btn btn--lg btn--block" disabled={busy} onClick={() => void checkAll(st)}>
              Проверить все
            </button>
          ) : undefined
        }
      >
        <ol className="fsteps">
          <li>
            <img src="/goo/prof/fair-1.svg" width={104} height={80} alt="" />
            <span>
              Ещё до игры результат зашифрован нашим <em>секретным ключом</em>. Ты видишь только его отпечаток — поменять ключ незаметно мы уже не можем.
            </span>
          </li>
          <li>
            <img src="/goo/prof/fair-2.svg" width={104} height={80} alt="" />
            <span>Каждая игра — это номер. Её число считается из нашего ключа, твоего ключа и номера игры. Число решает дроп в кейсе и исход апгрейда.</span>
          </li>
          <li>
            <img src="/goo/prof/fair-3.svg" width={104} height={80} alt="" />
            <span>Нажми «Раскрыть ключ и проверить» — мы покажем ключ, а телефон сам пересчитает каждую игру. Совпало — горит ✓.</span>
          </li>
        </ol>
        {!st ? (
          <p className="pane__note">{q.isError ? errorMessage(q.error) : 'Загружаем…'}</p>
        ) : (
          <>
            <div className="fhead">
              <p className="flabel">Мои последние игры</p>
              {okCount > 0 && <span className="g-tag" data-tone="lime">✓ {okCount} проверено</span>}
            </div>
            {st.games.length ? (
              <ul className="fgames">
                {st.games.map((g) => (
                  <FairGameRow key={g.id} g={g} pair={pairOf(g)} check={checks[g.id]} onCheck={() => void check(g)} />
                ))}
              </ul>
            ) : (
              <p className="fnote">Пока нет игр. Открой кейс или сыграй в апгрейдер — они появятся здесь.</p>
            )}
            <p className="fnote">Ключ меняется и сам — каждые {FAIR_GAMES_PER_PAIR} игр. На этом ключе сыграно {st.active.games} из {FAIR_GAMES_PER_PAIR}.</p>

            <details className="fadv">
              <summary>Для продвинутых: ключи и ручной пересчёт</summary>
              <p className="fnote">
                Число игры r = HMAC-SHA256(server seed, «client seed:номер игры»), первые 52 бита / 2⁵². Апгрейд выигран, если r меньше шанса.
              </p>
              <p className="flabel">Отпечаток (SHA-256) текущего server seed</p>
              <Seed value={st.active.hash} />
              <p className="flabel">Твой ключ (client seed)</p>
              <div className="fclient">
                <input value={seed} maxLength={CLIENT_SEED_MAX} spellCheck={false} onChange={(e) => setSeed(e.target.value.replace(/\s/g, ''))} aria-label="Client seed" />
                <button type="button" className="btn" disabled={busy || !seed || seed === st.active.clientSeed} onClick={() => void rotate(seed)}>
                  Сохранить
                </button>
              </div>
              <p className="fnote">До {CLIENT_SEED_MAX} символов без пробелов. Новый ключ начинает новую пару — прошлый server seed раскроется.</p>
              {st.revealed.length > 0 && (
                <>
                  <p className="flabel">Раскрытый server seed прошлой пары</p>
                  <Revealed p={st.revealed[0]!} />
                </>
              )}
              <p className="fnote">
                По ключам считаются кейсы, апгрейдер и бутылочка. Мины, FUSE и Кнопка — свой ключ раунда (его отпечаток показан до игры), точка
                падения в Краше фиксируется при создании раунда.
              </p>
            </details>
          </>
        )}
      </SheetPane>
    </Sheet>
  );
}
