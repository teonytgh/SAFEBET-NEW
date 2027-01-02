# BrainrotCrash — notes for Claude

**Everything goes to the TEST server first** (`npm run deploy:test`) — catalog/data changes too. Production only on the
owner's explicit «на прод» (2026-11-16: the BrainrotGo brainrots went straight to prod — he said never again).

**Release flow (2027-01-01, the owner: «все обновы делать в тесте… потом когда скажу — полностью перенести на прод»):** work
on the dev branch `ccr-5d85e3d1-0hsjz5` → `npm run deploy:test` → he checks it in the test bot. Only on his word push the
same code to the production branch `ccr-dd80fddd-jvf4d9` (Workers Builds deploys it). Never deploy production otherwise.
- The test server was made a copy of production on 2027-01-01 (`copyProdOnce` in server/stage.ts, once per `stamp` in
  worker/test.ts; game settings in `server/prodSettings.json`; players never copied, maintenance left out). A new copy = refresh
  that JSON and change the stamp; it replaces the test server's cases (saved first in «Конфиги кейсов»).
- worker/test.ts keeps the earlier owners (7263901569, 8621306718) as owners on the TEST server only; production's owner is
  8837300727.
- Cases and settings changed in the test ADMIN are data, not code: pushing code does not move them. Cases go with the test admin's
  «Перенести кейсы и шансы на прод» (it replaces production's cases, a config copy is saved first); settings are set again on
  production by hand.
- «Трейлер обновы» (admin launches the winter trailer) was built on the old dev branch and never released: commit 2597e5c.

## CURRENT LOOK «Goo Park» (2027-01, TEST only until the owner says «на прод»)
The owner: «выбери мультяшный 5… полностью кастомный дизайн, не копирка первого… кнопки в удобных местах… удиви». **Binding guide: `docs/GOO.md`.** In short:
- A night amusement park run by Крашик the slime (`src/components/goo/Krash.tsx`, SVG, poses stand/peek/drape/face, moods). Stickers: one ink outline, flat fills, hard drops, Dela Gothic titles + Rubik.
  Tokens/controls/shell in `src/styles/goo/{tokens,base,controls,shell}.css`, a CSS file per page there. EVERY older stylesheet sits in one cascade layer (`src/styles/legacy.css`, `@layer legacy`): un-layered rules win
  whatever the selector. All the older look notes below are history.
- Icons: `Glyph` → `public/goo/i/*.svg` (Streamline Plump, CC BY 4.0 — credited in the footer and «Правила»; generator `scripts/goo/icons.mjs`), coin `public/goo/coin.svg`, backdrop `scripts/goo/scene.mjs`.
- Bottom bar: Кейсы · Игры · Крашик = Апгрейд · Бонусы · Профиль; the menu button is top right; a page's main action is in `<Dock>` (fixed above the bar, sets `--dock-h`).
- Крашик, win sounds and confetti celebrate ONLY a real plus (drop worth more than it cost) — keep it so.
- «Автоматы» (`#/machines`, `shared/machines.ts`, `server/machines.ts`, migration `20270101100000_machines`): finite capsule pools shared by everybody, drawn without replacement; order = Fisher–Yates from
  sha256(key) committed at filling, key public when the pool ends; the pool's catalog value is 84–88 % of price × capsules (verified, else not filled); own coins only, row lock, idempotent by requestId
  (`case_open_results`); closes by itself only when catalog price edits make it a loss. Not a HOUSE_GAME. Admin (owners) «Автоматы», never shows a running order. Live topic `machines`.
- Limited cases (`cases.limit_total|limit_left`, `server/limits.ts`, migration `20270101200000_limits_streak`): stock taken in the payment's transaction, gift keys too; `sold_out`; never in battles / promo codes / quests / BPlus;
  configs and the test→prod transfer carry the limit only; «Пополнить» in the case editor refills. New numbers go over the socket (`publishLimits`, ≤ once per 25 s a case, at once at 0).
- Day streak + avatar frames (`users.streak_*|frame`, `shared/frames.ts`): cosmetic only — no coins, no odds, no push messages.
- «В апгрейдер» after a drop: `src/lib/upgradeStake.ts`.

## «Admin Abuse» island (2027-01-02, TEST only until the owner says «на прод»)
A 3D Three.js island made by the owner (two hosts: GLITCH and ТЕОНИТ), joined to the site. The owner handed over two built HTML files, not the sources; what is here was restored from them.
- **Client** `arena/src/{game.js,game.css,index.html}` (readable; every change of ours is marked `[site]`) → `scripts/arena/build.mjs` (in `npm run build` and the local server) → `public/arena/` (built files are gitignored; music, GLB,
  fonts, pictures are in git). When the real sources arrive, replace `arena/src` and carry the `[site]` changes over. No offline mode, no role switch, no bots. Model CC BY 4.0 (credited on `#/arena`, `public/arena/LICENSES.txt`).
- **Host page** `#/arena` (`src/pages/Arena.tsx`) → `Island.tsx`: a same-origin frame that stays mounted while the player is on the island; `src/store/island.ts` gives it `window.BrainrotCrash = { openGame(mode, { signal }), arenaSocket() }`.
  `openGame` opens OUR page over the island in the same app (upgrader / cases → home's stalls / mines / slots → machines / dice; `ARENA_MODES`), resolves when it is closed (button, back, Esc, abort), then re-reads `me`. Look: `html[data-island]`
  (`on` or the mode), `src/styles/goo/island.css`. Portrait phone → «Поверни телефон» or the picture turned by CSS. Exit = the frame's `brainrot:exit` message. `landscape` in telegram.ts = fullscreen, orientation lock, swipes.
- **Room** `server/rooms/arena-rules.ts` = the game's rules one to one (`arena.test.ts` plays 40 000 random commands against the functions inside `arena/src/game.js`: change both or neither), catalogues in `arena-data.json`; `arena.ts` = the room
  `arena:main` in `GameRoom`: deltas every 110 ms, a 25 s place for a broken connection, walking speed checked, the quiz answer never sent, chat pace + no links, voice only from hosts (16 kHz PCM, ≤ 48 KB/s), ≤ 60 players, state kept in the object's storage.
- **API** `server/arena.ts`: `POST /api/arena/ticket` (site gates + island ban; role, photo, collection signed into the pass), admin «Ивенты» → «Остров Admin Abuse» (open/close, the two hosts by @username/ID — owners only, bans, journal), setting `arena`
  {open, hosts}; default open on the test server, closed on production. Hosts on the test server until changed in the admin: 8837300727 (@Glitch_blox) and 7263901569 (@teonyt) — `useArenaHosts` in worker/test.ts. Tables `arena_journal|arena_items|arena_bans` (Worker migration `20270102100000_arena`): the room writes lines with a UUID, `settleArena` (ticket, admin page, tick) stores each once.
- Gifts are keepsakes: no coins, no brainrots. Two bring a site title («Легенда острова», «Участник Admin Abuse»). Real prizes = the owner's decision first.
- Every move is a WebSocket message into a Durable Object (20 messages = 1 request; free plan 100 000 a day): moves go ~5 a second and only while something changes.

## Palette & layout
- **Batch 2026-12-11 (the new owner's client: «апгрейдер — абсолютно другая крутка, шансы не трогать… как на видео: почти остановился и ещё чуть крутит… режим музыки — любую музыку и отключать у всех… падение снега, чтобы отключать»):**
  upgrader spin = `UPGRADE_CURVE` in spinCurve.ts, 9 s / 8 turns (`SPIN.normal`): a small pull back, a fast throw, a long brake,
  then ~3 s of the needle creeping on (≈ 80° in the last 3 s) — still ONE flight to the server's roll; slime ring look at the
  end of slime.css (thick goo band, lime zone, white blade, lime comet; purple on a loss). Admin «Музыка и снег»
  (`src/pages/admin/Music.tsx`, ported from BrainrotStorm): `server/music.ts` (setting `music` {tracks, active, off}),
  uploads to KV via `POST /api/admin/music/upload` (raw body, admin + PIN, ≤ 15 MB, `/api/audio/<key>` with ranges);
  `catalog.music` / `musicOff` → `bgMusic.setTrack` / `bgMusic.hold(…, 'admin')`. Snow: `server/snow.ts` (setting `snow`
  {on}, default on, `POST /api/admin/snow`) → `catalog.snow`; `html[data-snow]` (App.tsx) when the admin's switch and the
  device's Настройки → «Снег» (`brainrotcrash:snow`) are both on — the snowfall no longer depends on the winter look.
- **CURRENT LOOK «Slime» (2026-12-11, the new owner after the sale: «поменять дизайн — шрифт, расположение, кнопки, палитру — в виде слайма»):** `src/styles/slime.css` (loaded last instead of pixel.css, `:root:not(#ui):not(#gl):not(#mo):not(#px):not(#sl)`): swamp-dark floor (hue ~160), acid-lime accent from the slime BC logo + a toxic violet, Rubik Variable everywhere and Rubik Wet Paint dripping h1s, glossy goo-blob buttons that squash on press, drips under the header, 3D icons hue-rotated green. Bottom bar = `.snav` (BottomNav.tsx): a docked bar, Кейсы · Игры · a raised round lime «Апгрейд» blob · Бонусы · Меню. «Что нового» = `slime-2026-12`. pixel.css / PixelIcon are no longer used.
- **«Опасная зона» DELETED (2026-12-08, the owner: «удали систему опасной зоны полностью, мы будем вручную через тебя»):**
  no admin section, no `/api/admin/danger*`, `server/danger.ts` gone (`WIPE_PASSWORD` is unused). Resets are done by
  Claude on the owner's word: `scripts/reset-players.sql` (replace `__IDS__`, run through the Supabase Management API) —
  the same wipe plus ❄. Same day: 11 case farmers (Пиратский / Гирсы / Админ Абьюз, ≥ 200 openings in profit) reset,
  logged `manual_reset` in admin_log.
- **Case chances fix (2026-12-08, the owner: «багоюз с пиратским… откати то что игры менял, исправь шансы в кейсах»):** the
  hidden Пиратский / Гирсы-era prices let «open → sell» pay 110–204 % (146 players in profit reset, see the line above).
  A code-level RTP cap was shipped and REVERTED the same day at the owner's word — chances are fixed in the data only:
  every active paid case above 93 % (the owner's style) had its hand-set chances scaled down so the cheapest (auto)
  drop takes the rest — Пасхальный 95.2 → 93, Тропический 96.5 → 93, Новогодний 97.4 → 93, Мистери 95.6 → 93, Лунный
  97.6 → 93 %. Old rows: table `case_items_backup_20261208`. Скибиди / Меовл / Порк / Слон are lottery cases (1 B coin
  almost always, RTP 10–13 %) — left as the owner made them.
- **SEO (2026-11-30, the owner: «в поиске BrainrotCrash — наш сайт первым»):** index.html has a descriptive title, meta description/keywords, canonical, Open Graph (promo/welcome.jpg), JSON-LD `WebApplication` (sameAs t.me/braincrashbot, t.me/BrainrotCrash) and a static `.seo-intro` text inside #root for crawlers (removed at once inside Telegram; React replaces it); `public/robots.txt` (Allow /, Disallow /api/, sitemap) + `public/sitemap.xml`. The test Worker answers its own `Disallow: /` robots (`run_worker_first: ["/robots.txt"]` in wrangler.test.jsonc + worker/test.ts). Search Console / Yandex Webmaster verification is the owner's (his accounts).
- **«Живые пиксели» (2026-12-01, the owner: «перенеси с брейнбатла анимации и дизайн — живой пиксельный», TEST only):**
  `src/styles/pixel.css` (loaded last, `:root:not(#ui):not(#gl):not(#mo):not(#px)`): the reference's LANGUAGE, our own
  art — every corner square (rings, pictures, photos, spinners and dots excepted), stepped 4/6 px pixel corners
  (`--px4`/`--px6` clip-paths) on buttons, chips, inputs, price plates and cards, a pixel bevel on buttons (light top
  row, dark bottom lip, press = 2 px down), fonts Press Start 2P (h1) + Tiny5 (buttons, labels, case names, h2/h3) —
  both OFL with Cyrillic (Pixelify Sans was tried: its Cyrillic reads badly), stepped one-shot motion. Bottom bar icons
  are living pixel sprites (`PixelIcon`, `public/pixel/<name>.png` = 8 frames 16×18 drawn ×2, made by
  `scripts/pixel/nav_sprites.py` from our icons3d: hop + squash + a light pixel crossing), played once when a tab lights
  up and again every 7 s by a class toggle (no endless CSS loop). None of their sprites/CSS used. Off = drop the import.
- **Motion 3 (2026-11-30, the owner: «все анимации… на тест», his reference = a competitor's saved mini app, Brainrot Battle):** `src/styles/motion3.css` (loaded last, `:root:not(#ui):not(#gl):not(#mo)`): our own keyframes in that motion language — springy pops (`--mo-spring`), pages/menu/sheets rise with a 1–2 px overshoot, case cards pop in, the case reel lands with a bounce + window jolt + one light sweep on the won card, the win card springs / stamps its title / sweeps once, LIVE tiles drop in and flash, the upgrader shakes on a loss and pops on a win. One-shot, transform/opacity only (entrances use `backwards` fill so hover/press transforms still work); reduced motion → fades, data-lite → none. Their CSS/art is not copied.
  Same day, part 2 (the owner: «их звуки… не целиком… ракетку побольше, ускорь 1.5х»): our own synthesised sounds in that
  character (`scripts/music/bc_sounds.py` → public/sfx click/soft/tab/open/land/coin/cashout/win/bigwin/lose/whoosh/boom/tick,
  replacing those Kenney files; none of their audio used; fetched as `?v=bc1`); the crash Lottie rocket is ~1.5× bigger
  (`.stage2__rocket` width 31 %, flight path 0.56 w × 0.5 h) and plays at `setSpeed(1.5)`.
  Part 3 (screens «не целиком»): case cards show «до X» under the name — the dearest brainrot the case can drop, a 16 px
  picture + its price (`CaseTop` in Home.tsx, `.case-card__top` in glass.css; none for a mystery case).
- **«Новогодний сезон» (2026-11-28, the owner: «бонусная монета… адвент… как 7 дней… чёрная пятница каждую пятницу —
  включать/выключать/переносить в админке… зимнюю тему фулл передел… в тесте всё заранее запускать»; refused by him:
  ёлка игроков, команды, зимний час, щелчки/удачи/тако по датам, скидки на кейсы в пятницу).** Rules `shared/winter.ts`,
  server `server/winter.ts`, Worker migration `winter` (= `20261229100000_winter.sql`), page `#/winter`
  (`src/pages/Winter.tsx`), admin «Новый год» (`WinterAdmin.tsx`, owners), look `src/styles/winter.css`, art = our blue 3D icon pack (the owner, 2026-11-29: «вместо блендера — 3д иконки
  голубые наши»): Fluent Emoji 3D (MIT) ice / tree / gift / snowflake / snowman / crown + the pack's chest (dark for the black
  case), recoloured by `scripts/recolor_icons3d.py` (the ramp learned from public/icons3d) → `public/winter/*.webp`;
  `scripts/blender/winter_art.py` is no longer used. Season = setting `winter` {start, end, bf, bfw, rafflePrizes,
  adventPrize}: production 1 Dec → 1 Jan MSK; the TEST server moves its start to 28 Nov once (`testStart`) so everything
  can be tried early; owners change the dates in the admin.
  - ❄ Снежинки = `users.snow` (NUMERIC, ≥ 0; the app shows whole flakes, `me.user.snow`, the header `SnowChip` → #/winter).
    Stakes: the `drops_snow` trigger (real, non-demo, in season) — 1 per 10 B in case/battle/upgrade/fuse/dice, 1 per 20 B
    elsewhere, × `bf.snowMult` (3) inside a Black Friday window. Deposits: `winterDeposit` (Stars, crypto, brainrots —
    called next to `payFirstDepositBonus`) 1 per 10 B once per payment ref; a done withdrawal takes its value back
    (`winterWithdraw`, never below 0). Friends: +50 when a friend plays 300 B in the season's 12 % games (tick, every 5 min).
    Every once-only credit/spend is a `winter_log` row (user, kind, ref). Spent only in the shop; worthless after the season.
  - 7-day streak (`POST /api/winter/streak`): needs a deposit ever; 5/5/10/10/15/20/40 ❄, the 7th also a «Снежок» key if the
    last 7 days saw ≥ 100 B staked; one «заморозка» a season for 30 ❄ saves one missed day.
  - Calendar (`POST /api/winter/cells/:day`): 1–25 advent (❄, tickets, winter case keys, the 25th = title «Снеговик» + 60 ❄),
    26–30 countdown (60…100 ❄); countdown cells open after 100…300 B of real stakes that day; a passed advent
    cell opens too — the advent is FREE since 2026-11-29 (the owner: «адвент календарь сделай бесплатной»: no stake condition, `MISSED_CELL_COST` 0; the countdown 26–30 keeps its stakes). Super prize (admin) drawn among those who opened all 25, after the 25th (`winter_winners` 'advent').
  - «Зимняя лавка» (`POST /api/winter/shop`): keys of «Снежок» 150 / «Ёлка» 400 / «Подарок Санты» 1000 ❄ (cases `winter-*`,
    `bonus = 'winter'`, open only with a key → `winter_key`; contents picked by price, hand-set chances, ≈ 0.12 B a flake),
    raffle tickets 100 ❄ (×1…10), title «Снежный король» 500 ❄. Raffle drawn at the season's end, one chance per ticket,
    staff out, prizes from the admin (`winter_winners` 'raffle', bot message).
  - Black Friday EVERY Friday 00:00–24:00 MSK (windows `bfw`, 8 weeks ahead, recomputed by the tick and on every admin
    save; the trigger and the app read them): +25 % (cap 250 B, wagered, once per Friday on the first deposit; never
    staff/twinks), ×3 ❄, the «Чёрный кейс» (`black-friday`, paid 199 B, ≈ 75 % RTP, `bonus = 'black'` → `bf_closed`
    outside a Friday, its own theme shown first on home only then; never in battles), a Friday deposit race when the admin
    set prizes (a giveaway created once per window). Owners: on/off, %, cap, ×, skip / move any Friday, «Запустить сейчас
    на N ч», «Остановить» (`POST /api/admin/winter {action}`), logged `winter_*`. Look: `html[data-bf]` black + gold.
  - Winter look (`html[data-season='winter']`, App.tsx): from 3 days before the season until 15 Jan (`WINTER_LOOK_UNTIL`),
    on the test server at once, unless Настройки → «Зимняя тема» is off on the device (`brainrotcrash:winter`). Aurora-on-ice
    scenes per section, frosted nav with a snow cap, a garland under the header, snow caps on case cards, three slow snow
    layers (`.snowfall`, transform only — the one endless decoration; one layer under data-lite, none with reduced motion).
    Home + «Бонусы»: `WinterBanner` (BF strip, season card). Menu: «Новый год» row. «Что нового» = `winter-2026-12`.
  - Tests: the suite switches Black Friday off in `beforeAll` (it may run on a Friday); `Новогодний сезон` covers it all.

- **Batch 2026-11-28 evening (the owner: «звуки обычные, простые, клик везде… апгрейдер лагает, будто каждую проверяет —
  легко крутящий… убери сундуки семми… ракета 🚀 — анимированная json в ракетке… систему достижений удали… оповещения о
  фри кейсе короче… скрой инфо о звёздах в админке… звуки всех режимов поменяй»):**
  - Sounds: every sound is a CC0 Kenney sample (`public/sfx/*.wav`; «Interface Sounds» + «UI Audio» (the plain click1/
    click3 press clicks) + «Impact Sounds» (boom, land, knock, growl); licences `public/sfx/LICENSE-kenney*.txt`; the
    GitHub mirrors Calinou/kenney-interface-sounds, Calinou/kenney-ui-audio, Boyquotes/kenney-impact-sounds-for-godot —
    kenney.nl itself answers 403 here). `SAMPLES` in sound.ts; the common ones load on the first touch, the rest 1.5 s
    later; every game sound (cases, upgrader pegs, reels, mines, crash, dice, battles, button, bottle, FUSE) maps to a
    sample, the synth is only the first-play fallback. Crash has no engine drone any more (`startEngine` = one whoosh).
  - Upgrader: `targets` / `suggestions` are `useMemo`'d by the stake value, the target grid is `TargetCard` (React.memo +
    one stable handler) — a tap re-renders only the cards that changed (4× throttle, dev build: 950 → ~210–290 ms per tap).
    Spin 4.5 s / 6 turns, `UPGRADE_CURVE` short soft start → long easy stop, a peg tick every 15° (≥ 70 ms apart).
  - Crash rocket: the owner's animated Telegram sticker (`public/crash/rocket.json`, Lottie 512², 180 f @ 60 fps) played by
    lottie-web 5.12.2's light CANVAS player (`LottieRocket` in CrashStage.tsx; its own ~50 KB gz chunk, loaded on the crash
    page only; ~2 ms a frame); it plays while flying, rests on frame 0 on the pad, stays still with reduced motion /
    data-lite; the old SVG rocket stands in until it loads; the canvas is turned −42° (the sticker already points up-right).
  - «Сундуки Сэмми» left the app (menu, route, page deleted; `EARLY` is empty; the server's early-access gate keeps them
    closed for players). Achievements are DELETED (page, route, menu/profile entries, AchPill, `/api/achievements*`,
    the tick job and its bot messages, server/shared files; `user_achievements` / `users.ach_title` stay as history, the
    danger zone still wipes them). Bot texts are short (`server/notifications.ts`: free case, comeback, RevShare, friend
    win, luck). Admin: the Stars totals tiles (overview) and the Stars payments list (Платежи) are gone — the rate setting
    and crypto stay. «Что нового» = `glass-rocket-2026-11` (new look, rocket, leaders, upgrader).
- **CURRENT LOOK «BC Glass» (2026-11-28, the owner's references — Gifts Battle, GiftStarsin, the «211 онлайн» upgrader, BrainWorld's
  case backgrounds: «стиль iOS 26… каждую иконку анимируй… фон кейсов градиент»; the language taken, never their art/brand):**
  `src/styles/glass.css` (loaded after ui.css, every rule under `:root:not(#ui):not(#gl)`). iOS 26 layers: a scene gradient
  behind everything per section (`html[data-route]` set in App.tsx → `--scene-a|b`), solid content cards, Liquid Glass ONLY on
  navigation (header, bottom bar, sheets) — real `backdrop-filter` except under `data-lite` (auto on weak phones), where a
  gradient «glass» stands in. Bottom bar = `.gnav` (BottomNav.tsx): a floating glass capsule Кейсы · Игры · Апгрейд · Бонусы
  with a glass drop that springs to the current tab (`--i`) + a round glass «Меню»; scrolling down slims it and folds the
  labels (`is-min`); the landed tab's icon plays its own one-shot scene (`data-g`: hop / dice flip / spin / wiggle). Logo:
  the BC mark lands with a spring, a light sweep every 9 s by a class (`Logo.tsx`, never an endless CSS loop). Buttons and
  chips are capsules with springs (`--spring`). Case scenes: `src/lib/caseScene.ts` picks royal/ghost/moon/ocean/winter/meme/
  free/fire/candy/sky/violet/jungle from the case's (and its theme's) name → `data-scene` on case cards, the case page hero
  and the opening overlay (gradient + glow); the opening keeps no intro (the owner's 2026-11-08 word). «Игры» = colourful
  posters (`.gposter`, a gradient per game, the big 3D icon floats in once) + a «Лидеры недели» banner. «Лидеры недели»
  (`#/leaders`, `src/pages/Leaders.tsx`, `server/leaders.ts`, `GET /api/leaders`): turnover of real stakes this MSK week
  (no demo, no staff), top 50 cached 60 s per isolate, podium 1-2-3 with a crown, a clock to Monday, «Ваше место»; a
  rating only, no prizes; `publicName` rules (hidden players masked, no photo/ID). Profile: iOS grouped rows (`IosGroup`/
  `IosRow`: Награды, Ещё, Панели) instead of tiles. Upgrader «211»: the chance big in the ring's middle (the target faint
  behind it, «Добавь своих брейнротов…» while empty), tall stake/target cards with a violet / amber glow and «+ Выбрать»,
  `.up-chance` hidden. Checked: 0 overflow on 3 phones × 24 routes, 0 infinite animations, upgrader spin p50 16.7 ms at 4×
  throttle, 262 tests.
- **Batch 2026-11-28 (the owner: «убери везде звуки, виброотклики — бесит… кнопка Апгрейдить и Продать… открытие кейса
  как раньше, красиво… удали админ-машину… снизу Меню вместо Профиля… честную игру понятнее… лента не двигается»):**
  vibration is OFF everywhere (`haptic()` in telegram.ts is a no-op). Every sound is a light CC0 sample from Kenney's
  «Interface Sounds» (kenney.nl, licence `public/sfx/LICENSE-kenney.txt`; `SAMPLES` in sound.ts): a quiet click per press
  (then «звуков нет почти» — `installPressFeedback`), coin, cashout, error, the upgrader's peg ticks, the reel ticks, win,
  big win, lose, whoosh, land, open, reveal, tick, boom; the synth stays only as the fallback; the upgrader/bottle
  «гррр» loop is silent. `scripts/music/ui_sounds.py` is no longer the source. Upgrader win: the target clears by itself, the win card has
  «Апгрейдить» (the won item becomes the stake, `upgradeWon`) and «Продать · price» (`sellWon`); «Забрать» is gone. The
  quick-pick and «готовые цели» rows scroll again (`justify-self: stretch` — the stage's `justify-items: center` sized
  them to all their tiles). Bottom bar: Кейсы · Игры · Апгрейд · Бонусы · **Меню** (a button → `openMenu`). The
  «Админ-машина» is DELETED (server/shared files, tick job, catalog field, home tile, MachineFx, admin card, test); its
  `admin_machine` setting row stays unread. Case opening: always the overlay again (`inlineSpin = false` in CasePage);
  «Case opening v4» at the end of ui.css — a full-width band, 124×156 cards with a rarity bar at the bottom, a slim
  sky-blue marker, on landing the rest fade to 0.28 and the drop rises with one spring + one light sweep (`STEP` 132,
  reveal 900 ms / 650 ms fast). «Честная игра» v2 (`FairSheet` in SettingsSheet.tsx): three plain steps, «Мои последние
  игры» from `GET /api/fair` → `games` (last 15 drops with `meta.fair`; bottle keeps r at `meta.r`), one tap
  «Проверить» recomputes r in the browser from the revealed pair (✓ / ✗, upgrade shows r vs the chance), «Раскрыть ключ
  и проверить» rotates the pair and checks all; seeds + manual calculator under «Для продвинутых».
- **Upgrader v3 (2026-11-27 night, the owner's RubUP screen recordings: «цель и брейн снизу — мешает… такой апгрейдер, только в
  нашем цвете… не копируй фулл»):** `Upgrader.tsx` + the «Upgrader v3» block of ui.css. A compact ring (`--size`
  min(62vw, 252px)) with the TARGET's picture inside (`art` / `onCore` props of `UpgradeRing`: a tap opens the picker; «+
  выбери …» while empty); a thick band whose chance zone is CENTRED AT THE BOTTOM around the pointer — arc, trail and
  needle turn together by `rotate: var(--dial-turn)` = 180° − chance/2, so the server's roll frame (zone 0…chance from
  12 o'clock) is untouched; the pointer is an arrowhead on the band; «Шанс улучшения N %» under the ring (`.up-chance`,
  `Rolling` count-up); one row «Ваша ставка → Хочу получить» (`.up-pair`, compact cards with `.slot__kicker`); quick picks
  ×2/×4/×5/×10 + 75/50/30/10 % in one scrolling row; «готовые цели» — the closest catalog brainrot at ×1.2…×15 of the stake
  (`SUGGEST_X`, `.up-suggest`, only targets the rules allow); the big «Улучшить» («Улучшаем…» with a small spinner); a loss
  greys the ring and says «Не повезло»; a win shows the `.up-win` card (×N, «Вы выиграли», the brainrot, price, «Забрать»).
  Measured: 60 fps during a spin at 4× CPU throttle. Home cases are two in a row again (the owner: «как в прошлом»).
  Live motion (end of ui.css): one-shot only — page blocks rise 6 px with a 30 ms stagger, the menu's tiles cascade in,
  the landed tab's icon pops, presses scale 0.97, a picked chip pops, the target lands in its card; PC hover lift gated
  by `(hover: hover)`; reduced motion → fades, `data-lite` → none. `getAnimations()` with infinite iterations stays 0.
- **Same evening (2026-11-27, the owner after testing on his phone: «3d иконки были лучше… стиль фулл в голубом… апгрейдер
  фон чёрный убери… проигрыш — экран трескает… x2 был 50% честно», plus his notebook sketches of home, menu, upgrader,
  dice, crash, bonuses):** palette is sky-blue now (`--accent` oklch(0.77 0.14 230), dark navy ink on it, navy floor
  hue 250–255, `theme-color` #0f1a2b); the Fluent 3D icons are back (`public/icons3d`, `Glyph`; `flat` = Phosphor);
  menu per the sketch: profile card → «Игровые режимы» 3-column grid of every game with a 3D icon and one line
  (`.gmodes`/`.gmode`) → a big «Бонусы!» row → tiles Задания/Конкурсы/Батл пасс/Рефералы/Почта/Достижения → chips
  Инвентарь/Честная игра/FAQ/Настройки/Поддержка → staff panels. Phones' header shows only the BC mark (wordmark from
  420 px). Home on phones: the day's top drop first, then free case/quests/bonuses, cases 3 in a row. Upgrader: title
  «Апгрейдер», a bigger ring with the stake and the target INSIDE it under the chance (`.up-pair` absolute over the
  ring, `--ring`), quick picks x2/x4/x5/x10 + 75/50/30/10 %, no shake / burnt glass / burst on a result, no black stages;
  «История действий» under it and «История игр» + «Честная игра» under crash (`GameHistory.tsx`, from /api/history).
  Dice: the inventory grid right under the board (tap = stake). Bonuses: the code card first, bonus cases as rows with
  the button left and the picture right. The events row on phones is a slim strip above the bottom bar (`--hud-h` 46px).
  Upgrader is FAIR again (the owner chose it): `UPGRADE_RTP` = 1 (x2 = 50 %), out of REVSHARE_GAMES, pass XP 0, quest
  tickets 0 and its quests gone, stakes don't play wagering down (Worker migration `upgrade_fair2`).
- **CURRENT LOOK «Crash Soft» (2026-11-27 full rework, the owner: «фулл реворк… контраст мягкий, удобный… звуки обычные,
  приятные, не тяжёлые… понятная навигация… макс фпс… старые стили полностью удаляешь»; his reference was a competitor's
  bot — the language taken, not its brand/art/colours).** Every older look is DELETED: the skins/seasons/palettes files
  (nova, v3, sky, skin-steel, brand-neon, rocket, crash-theme, palette-*, season-*, halloween*, autumn, winter, motion*,
  perf, fit), the 3D icons (public/icons3d), Spiders/Autumn*/WinterSnow/HalloweenArt, TopNav, LiveRail, SupportButton,
  lib/motion.ts and the «Тема оформления»/Листопад/Зимняя тема settings. `<html lang="ru">` has no data-palette/skin/ui/v3.
  The bullets below about those looks are history. Now:
  - Tokens (`src/styles/tokens.css`): a calm graphite with a faint cool tint (`--bg` oklch(0.19 0.012 265), surfaces
    0.228/0.262/0.3), off-white text, ONE coral accent from the logo's B (`--accent` oklch(0.74 0.14 32)) with dark ink
    on it (`--accent-ink`), gold for coins only, green for free/wins, blue for info. Font: Onest Variable only (800 for
    titles/numbers). `theme-color` #14161c.
  - `src/styles/ui-blocks.css`: layout of blocks whose only rules lived in the deleted files (profile, quests, battles,
    dice cubes, top drop, upgrader stages, start path, invite, PIN, twinks), recoloured. `src/styles/ui.css` (loaded
    last): the one design layer, every rule under `:root:not(#ui)` (postcss-nested; an id's weight, so it beats the
    older structural files without !important) — buttons are soft plates with a lip (`inset 0 -4px 0`), flat cards
    (`--card-r` 20px) with a hairline, no shadows/blur/filters, sentence case everywhere (small eyebrows stay caps).
    A new component: style it there with tokens.
  - Navigation: header = menu button · BC mark + «BrainrotCrash» · balance chip with a coral «+» (PC: + avatar,
    fullscreen). Bottom bar (phones): Кейсы · Игры · Апгрейд (coral chip) · Бонусы · Профиль — a plain bar, colour
    only. The menu (`SideMenu.tsx`, drawer on phones, the 300px sidebar on PC) in three sections: Игры (a row per game +
    one line), Награды (tiles: Бонусы, Задания, Батл пасс, Розыгрыши, Рефералы, Почта with a counter), Аккаунт
    (Профиль, Достижения, Настройки, Поддержка, Вопросы и правила, Медиа/Админ). New route `#/games` (`Games.tsx`): every
    game as a tile. `useGames()` filters early-access games. Icons: Phosphor duotone only (`Glyph`).
  - Upgrader ring: a flat rim, the chance as a green band from 12 o'clock clockwise (the server's roll frame), the rest
    grey (red on a loss), an off-white wedge pointer, «Победа» / «Мимо» in the middle. The pointer rests in the middle
    of the zone (chance × 180°).
  - Sounds: `scripts/music/ui_sounds.py` click/cta/soft/tab are short light pops now (no low thump); coin/cashout/error
    and the games' own sounds unchanged.
  - Max FPS: the decoration-loop stop list sits at the end of ui.css (`document.getAnimations()` with Infinity
    iterations = 0 on home, games, upgrader, bonuses, profile, case page).
- DRAFT skin «Сталь» (2026-11-03, the owner: «как caser.gg, текущий сохрани — обязательно верну»): `index.html` has
  `<html data-palette="crash" data-skin="steel">`, `src/styles/skin-steel.css` restyles over Crash (gunmetal tiles, green
  bevelled CTA, ember-orange highlights, hard edges, plain capitals) and the season script steps aside while a skin is
  set. Our own logo, art, names and every feature stay — a look in that language, not a copy of caser.gg's brand or
  art. Bringing the saved Crash look (with the autumn season) back = delete `data-skin="steel"`; the Crash state before
  the draft is commit 9bbdec3. Live on production since 2026-11-03 (the owner: «как доделаешь — автодеплой»). In it: a Blender
  dusk backdrop on a fixed layer (`public/skin/steel-bg.webp`, `scripts/blender/steel_backdrop*.py`); the upgrader gauge
  fills from the bottom (`.uring--steel`: arc, trail and needle turned together by `rotate`, so the win zone and the
  server roll are unchanged; 0/50/100 marks, the chance in words `chanceWord`, a red disc on a loss) and x2/x5/x10 picks;
  the case lifts off its shadow and one reel runs under a magnifying lens (`lens` in `useReelSpin`: a 1.2× copy of the
  track moved by the same frame). The broken-glass cracks on an upgrade loss are gone in every skin (the owner). What caser.gg has, screen by screen, and what we take or refuse: `docs/caser-review.md`.
- Current skin: **Crash** — BrainrotCrash's own look (`<html data-palette="crash">` in `index.html`, `theme-color`
  #070b15, tokens in `src/styles/palette-crash.css`): graphite-blue night, the gold of the logo's crash arrow as the
  accent (buttons, switches, selected states, active nav), the B's red and the C's blue for red/blue. Gold is bright,
  so text on an accent fill uses `--accent-ink` (dark here, `--on-accent` white in the other palettes) — use it for any
  new accent-filled control. No Halloween decor with it (`halloweenSkin()` is false).
- Halloween season (iteration 37): `index.html` sets `<html data-season="halloween">` until 3 November 2026 00:00 MSK
  (2 November 21:00 UTC; the owner wrote «3 октября» — read as November, Halloween is 31 October) and the site goes back
  to the Crash look by itself. Replaced by the autumn season on 29 October (iteration 40); its CSS stays for later years. `src/styles/season-halloween.css`: a pumpkin-orange accent (the owner's reference
  #e98a2c) on a plum-tinted night, a witch hat on the logo; `Spiders` run too (`halloweenSeason()`). No background
  pictures (the owner: «везде без фона»). A later season = another date in index.html and its own token block.
- Autumn season (iteration 40, the owner: «весь проект в осеннем стиле, падали листья, интеракт с мявлом»): `index.html`
  sets `<html data-season="autumn">` from 29 October (it replaced the Halloween season) until 1 December 2026 00:00 MSK
  (30 November 21:00 UTC), `theme-color` #130804. `src/styles/season-autumn.css`: a walnut night, a maple-amber accent,
  leaf tokens `--leaf-*`, the gauge tokens `--gauge-disc|track`, a maple leaf on the logo (`--maple-mask`). Falling
  leaves over every page (`AutumnLeaves.tsx`, `src/styles/autumn.css`: 9 on a phone / 14 on a PC, transform/opacity,
  long cycles, never a tap; Настройки → «Листопад», device-local `brainrotcrash:leaves`) and «Осень с Meowl» on the home
  page under LIVE (`AutumnMeowl.tsx`: tap → he hops, meows, tosses leaves and types a new line; chatter only — no prizes,
  no odds). `autumnSeason()` in `src/lib/season.ts`. Spiders and the witch hat are off (they belong to the Halloween season).
- Smoothness (iteration 40, the owner: «полностью оптимизируй, чтоб не лагало»), measured with Chrome at 4× CPU
  throttling: the Halloween spiders (SVG `<g>` animations repaint on the main thread every frame) were 5–10× the idle
  work of every page; the upgrader's chevrons animated `filter`; the case walkers' 0.42 s step woke the style engine on
  every repeat; the home page re-rendered its whole case grid every second for its countdowns. Rules from it: animate
  only transform/opacity, never `filter`/`box-shadow`/SVG attributes in an infinite loop; keep infinite cycles long (put
  several beats in one keyframe cycle); tick countdowns in `Countdown` / flip at a moment with `useReached`
  (`src/lib/useNow.ts`), never a page-wide `useNow(1000)`; no `backdrop-filter` on touch screens (`src/styles/perf.css`,
  loaded last); `admin.css` loads with the admin chunk only.
- Other palettes stay in the repo: `data-palette="halloween"` (the friend's spooky skin: `palette-halloween.css` +
  `halloween-theme.css`, cobwebs, spiders, witch hat, dripping titles, `theme-color` #120b1b), no attribute = the
  soft red/blue/white «tricolor» of `tokens.css` (#070e1b), `"classic"` = `palette-classic.css` (#0b1020).
- New colours belong in tokens (every palette), not hard-coded in component CSS.
- Layout (iterations 25–27 in `docs/SPEC.md`, made so the app no longer looks like a BrainZone copy): phones get the
  bottom bar `BottomNav` (Главная · Дайсы · a raised gold «Апгрейд» disc — the owner's main game · Профиль · Ещё = the
  menu drawer — the owner's pick; `--nav-h`,
  pages pad for it, sticky `.action-bar`s ride above it); the header is logo · balance chip with «+» · your avatar →
  profile (no burger on phones, no gear; «Настройки» is a button on the profile page — the owner took it out of the menu). PC keeps the sidebar (burger only on a narrow PC
  window; the sidebar is one 264px column — a long menu line used to push the profile card past it). Home: event hero / x2 luck → free case card (`.free-hero`) → slim auto-promo strip → the running giveaway
  closest to its results (`.gw-strip`) → LIVE → theme chips +
  search → case grid (no games row: the owner removed it, the bar and the menu lead to every game); case cards show
  the art on a stage, the item count as a corner badge and the price as a gold button.

## Skills to use — ALWAYS (owner's standing rule)
Load the matching skill (Skill tool) before doing the work, every time:
- design and interface → `frontend-design` + `ux-designer`; interface check → `design-review`
- API and server → `api-design-principles`; TanStack Query → `tanstack-query`
- security → `owasp-security`
- site tests → `webapp-testing` / `playwright-testing`
- code review → `code-review`; deep audit → `full-review`
- big new feature → `technical-specification` first
- before saying «готово» → `verification-before-completion`
- 3D graphics → Blender (MCP server `blender`, see below)

Installed 2026-11-15 (the owner: «всех установи… автоматически применялся каждом чате»), also in `.claude/skills/`
and loaded in every session of this repo: ui-ux-pro-max set (ui-ux-pro-max, design, design-system, ui-styling, brand,
banner-design, slides ← nextlevelbuilder/ui-ux-pro-max-skill); Cloudflare (cloudflare, wrangler, cf-cli, agents-sdk,
durable-objects, workers-best-practices, workers-profiling, workers-development, web-perf, … ← cloudflare/skills) +
`security-audit` (cloudflare/security-audit-skill); hyperframes set (heygen-com/hyperframes); Anthropic's (docx, xlsx,
pptx, pdf, skill-creator, canvas-design, theme-factory, mcp-builder, claude-api, … ← anthropics/skills; its
frontend-design/webapp-testing were skipped — ours stay); `playwright-cli` (microsoft/playwright-cli); `impeccable`
(pbakaus/impeccable). Cybersecurity: 818 skills (mukul975/Anthropic-Cybersecurity-Skills) live in
`.claude/skill-library/cybersecurity/` (NOT auto-listed — they'd fill every context) behind one `cybersecurity` skill that
points to `INDEX.md`. All Apache-2.0/MIT, licenses kept in each folder. Use them by the same rule: Cloudflare/Workers work →
`workers-best-practices` + `wrangler`; design → also `ui-ux-pro-max` / `impeccable`; security → `security-audit`.

Skills live in `.claude/skills/` (frontend-design, ux-designer ← github.com/Kevinchamplin/claude-skills;
design-review, tanstack-query, api-design-principles, code-review, technical-specification, playwright-testing
(= its `playwright` plugin) ← github.com/secondsky/claude-skills; owasp-security, full-review, webapp-testing,
verification-before-completion ← github.com/jojojobring/claude-skills).

Blender: `scripts/blender/setup.sh` installs Blender 5.2.2 LTS (blender.org, sha256-checked) and the MCP for Blender
add-on (ahujasid/blender-mcp, pinned to mcp-for-blender 2.2.2) and runs Blender on a virtual screen (Xvfb :99; the
add-on refuses `blender -b`) with its bridge on localhost:9876. The SessionStart hook (`.claude/settings.json`) runs
it in the background in every cloud session; `.mcp.json` starts the server (`uvx mcp-for-blender==2.2.2`,
telemetry off). Tools: `execute_blender_code` (any bpy, incl. renders), `get_scene_info`, `look` and the asset ones.
Log: `/tmp/blender-mcp.log`. Plain `blender -b -P script.py` still works for batch renders (`scripts/blender/*.py`).

## Project facts
- Brand: **BrainrotCrash** (renamed from a friend's BrainZone project, of which this repo, SAFEBET-NEW, is a separate
  copy on its own accounts) — bot @braincrashbot, site https://safebet.teonytofficial.workers.dev (`siteUrl()` in
  `server/env.ts`, the `URL` var in `wrangler.jsonc`), its own Cloudflare (worker `safebet`, KV `9fa1ea5b…`) and
  Supabase (project ref `tvzqujsalwqzybjzbjmc`, eu-west-1, the owner's NEW account/org `vzespuafqxbocltmgagy` since 2026-11-28; the old project `nvbdjvdvgqfwyqfpmoql` was copied over table by table through the Management API — `/home/user/supabase-dump/make-dump.py`, restore = split the big INSERTs under ~1.5 MB (413), then setval every nextval column to its max — and is kept as a fallback, nothing writes to it). The Worker secret DATABASE_URL points at the new pooler aws-0-eu-west-1:6543 (password set by PATCH /v1/projects/<ref>/database/password). The cloud environment's network secret for api.supabase.com OVERRIDES any Authorization header you send — a token pasted in chat seems to «see the wrong account» until that secret is replaced. No «BrainZone» anywhere in texts, art, localStorage keys
  (`brainrotcrash:`) or signatures — only the history in `docs/SPEC.md` and already-applied migrations keep it.
  News channel @BrainrotCrash and support bot @bcrashsupport_bot (`NEWS_URL` / `SUPPORT_URL` in `shared/links.ts`: the
  /start buttons; iteration 37: a round chat button `SupportButton` in the corner on pages without a sticky action bar,
  and «Поддержка» in the menu).
- Owners (permanent admins): Telegram IDs 7263901569 and 8621306718 (8044175101 @qpsyhq removed by the owner on 2026-11-03) (`OWNER_IDS` in `server/env.ts`).
  `server/api.test.ts` mocks its own two owners, so the list can change freely.
- Money has two decimals (NUMERIC(16,2)); round with `shared/money.ts`.
- Case drop weights are generated by `scripts/reprice.py` (EV = 88 % of the price); case art by
  `scripts/gen_case_art.py`; brainrot images are normalised by `scripts/normalize_brainrots.py`.
- Case chances are NOT stored: `shared/cases.ts#solveChances` derives them from current prices on every
  open (EV 88 % of the price, 2 % chance of a drop worth more than the case; x2 luck doubles that share and
  keeps the 88 % average). Players get flattened reel weights only, never the real chances.
- Admins can set a drop chance by hand per case item (`case_items.fixed_chance`, 0…1; 0 = «Невозможно», NULL = from
  prices; `solveCaseChances`): fixed items keep exactly their chance, auto items share the rest. Such a case is the
  admin's call — the healer skips it and it opens even above 100 % RTP. Zero-chance items never roll and players
  don't see them.
- Home page «темы»: `case_sections` + `cases.section_id` (admin Кейсы → «Темы на главной»).
- Every admin write (non-GET admin route) broadcasts `catalog` to every open app, so prices, names, chances and
  themes change live everywhere.
- «Saved in the project»: `node scripts/snapshot-supabase.mjs` (SUPABASE_TOKEN + SUPABASE_REF) turns production's
  catalog/cases/chances/themes/deposit list/settings into a new `*_admin_snapshot.sql` migration (marked applied on
  production; uploaded images go to `public/uploads`). Run it before every push.
- Case compositions heal themselves (`server/caseHealth.ts`): after a price edit or an admin save (and every minute in
  `tick`) a case that no longer fits its price gets the missing items from the catalog via `composeCase`. The healer
  only ADDS — what is in a case was picked by an admin and stays (the owner saw his picks vanish: «брейны не
  добавляются»); only «Пересобрать состав» (`force`) starts from scratch. A case whose items all cost more than the
  case refuses to open (`case_rebalancing`) until healed. The case editor never blocks saving an automatic case that
  doesn't fit yet (the server completes it); it says in words what is missing (picture, name, price, 2 items).
- Bot webhook (`/api/telegram/webhook`, secret header) handles Stars payments, /start /terms /paysupport, the
  admin buttons of brainrot deposits (`server/itemDeposits.ts`, callback data `d:<id>:<action>`), the admins'
  reply keyboard «📥 Очередь пополнений» and block/unblock (`my_chat_member` → `users.bot_blocked_at`).
  Its allowed_updates must include `message`, `pre_checkout_query`, `callback_query` and `my_chat_member`.
- Hosting: **Cloudflare Workers** (free plan) — `worker/index.ts` serves `/api/*`, the webhook and `dist/` assets;
  its cron runs `runTick` every minute. Database: **Supabase** Postgres (session pooler) behind **Hyperdrive**
  (`HYPERDRIVE` binding; a fresh pg pool per request via `runWithPool`). Uploads: KV namespace `UPLOADS`.
  Deploy: Cloudflare Workers Builds is connected to the GitHub repo (dashboard → safebet → Settings → Build): a push
  to its production branch builds (`npm run build`) and deploys (`npx wrangler deploy`) by itself — no token needed
  here; `npm run deploy` still works with CLOUDFLARE_API_TOKEN/ACCOUNT_ID. The production branch is `ccr-dd80fddd-jvf4d9`;
  the owner said «всегда автодеплой» (2026-10-29): push finished, tested work there yourself, then check the live site. Migrations stay in
  `netlify/database/migrations` (local dev applies them too); production gets them with
  `node scripts/migrate-supabase.mjs` (SUPABASE_TOKEN + SUPABASE_REF) — run it BEFORE deploying code that needs
  them. Without a Supabase token here, new migrations (from iteration 30) are applied by the Worker itself:
  `server/autoMigrate.ts` lists them (the .sql is bundled as text — wrangler `rules`, the `sql-text` plugin in
  vite.config.ts), runs them under an advisory lock from the tick and from the routes that need them, and records them
  in the same `_migrations` table — so they must be idempotent (IF NOT EXISTS); add each new one to its `MIGRATIONS` list
  (so far: brainflip_refund, growth, tickets, case_configs, iteration35, demo, sky, squid, wager, sky_pool, pass, ref_once, wager_x2, crypto, random_ref_codes, first_deposit_media, media_levels, media_channels, media_coins, media_batch, crash_shared, mutations, mutation_art, mutation_prices, case_mutants, gears_chances, mutation_art2, media_loss, … flight). `handle()` also runs `ensureSchema()` once per
  isolate (errors only logged), so a fresh deploy has its tables before the first request needs them. Worker secrets (`wrangler secret put`): `BOT_TOKEN`, `DATABASE_URL`, `WIPE_PASSWORD`, `CRYPTO_PAY_TOKEN`, optional `YOUTUBE_API_KEY`, `TWITCH_CLIENT_ID`, `TWITCH_CLIENT_SECRET`. This copy has no
  Hyperdrive binding: `DATABASE_URL` (transaction pooler, 6543) is the only way to the database. Webhook secret =
  HMAC-SHA256(bot token, "brainrotcrash-webhook") unless `WEBHOOK_SECRET` is set. Free CPU budget is ~10 ms per request: keep handlers light.
  The old Netlify site (netlify/functions, netlify.toml) is no longer used.
- Hyperdrive query caching MUST stay disabled (`wrangler hyperdrive update <id> --caching-disabled true`): with
  it on, reads (balance, deposit status) were up to 60 s stale — the «everything happens a minute later» bug.
- Hyperdrive on the free plan stops after **100 000 queries a day** (resets 00:00 UTC; the launch evening of
  2026-10-20 did 85k in one hour and every request got «Connection terminated unexpectedly»). Since then the Worker
  secret `DATABASE_URL` (Supavisor transaction pooler, port 6543) wins over Hyperdrive (`run` in `worker/index.ts`):
  plain TCP, because Workers can't verify Supabase's own CA; SCRAM is derived once per isolate (CPU). On Workers Paid
  (Hyperdrive unlimited) delete that secret to go back to Hyperdrive (origin: pooler port 5432).
  The Worker is pinned next to the database (`placement.region = aws:eu-west-1`): every query is a round trip.
- Live updates (`server/live.ts`, `src/lib/live.ts`, `LiveHub` Durable Object in `worker/index.ts`): code that
  changes another player's state calls `touch(userId, topic)` (economy helpers, deposits, referrals and
  `notify` already do); after the response the Worker pings that player's open app over a WebSocket and it
  refetches. Bot messages that the answer doesn't need go through `afterResponse(...)`.
- The minute tick (`server/tick.ts`, formerly `netlify/functions/tick.mts`) runs every minute: heals cases, expires 5-minute trade windows, auto-opens
  battles nobody joined within 5 minutes (`server/battles.ts`) and sends bot notifications
  (`server/notifications.ts`: x2 luck broadcast, free-case-ready reminders, 3-day comeback; quiet hours
  23–09 MSK). Promo photos in `public/promo/` are rendered by `scripts/gen_promo.mjs`.
- Withdrawals (`server/withdrawals.ts`, rules in `shared/withdraw.ts`): one open request per player with several
  brainrots; it passes with ≥ `minValue` B OR ≥ `minItems` brainrots (settings `withdraw_rules`, default 100 B / 2);
  brainrots cheaper than `minItemPrice` (junk, default 45) or with `brainrots.withdrawable = false` never go out.
  The items stay in the inventory locked by `inventory.withdrawal_id` («НА ВЫВОДЕ»): `takeItem`, sell, admin take skip
  them and the `inventory_withdraw_guard` trigger refuses to delete a locked row until its request is `done`.
  Statuses pending → scheduled (admin: date + bot nick) → trading (5 min) → done/rejected; trading timeout → expired
  (admin reschedules or closes). The player cancels before the first trade window (dupe guard) — and, since
  2026-11-04, an «Время вышло» (expired) request too: no trade happened, the brainrots go back (players got stuck). Bot buttons
  `w:<id>:<t|m|c|p|b|n|d|r|u>`, admins' «📤 Очередь выводов»; the tick sends the 5-minute heads-up, opens and expires
  windows (`advanceWithdrawals`).
- «Отыгрыш» (iteration 36, wagering; the owner: «отыграть до 1.25», researched against casino/case-site wager rules):
  `users.wager_left` (left to play) + `wager_total` (the current round, for the bar). Deposits (Stars incl. the promo
  bonus, brainrot deposits) add × `withdrawRules.wagerDeposit`, everything free × `wagerBonus` (both 1.25 by default,
  0…10, admin «Выводы» → «Правила вывода»; the SQL `wager_rate` has the same default): bonus/gift/ticket case drops
  (a `drops` row with stake 0, by the trigger), cashback, consolation spin, promo codes, the referral balance transfer,
  rank gifts, giveaway and squid prizes, sky coins/eggs, tacos, admin gifts (`addWager` / `addItemWager` in
  `server/economy.ts`, SQL `wager_add`). Every real stake in any game plays it down — the AFTER INSERT trigger
  `drops_wager` (migration `20261114100000_wager.sql`) sees every game; demo touches nothing. Winnings of own stakes
  add NOTHING (each stake returns 0.88 on average: adding 1.25 × that would grow faster than it is played — never make
  wins wagered). `createWithdrawal` refuses `wager` (after the selection's own problems) until it is 0; exchange and
  sell still work. Shown in the withdraw sheet (`WagerMeter`), the profile (`WagerChip`), the deposit sheets
  (`DepositWagerNote`), the agreement (TERMS_VERSION 2) and the admin player card. Owners only: «Без отыгрыша» in
  Выдача (`noWager`) and «Снять отыгрыш» (`POST /api/admin/users/:id/wager/clear`, logged `wager_clear`) — an admin
  could otherwise hand out coins that leave at once. Old players started at 0; the danger zone zeroes it. A new
  free credit must call `addWager(…, 'bonus')`; a new game only needs to record its drop.
- Stakes are brainrots only in every game (the owner's rule): coins in a stake → `items_only`.
- Upgrader look (iteration 37, the owner's reference, Crash skin): compact (`--size: min(66vw, 252px)`, «он гигант»), a
  thin outer ring of ticks, a dark disc (`--gauge-disc`), the chance as an arc in the track (`--gauge-track`; gold → accent → red), a small arrow
  riding the track and pointing in, our BC mark in the middle with the chance under it; no stage light behind it.
- Case cards (iteration 37): up to three brainrots of the case stroll along the bottom of the art (`CaseWalkers`,
  transform only, paused off screen by `useOnscreen`, none with reduced motion, none for a mystery case).
- 2026-11-04 batch (the owner): upgrader reach for small stakes — a stake under 50 B (`SMALL_STAKE`) aims at most
  ×15 (< 5 B) / ×25 (< 15) / ×40 (< 30) / ×60 (< 50) of its value (`maxUpgradeMultiplier`, `tooFar` in
  `shared/upgrader.ts`, server `too_far`; the target list hides what is too far); the chance counts up/down
  (`Rolling`), the gauge lifts while it spins, a quartic needle ease, a pentatonic «music box» tick (`sfx.dialTick`); no
  background music at all. Brainrot deposits: «бафы» (mutations/traits, the owner's game table) — the player ticks
  them per brainrot, the price moves by their summed percent (`moddedPrice`, `DEFAULT_DEPOSIT_MODS`, groups
  Снижают/Топ/Высокие/Средние/Базовые in `shared/deposit.ts`, setting `deposit_mods`, admin Пополнения → «Бафы»,
  `POST /api/admin/deposit-mods`); the bot and the queue show them with «⚠️ проверь» — a missing one = reject. The
  Roblox nick is never prefilled. First-deposit bonus (`shared/firstDeposit.ts`, `server/firstDeposit.ts`, migration
  `first_deposit_media`): +20 % of an account's first deposit (≥ 30 B, ≤ 300 B), once (`users.first_bonus_at`,
  marked for everyone who had deposited before), wagered ×bonus, never staff; banner at the top of the deposit sheet;
  «Экономика» counts it. «Медиа-панель» (`#/media`, `server/media.ts`, `GET /api/media`): for players an admin marked
  as media (`media_platform`) and admins — own balance, audience (friends by name only), 14 days of their deposits,
  admin gifts, games, best drops, a ready post. Media levels (`shared/media.ts`, migration `media_levels`: users.media_level,
  `media_claims`, `media_grants`): 1 Новичок / 2 Автор (5 friends with a deposit + 1 000 B of their net deposits) /
  3 Стример (25 + 10 000) / 4 Звезда (100 + 50 000), raised by the audience when the panel is read (never lowered by
  it) or set by an admin (Медиа-партнёры list, `POST /api/admin/media/:id/level`). Opens: L2 demo brainrots to
  oneself up to Dragon Cannelloni's price, 10 a day; L3 demo coins up to 100 000 held; L4 «⭐ медиа» first in the
  withdrawal queue; (the referral percent 5/6/8/10 by level ended with RevShare on 2026-11-06: 15 % for all); one-time
  rewards 50 tickets / 10 B + 150 / 80 B + 300 / 400 B + 600 (coins wagered) — each ≤ 1 % of the deposits the level
  needs. Media channels (`shared/mediaChannels.ts`, `server/mediaChannels.ts`, migration `media_channels`, tab «Каналы»):
  a media links YouTube/Twitch/TikTok by a code (`BC-XXXX`) in the channel description; YouTube Data API v3
  (`YOUTUBE_API_KEY`: channels.list + the free RSS feed + videos.list ≈ 2 units a check) and Twitch Helix
  (`TWITCH_CLIENT_ID` + `TWITCH_CLIENT_SECRET`, app token) verify it and the tick (`mediaChannelsTick`, 5 channels a run,
  each every 5 min) reads subscribers/views/videos/live; TikTok or a missing key → an admin confirms (Медиа → «Каналы
  медиа»). 1 000 / 10 000 / 100 000 subscribers reach level 2 / 3 / 4 (`levelBySubs`). Streaming media ride with the
  catalog (`liveMedia`, `LiveMediaStrip` on home; the tick bumps the catalog when live flips). New YouTube uploads that
  name @braincrashbot or the media's ref code, and videos handed in by link (5 a day), become requests; an admin pays
  tickets/coins (coins wagered, ≤ 2 000 tickets / 1 000 B a video) — never paid by itself. Tests fake the APIs with
  `useMediaFetch`. Media coins (MC, `shared/mediaCoins.ts`, `server/mediaCoins.ts`, migration `media_coins`, users.media_coins,
  `media_coin_log`): every partner reward is MC — a handed-in video/stream an admin approves («Итоги»: views from the
  APIs, friends who joined within 3 days after it, their deposits, `suggestMc`; the admin types the amount), level
  rewards (0/10/50/200 MC; levels are TASKS now — friends with a deposit, their net deposits, approved
  videos/streams; a channel's size no longer levels up), the piggy bank +5 MC per friend at their first deposit ≥ 10 B
  (`piggyFriend` from `markActiveReferral`, once per friend; a sign-up alone pays nothing). MC → coins 1:1 on
  Saturdays MSK only, once, from 20 MC, wagered; the «Медиа-мерчант» (NPC `public/media/merchant.webp` — the owner's
  picture, background cut — opens a shop like the game's merchant menu: real brainrots for MC, limited or ∞ stock,
  bought ones wagered) is stocked by the owner only (admin Медиа → «Медиа-мерчант»); owners give/take/reset MC per
  partner; the staff chat link (setting `media_chat`, owner-editable) shows in every panel. Uploads found by the tick
  are stats only — rewards come only from links the media hands in. A second partner kind: `media_platform =
  'telegram'` (a Telegram channel owner) — referrals only (own level ladder Канал/Паблик/Сеть/Медиахолдинг, no
  video submissions or demo tools). All media withdrawals go first in the queue. Evening batch (migration `media_batch`):
  a media partner's code gives +20 % (`MEDIA_PROMO_PERCENT`) on Stars AND brainrot deposits and binds the player
  (`item_deposits.partner_id`; other partners' codes stay Stars-only +15 %); the brainrot form checks codes live
  (`/api/deposit-promo?via=brainrots`). Crypto tab hidden (server kept). Wallet mode (`users.wallet_mode` real|demo,
  `POST /api/wallet`, `WalletSwitch` in the header when demo coins exist): `spendCoins` pays ONLY from the chosen
  wallet (`no_demo` / `no_money`), no auto-mixing; a demo coin grant to a player with no own coins switches them to demo;
  the chip and the menu show the chosen wallet; the inventory filters Все/Свои/Демо. Media panel: the piggy bank line,
  «Промокод» tab = a request (code, uses, coins or a brainrot ≤ 500 B) → owners get it in the bot with ✅/❌
  (`mp:<id>:a|r`, `server/mediaPromo.ts`) and in admin «Заявки на промокоды»; approval creates the promo code; best
  drops / games / balance tiles removed. Merchant: owner can hide it (setting `merchant_hidden`, stock kept) and
  save/load named configs (`media_merchant_configs`). Menu: per-item colours, red admin/media panels, a rainbow
  «Бонусы» sheen (transform-only). Case walkers removed from the cards. Streamer mode NOT extended to blur the
  upgrader/dice/crash (same line as before: no hiding gambling from stream moderation). 2026-11-05: the upgrader's
  needle and trail turn on the compositor (WAAPI `element.animate` in `UpgradeRing`, easeOutQuart; the trail is a fixed
  comet turned with the needle — no per-frame CSS variables), the rAF loop only times tick sounds; a chance slider
  (1–75 %, picks the target with the closest REAL chance). Crash is ONE shared round (`server/crashRound.ts`, setting
  `crash_global`, migration `crash_shared`, `crash_rounds.round_no`): 10 s countdown (`CRASH_BET_MS`), the flight,
  4 s result (`CRASH_PAUSE_MS`); the next round's start and crash point are fixed when the round is created, so a bet
  during a flight goes to the next round; each bet row keeps its start + crash point and settles as before; cash-out
  before the start → `not_started`; `POST /api/crash/cancel` during the countdown returns the brainrot;
  `GET /api/crash/round?wait=1` long-polls (next phase change or 3 s) with everybody's bets (no demo, no staff, others'
  auto cash-out hidden). No fake bots: an empty round just flies («никто не поставил»). `CrashStage` writes the
  multiplier/countdown and the rocket's transform straight to the DOM (no React render per frame), the flame is its
  own HTML layer. Hover/press feel for buttons and menu items in perf.css. Perf audit (2026-11-05, production build at
  4× CPU throttle — the local dev server is Vite DEV, measure `dist` instead): the garland's 13 pseudo-element
  animations were ~75 % of idle CPU → two full-width glow layers fading in turn; the case reel and its lens copy now move
  by WAAPI too (the rAF loop only follows the centre card for highlight/ticks); «Батл пасс» opened with a page-wide
  `scrollIntoView` (1.5 s blocked) → the track's own `scrollLeft` after the first frame + `content-visibility` on level
  columns; crash stars drawn in 3 batched paths, every other frame between flights. «Сталь» upgrader zone (the owner's
  drawing, 2026-11-05): it starts at the very TOP and grows clockwise (`--dial-turn: 0deg`, marks 0/25/50/75 %) — the
  same frame as the server's roll; the bottom-centred fill is gone. The owner asked to make upgrades «анрил» to win
  while the gauge shows more: refused (shown chance = rolled chance). Production check that day: expected vs actual
  win rates match per chance bucket; the last 24 h kept 21 %; a big-stake player's luck moved the 7-day number.
  Referral codes are permanent: no player route to change them. Liquid
  glass bottom bar (a translucent pill + a drop sliding by transform, `sfx.liquid`; in perf.css), an autumn garland
  under the header until 1 Dec (`AutumnGarland`), dice are pumpkins (SVG in Dice.tsx), the news channel strip on home
  (`ChannelStrip`), demo brainrots hidden on public profiles and the profile's best drop, a new «Сталь» case intro
  (two knocks, an ember seam, a dive into the reel; no flash/particles).
- Mutated brainrots (2026-11-05, the owner's 15 icons: Candy, Gold, Diamond, Rainbow, Bloodrot, Lava, Galaxy, Yin Yang,
  Radioactive, Cursed, Divine, Cyber, Phantom, Crystal, Eclipse — `shared/mutations.ts`, `server/mutations.ts`, Worker
  migration `mutations`, icons `public/mutations/*.webp`): every regular brainrot has one catalog row per mutation
  (`brainrots.base_id`, `mutation`, `price_manual`; id `<base>--<mutation>`, name «Candy Dragon Cannelloni», the base's
  picture, or — for the 1 331 copies the Steal a Brainrot wiki has art for (gears' removed; migration `mutation_art2` added 36) — its own picture
  `public/brainrots/mutations/<id>.webp`, set by Worker migration `mutation_art` only where the copy still showed the base's
  picture; the owner had the icon-over-the-head mark removed, so a copy without art looks like its base and only the name
  tells; `i: 1` in the packed catalog = that art path). Price = base × the mutation's market multiplier AT THE BASE'S PRICE × the admin's
  correction (the owner's competitor screenshots: Lava ×1.45 on Dragon 973 B, ×2.85 on Strawberry Elephant 42 509 B,
  ×5.25 on Headless Horseman 232 000 B — a mutation adds more the dearer the brainrot; `curve` in shared/mutations.ts at
  `CURVE_PRICES`, log-price interpolation, flat outside; unseen points estimated; the same curve is the SQL function
  `mutation_mult` from Worker migration `mutation_prices`, which also re-priced every automatic copy; correction =
  setting `mutation_power`, default 1, admin Каталог → «Мутационные» → a tile → «Поправка» → «Пересчитать»), whole
  coins from 100 B.
  Copies follow the base's price / name / picture / status where the admin didn't set their own (`syncMutants`; an own
  price = `price_manual`, «Вернуть авто-цену»); a new brainrot gets its 15 at once (`createMutants`), a deleted one takes
  them along (players keep theirs). Not in stock by default (`withdrawable`, switched per copy). Cases take them only
  from an admin (picker chips, «Мутация» swap on an item keeps its chance mode); the healer, rank gifts and the pass
  never use them (`base_id IS NULL`, `catalog.active`); the games do (see the later batch below); upgrades may aim at them
  (`catalog.targets`; a target card with mutations opens `MutationPicker` with each copy's price and real chance). The
  catalog ships them in short form (`packBrainrots` → `mutants`, expanded once in `fetchCatalog`); the admin loads one
  mutation at a time. The snapshot script carries the three columns. One-off Worker migration `case_mutants` (the owner: «на всех кейсах пару
  брейнротов заменить на мутационный, самый близкий по цене, шансы не менять»): in every case two regular items became
  the closest-priced mutated copy of ANOTHER brainrot (±3 %, own art first), keeping `fixed_chance`; guarded by the
  setting `case_mutants_swap` (local dev applies files twice); the tests skip it like the snapshots and test it alone. Gears («Гирсы»: the slaps, Bloodmoon Hammer, Cupid
  Wings, Santa's Sleigh, Wave Rider, Witch Broom — the owner: «слепы это гирсы, они не брейнроты») have no copies:
  `brainrots.no_mutations` (Worker migration `gears_chances`, admin brainrot editor «Гир — без мутаций»; on = copies
  deleted and their case rows moved to the closest-priced real copy, off = copies made again); `createMutants` and «Создать
  недостающие» skip them. The same migration turned «Невозможно» (fixed 0) into 0.00001 = 0,001 % — the owner wants such
  prizes seen in the case; the editor's third chance button is now «Почти 0» (NEAR_ZERO in Content.tsx), 0 still reads as it. Same day, later
  batch (the owner): mutated brainrots pay out in the games like regular ones — crash, mines and FUSE use
  `activeBrainrots(c, { mutants: true })` (client: `catalog.targets`); rank gifts and the pass stay regular. Dice no longer
  pays another brainrot: a win gives the SAME staked brainrot back ×2 / ×3 (`giveItems(stake.brainrotId, multiplier)`,
  drop `payoutValue` = stake × multiplier, answer `payout.count`). The media piggy bank also earns `MC_LOSS_SHARE` (3 %) of
  friends' net loss in cases and battles (non-demo, non-staff) per MSK day, paid once by the tick
  (`payMediaLossShare`, `media_coin_log.reason = 'loss'` + unique index from Worker migration `media_loss`, setting
  `media_loss_day`). Case configs: «Новые кейсы оставить как есть» (`keepNew`, default on) — unticked hides the cases made
  after the save, as before. «Что нового» sheet once per device per `NEWS_ID` (`WhatsNew.tsx`,
  `brainrotcrash:news-seen`). The upgrader's sticky mini bar `.up-mini` is gone; the «Апгрейд» button sits right under the
  stake/target pair. The «Сталь» case lens is a plain 1.3× zoom (2026-11-06, the owner: «полноценную лупу, просто зумер без лишних»):
  a 210×264 glass with a thin rim — the bezel, screws, sights, scale, vignette and glare are gone. The admin pickers' mutation chips are `flex: none` (they were squeezed to
  nothing inside the sheet's column).
- Upgrader minimum stake: none since 2026-11-03 (the owner: «хоть от 1 монетного брейнрота»; it was 10 B since iteration
  38): `MIN_UPGRADE_STAKE` 0.01 B — any brainrot.
- Wagering ×2 since iteration 38 (the owner: «отыгрыш до х2»): Worker migration `wager_x2` set `withdraw_rules`
  wagerDeposit/wagerBonus to 2 and the SQL `wager_rate` default to 2 (`DEFAULT_WITHDRAW_RULES` too); requirements
  counted before stay, new credits count ×2.
- Upgrader stake: up to 5 brainrots (`POST /api/upgrade { itemIds, targetId }`), chance = stake / target ×
  `UPGRADE_RTP` 0.8 (`upgradeChance` in `shared/upgrader.ts`: the house keeps 20 % since iteration 38 — the owner: «почти
  всегда окуп падает», «зелёный большой»; was 0.88), at most 75 % (`MAX_UPGRADE_CHANCE`; 50 % for a few hours of
  iteration 38, then back at the owner's word; server refuses `too_easy`); quick picks by chance 75 / 50 / 30 / 10 %
  (`targetForChance`: the target whose real chance is closest — the catalog decides how close). The owner also asked for the needle to «не докрутить» (fake near-misses)
  and for luck events that do nothing — refused, see the luck notes: only real, shown odds change. The ring, the % on screen, the target list and the server roll all
  use that one function — the shown chance is the rolled chance (the owner asked to show 75 % and roll 50 %; refused:
  that would be lying to players about real-money odds). No shop anywhere in the app: the owner removed it from the upgrader
  and then from every stake picker (`StakeSheet`, `InventoryPicker`); `/api/shop/buy` is left unused.
  Its effects (stake fly-in, needle trail/sparks, win burst, lose cracks) live in `UpgradeRing.tsx` / `Upgrader.tsx`.
  Halloween skin: a Blender-rendered stone circle with a cauldron (`public/upgrader/plate.webp`) and a wand needle
  (`wand.webp`) from `scripts/blender/upgrader_plate.py`; Crash skin: a vault dial (gold knurled bezel, engraved ticks,
  a groove for the chance arc — `dial.webp`) and the logo's gold arrow as the needle (`arrow.webp`) from
  `scripts/blender/upgrader_dial.py` — retired in iteration 30: the owner wanted no picture under the ring («фон не
  было, png без фона», like skin sites' open gauges), so the Crash skin draws the gauge over the page itself
  (`src/styles/crash-theme.css`: a glassy track with engraved ticks, the green win arc in the same band, a gold pointer
  `.uring__tip` riding the ring, «?%» / the chance large in the open middle) and lights the stage instead of boxing it
  (a spotlight cone with drifting dust, a glow that wakes up while the needle turns, a shadow pool, green/red on the
  result). Above the ring the HUD `.up-hud`: sound (the app's switch), «быстро», and «x2.00 · 310 → 620» with a bar of the
  chance against the 75 % cap. `UpgradeRing` loads only the current skin's pictures (Halloween's still). The spin takes 3.5 s and 5 turns (`SPIN` in `Upgrader.tsx`; the owner: «до 4 секунд» from the tap, iteration 39 — the
  server's answer comes first; «быстро» 1.6 s); the chance band in the track is thin (73–82 % of the radius, iteration 39) with
  a cubic ease-out, so the needle keeps crawling to the very end; the result shows only when it stops.
- The `Coin` icon is an `<img>` sized inline (`Coin.tsx`): card rules like `.slot img { width: 64% }` must never
  stretch it — style brainrot pictures with `img:not(.coin)` when a card also shows a price.
- Brand art (`scripts/blender/brand.py`, Unbounded Black in `scripts/blender/fonts`): the BC mark — a glossy red B, a
  blue C with its mouth opened wider than the font's, a gold crash-chart arrow across them (`public/logo-bc*.webp`,
  `BrandMark` in `Logo.tsx`) — sits before «BRAINROT·CRASH» and on the loading screen; the coin icon is the gold BC
  coin (`public/coin*.webp`, `Coin.tsx`); `public/favicon.svg` is the flat mark. The header wordmark follows the room
  it has (container units, ≥ 12px on one line), folds into BRAINROT / CRASH below a 192px box, and only the mark stays
  below 104px.
- Coin prizes (`brainrots.kind = 'coins'`, admin Каталог → «Монеты»): a catalog row whose price is the amount; it goes
  into cases with chances like a brainrot, a win credits the balance (`deliverDrop` in `server/economy.ts`, cases and
  battles). Never in the shop, upgrades, payouts, fuse, exchange, deposits or admin give; a case holding one is the
  admin's call (the healer skips it, like hand-set chances).
- Test deposits are gone for good (no tab, no `/api/deposit`, no `demo_deposits` setting): coins come from Stars,
  brainrot deposits or an admin.
- «Для демо» gifts (iteration 35, admin Выдача switch, on by default and remembered per device; Worker-applied migration
  `20261111100000_demo.sql`): demo coins are `users.demo_balance` (the demo part of `balance`; demo and own coins never
  mix in one payment — demo pays when it covers the whole price, else own coins do, else `mixed_coins`: a «more than
  half» rule let a top-up launder the whole gift through one dear x5 opening; triggers keep it within 0…balance), demo brainrots
  `inventory.demo`, demo gift openings `case_keys.demo_count` (used first). Whatever a demo stake wins is demo too
  (`stakeDemo`, `spendCoins → {demo}`, the `demo` argument of `giveItems` / `addCoins` / `deliverDrop` / `payOut`;
  crash/mines/road rounds keep `demo`); a stake mixing demo and own brainrots is refused (`mixed_demo`). Demo never
  leaves: no withdrawal (`withdrawBlock`), no exchange (`demo_item`), battles and own promo codes take own coins only
  (`spendRealCoins` → `demo_coins`), no consolation spin, no share. `drops.demo` keeps demo games in the player's own
  history only — out of quests, cashback, ranks, referral milestones, LIVE, the top drop, the games' «top wins» and
  «Экономика» (holdings count own coins and brainrots only; demo gifts aren't «admin gifts»). «ДЕМО» (`DemoTag`, tokens
  `--demo*`) shows on brainrots, the balance, the case win card, history, the public profile and the admin card;
  «Забрать» takes demo coins first. A new game must carry the stake's demo mark the same way.
- Owner-only admin sections: «Рассылка» (`announce` in `server/admin.ts`: photo + text + button to an app section, test
  to self, sent to every non-blocked player through `broadcasts` by the tick, max 40 messages a minute because of the
  Worker's subrequest limit) and «Опасная зона» (`server/danger.ts`: reset one player or wipe all players' coins,
  tickets, items, history, keys, claimed quests, open withdrawals…; admins, titles, Stars payments, brainrot deposits,
  done withdrawals, rank gifts and referral milestones stay — a new game-state table/column must be added to `wipe`). The danger zone
  password is the Worker secret `WIPE_PASSWORD` — never in the repo; 5 wrong tries lock it for 15 minutes.
  Iteration 38: «Обнулить всех, кто подобрал яйцо» (`resetEggPlayers`, `POST /api/admin/danger/reset-eggs`): every
  non-staff player with `sky_players.eggs > 0` is reset like «Обнулить игрока» in one set-based wipe (`wipe(c, ids)`);
  the card lists them first; logged `danger_reset_eggs` with the ids.
- Spiders (`src/components/Spiders.tsx`, Halloween skin only): one dangles on a thread, two crawl along the edges; a tap
  scares them off. CSS/DOM only, off with reduced motion.
- «Бесплатный кейс готов» reminder: the owner's own banner `public/promo/free-case.jpg` (he chose it over a matte
  remake) and the same words as on it.
- Haunted Fuse (`#/fuse`, menu «FUSE», `server/fuse.ts`, rules in `shared/fuse.ts`, key table `fuse_seeds`): 3–4
  brainrots in, one random brainrot out — 82 % cheaper than the stake, 15 % x1–x1.5, 3 % x1.5–x2, never above x2,
  average 88 % (weights solved per stake from the catalog). The page shows only what can really drop («Может выпасть
  X–Y»): the owner asked for unreachable prizes as decoration — that would mislead players, so it isn't done. A stake
  nothing in the catalog is worth is refused (`stake_too_big`). The house is a voxel model from
  `scripts/blender/haunted_fuse.py` rendered in layers (`public/fuse/*.webp`: house with shut lids, door, mouth, eye
  glow, pupils, tongue + `src/lib/fuse-layout.json`); it is alive in CSS (`src/styles/fuse.css`): breathes, sways,
  blinks, looks around, licks its lips, stares at the set on the pad, growls when poked; the fuse runs open → grab
  (tongue out) → feed (pulled in) → gulp → chew → spit (the drop rides out on the tongue). Not in `HOUSE_GAMES`. Blender comes from `scripts/blender/setup.sh` (the SessionStart hook runs it).
- Only brainrots «в наличии» (`brainrots.withdrawable`) go out. Others from `minItemPrice` up are exchanged in the
  withdraw sheet (`POST /api/withdrawals/exchange`, `exchangeOffers` in `shared/withdraw.ts`): catalog value → in-stock
  brainrots + change in coins (`item_exchanges`).
- The Halloween event and its games («Хеллоуин-ивент» `#/event`, «Сладость или гадость» `#/trick`, «Ночной забег»
  `#/halloween`) were removed in iteration 31 at the owner's request: pages, routes, servers and the `halloween`
  setting are gone; their tables and old history rows stay. The Halloween *palette* (`data-palette="halloween"`) stays.
- Other players see a player by the Telegram first/last name only (`publicName`): top drop, public profile, battles,
  the LIVE feed.
- «LIVE» on the home page (`LiveDrops.tsx`, `server/liveDrops.ts`): one frame with «Топ дроп дня» and a strip of the
  newest winning drops of everyone (tile in its rarity colour + the player's Telegram photo or initials; a tap opens the
  public profile). `recordDrop` notes each winning drop in the live scope; after the response the Worker reads them
  back (`dropsByIds`, so rolled-back ones vanish) and `LiveHub.publishDrops` sends them to every open app — no app
  polls for them while its socket is up (`GET /api/drops/live` is the start list and the fallback). The strip reveals
  at most one new tile a second (bursts keep the newest 6) and a pricier drop takes over «Топ дроп дня». Only real
  drops — never fake activity.
  «Очистить топ дроп дня» (iteration 41, admin «Ивенты», `POST /api/admin/top-drop/reset`, logged `top_drop_reset`):
  setting `top_drop_since` (ms) — `topDrop24h` counts only later drops; nothing is deleted. Menu: «Бонусы» right after FUSE.
- New promo code → ready-to-post text (iteration 42, the owner's template «🎉ПРОМОКОД СОЗДАН … ⚡️УСПЕЙ АКТИВИРОВАТЬ»):
  `PromoAnnounce.tsx` (`promoAnnouncement`, `promoRewardText`) under the admin «Промокоды» form and a player's own code form
  in «Рефералы», with «Скопировать текст».
- Several cases at once (`count` 1/3/5 = `OPEN_COUNTS` in `shared/cases.ts`; the owner wants x1/x3/x5, no x2; paid non-bonus cases only, never with a
  gift key): one payment of price × N, every drop rolled and recorded on its own; the client spins N compact reels
  (`CaseReel` in `CaseOpening.tsx`) and ends on one card with all drops. Short of coins → «Не хватает X» on the button.
- Battles roll each case ONCE: a dearer drop takes both, equal prices are a draw (each keeps their own). Never
  reroll ties — with hand-set chances most rolls tie on the cheap item and rerolling them made battles pay 85–92 %
  on cases that pay 30–47 % when opened (two accounts could farm it).
- Toasts (`Toaster.tsx`) live in the top layer as a manual popover re-shown on every toast, so errors show above
  sheets (modal `<dialog>`s) and the case opening; old WebViews fall back to z-index 70.
- Admin protections: a frozen admin loses `/api/admin/*`, a banned/frozen admin's bot buttons stop (`isAdmin` in
  `itemDeposits.ts`), nobody lifts their own punishment, owners can't be «Забрать»-ed and admins only by an owner;
  admin promo codes can't take a player's partner code (`codeTaken`). Danger-zone tries are serialised per owner.
- Case items of switched-off brainrots stay in the case: the healer only INSERTs, the editor's save deletes only rows
  of brainrots that are on (or that it sent).
- Openings (2026-11-03, the owner: «быстрее, сразу дроп, без отката»): intro 0.6 s, spin 6.5 s, reveal 0.3 s
  (`TIMING` in CaseOpening.tsx); the reel is ONE ease-out flight that stops exactly on the drop (`reelX`: no pull back,
  no overshoot, no settle-back — it used to slide onto the next, often dearer, card and back: a fake near-miss); the
  «Сталь» single reel is twice as tall (cards 148 × 220, `BIG_STEP`, the lens 330 × 290). The upgrader spins 4.5 s /
  6 turns (`SPIN.normal`, caser.gg's pace). Sounds are cold metal (`sfx.reelTick` a steel pawl tick, `land` a clack
  with a ring, `win` a glassy bell, `lose` a dull thud); haptics `tick` (medium) per card near the end, `land` (heavy).
  A case opening no longer looks up its requestId first: a retry rolls back on the stored key (or any error) and gets
  the stored result. Upgrader (later the same day): the target is never picked by itself — a stake change only drops a
  target that no longer fits (`retarget`); the spin is 8.5 s / 10 turns; «Сталь» draws the pointer as a bold ember
  triangle on the rim and a machined rim + glossy band; phones get a sticky «ставка — шанс — цель — ▶» bar
  (`.up-mini`) above the lists. PC «Сталь»: the live drops column on the left of every page (`LiveRail`, real online
  from `GET /api/online` → `publicOnline`, cached 20 s per isolate), then the menu, then the page.
  2026-11-03 evening batch: upgrader 6.5 s / 8 turns, a plain win (no bursts, floating «+N» or confetti — the owner:
  «просто вин»); case openings spin 10 s; a case card under a PC cursor lifts and grows; settings gear in the header by
  the avatar (no fullscreen row, no «Вид»: the layout is always automatic); the Meowl tour is gone (Tour.tsx stays
  unused); no «NEW» badges or «Поддержка» in the menu, «Дайсы» tagged «Редизайн» — flat colour tiles that flick to the
  drawn colour (`.fdie`, no 3D); menu items are pixel planks in «Сталь» (own CSS: stepped clip-path corners, a pixel
  bevel); PC hotkeys 1–9 = menu items in order, 0 = profile; background music is our own calm loop
  (`scripts/music/ambient.py` → `public/music/calm.mp3`, volume 0.14); a soft «tock» reel tick. Admins see @usernames on
  drops (`GET /api/admin/whois?ids=` + `useWhois`; players never). An announcement's first batch goes out at once
  (`kickBroadcast`). «Антихалява» (withdraw rules `antiFreebie` + `antiFreebieBrainrot`): a player who never deposited
  withdraws only after depositing the admin's brainrot (`need_item_deposit`). Staff are nobody's referral
  (`bindReferral` → 'staff'; `payDepositShare` skips staff); a /start link binds only an account created in the last
  2 minutes. Quest tickets halved (0.15 per B, 0.075 in mines; deposit 35, days 20, friend 30). Admin punishments are
  «Книга приговоров» — our own black-notebook design (`.nbook` in admin.css: a cover that swings open onto a ruled page;
  no anime art or names).
  Admin player card «Обнулить демо» (`POST /api/admin/users/:id/demo/clear`, logged `demo_clear`). The bot's /start has «💳 Пополнить» (`?open=deposit` → the deposit sheet,
  `takePendingSheet`); before the first deposit the header «+» reads «Пополнить» with a slow pulse. Admin «Обзор» shows
  «Онлайн сейчас» (players with an open app: `LiveHub.online()` via `useOnline` in server/live.ts).
- «Пропустить» in a case opening goes straight to the result card (2026-11-05): players believed «what's under the marker
  when I skip is what drops» — the drop is rolled by the server when the case is paid for (`pickWeighted`, the client
  sends only caseId/count/requestId/expectedPrice/useKey); the reel only shows it, and with the ease-out it is already a
  card or two from the drop after a couple of seconds, so a skip used to snap onto a neighbour. No reel landing on a skip.
- 2026-11-06 (the owner's competitor screenshots): the upgrader fits one phone screen — no title (visually hidden h1) and
  no top HUD; ring (`--size: min(58vw, 232px)` in crash-theme, empty: «0%» + `idle` «выбери брейнрота / выбери цель»),
  two dashed slots that say what goes in («Твоя ставка — выбери до 5 своих брейнротов», «Цель — появится после выбора
  ставки»), quick picks x2 / x5 / x10 + 75 / 50 / 30 / 10 % (the owner had the x1.25…x10 row taken back the same day;
  % picks the target with the closest REAL chance), one row «Быстро» · chance slider · sound,
  the big button, tabs «Мои брейнроты / Брейнроты», empty state «Пока нечего апгрейдить» + «К кейсам». Buttons
  (`components.css`, steel in `skin-steel.css`): every filled button is a plate — a gloss on its upper half (`::before`,
  static), a light top edge and a darker lip it sinks into on press; chips and icon buttons get a thin plate too; the
  press lands at once (`transition-duration: 0s` on :active in perf.css) and springs back; `touch-action: manipulation`;
  a no-op touchstart listener so iOS shows :active. Press sounds (`sfx.press(kind)`, chosen in `lib/feedback.ts` on
  pointerdown): a rounded pop for buttons, a deeper «thock» with a glint for `.btn--primary/.btn--green`, a light tick
  for chips/tabs/switches. Spin (same day, the owner: «сначала очень быстро, на последних 2 секундах медленно, +2 сек»):
  8.5 s / 12 turns (`SPIN.normal`); then «заметно каждой секундой медленно остановился, честно»: one ease-out cubic over
  the whole spin (`spinAt` in UpgradeRing, speed ∝ (1 − t)²: full speed at the tap, visibly slower every second, a long
  crawl at the end — no steady phase, no sudden brake); the sound is a «гррр» ratchet loop
  (`sfx.spinGrowl`) plus pawl knocks (`sfx.dialTick`) — both fixed at the low braking sound for the whole spin (the owner: the fast version «газонокосилка», the end one good).
- One-off 2026-11-06 (the owner: «во всех кейсах Garama and Madundung замени на Cash Or Card, шансы не трогай»):
  `server/caseSwap.ts` from the tick, once (setting `case_swap_garama`; tests pre-set it and test it alone). Same price
  and not yet in the case → only the id changes; otherwise every item of that case gets its current base chance written
  as `fixed_chance` first (Cash or Card already there → the two chances add up), so no case's odds move.
- Case reels (`src/lib/useReelSpin.ts`) are driven frame by frame (speed-aware ticks, centre highlight, overshoot);
  effects in `src/components/Fx.tsx`; keep them CSS/DOM only (Telegram webviews on weak phones). No motion blur and no
  animated `filter` (the owner disliked the blur at the start, and it cost frames): only transform/opacity animate; the
  tier light and the lifted centre card follow the marker only below 45 % of top speed.
- Deposit brainrots and their prices come from the admin list (`deposit_items`, `server/depositList.ts`);
  the player picker keeps the original grid design (the owner asked to keep it). Up to 5 pieces per deposit
  (`MAX_DEPOSIT_ITEMS` in `shared/deposit.ts`, one Roblox trade). The picker has two tabs, «Брейнроты» and «Гирсы»
  (`deposit_items.section`); admins move entries between them in Пополнения → Список.
- Free case gate (`server/freeGate.ts`): subscription to the channel in settings `free_case_gate`
  (@BrainrotCrash, migration `20261103100000_free_gate_channel.sql`; checked with getChatMember on every free opening —
  the bot must be an admin of the channel, otherwise the check can't see members and lets everyone through)
  and a share (savePreparedInlineMessage + WebApp.shareMessage) before every free opening. Sharing must work on the
  first try (the owner's complaint, iteration 34; `useFreeShare` in `FreeGate.tsx`, `shareMessage` in
  `src/lib/telegram.ts`): the message is prepared as soon as the step shows (`POST /api/free-case/share` hands out the
  same unconfirmed one for 30 min), so the tap opens the picker with no round trip; when only the share is left the
  big button is «Поделиться и открыть» (share, then the case opens); the gate's re-check on app return waits while a
  share runs and the confirmation cancels one in flight — its stale «not shared» used to undo the confirmation, so the
  first share «didn't count». Telegram's «not sent» doesn't count; a client that never answers counts once the
  player is back in the app (1.5 s grace), like the t.me/share fallback; the button is never stuck (a new tap after 8 s).
- Bot buttons deep-link with `?open=<route>/<param>` (Telegram owns the URL hash).
- /start (`server/botWelcome.ts`): the owner's own banner `public/promo/welcome.jpg` (he supplied it as is) + his
  welcome text and buttons «📢 Новости», «💬 Поддержка» (each only when `NEWS_URL` / `SUPPORT_URL` is set), «🎮 Играть»,
  «🎟 Ввести код».
- Telegram caches a sent photo by its URL: every promo picture goes out as `promo('<file>')` (`server/env.ts`,
  `/promo/<file>?v=PROMO_VERSION`). Replacing a picture in `public/promo` means bumping `PROMO_VERSION`, or players keep
  seeing the old one (that is how the /start banner kept showing «BrainrotZone»).
  The code button (and `/code`) asks by force-reply and activates through `activatePromo` with the app's gates
  (`viewerOf` in `auth.ts`: ban, maintenance, freeze). A friend's link / `friend` payload adds a line on top.
- Referrals (`server/referrals.ts`, rules in `shared/bonuses.ts`): code + link `t.me/braincrashbot?start=r-<code>`
  (since 2026-11-03 a player's code is RANDOM only — «Новый код» swaps it for a fresh random one once a day; a chosen
  code is an admin's gift to a partner: admin player card → «Свой реф-код», `POST /api/admin/users/:id/ref-code`,
  `assignRefCode`; players' own promo codes are random `GG……` too; Worker migration `random_ref_codes` moved every
  non-partner's custom code to a random one; old codes stay the owner's in `ref_code_history`, so shared links work), partner code in «Бонус-код»,
  players' own promo codes (paid up front, only after a real deposit). One referrer per account, forever
  (`bindReferral`: row locks, self/loop refused); a player already bound who follows someone else's link counts for
  nobody — no case, no invite, not even a click (`recordClick`). The free case share message carries the sharer's
  referral link. RevShare since 2026-11-06 (the owner's competitor page: «сделай такой реферал такими правилами»;
  replaced the instant 5–15 % of every friend deposit, `payDepositShare` is gone): every Friday 17:00 MSK
  (`lastRevShareMoment`) the tick's `settleRevShare` credits `REF_REVSHARE_PERCENT` (15 %, everybody — no levels, no
  partner percent: the «Партнёр %» admin field and `/api/admin/users/:id/partner` are gone, media levels no longer
  raise it) of each friend's net loss of the week in `REVSHARE_GAMES` (case, battle, upgrade: paid stakes − payout,
  non-demo, since binding, staff friends never), held within ± that friend's deposits of the same week (Stars, crypto,
  brainrots; no deposit → 0; a win lowers it). Worker migration `revshare`: `ref_revshare` (friend + week = the key, once),
  `ref_revshare_weeks` (per referrer: total, balance after, `notified_at` — the bot's «Реферальный доход за неделю»
  goes out in `runNotifications` within the tick budget, positive weeks only), setting `ref_revshare` {since, until}
  (counting began at the migration — nothing retroactive; one week per tick). A losing week takes the referral balance
  below zero: `users.ref_carry` ≤ 0 holds the minus, `creditRefSql` pays it off first from any later credit
  (milestones too), so `ref_balance` stays ≥ 0 and only it moves to the main balance (`ref_minus` while below zero);
  the page shows ref_balance + ref_carry. Why it can't cost the house: it is a share of what the house actually won from
  those friends; even a colluding friend who walks away from every winning week makes the referrer at most 15 % of a
  stake, under the upgrader's 20 % and the cases' edge, and the income is wagered ×bonus — never raise it above 15 %
  with the upgrader in the list. Page (`Referrals.tsx`, the owner's reference): code card (+15 % for the friend's
  Stars deposits with the code, the 15 % rule, link + «Копировать», «Отправить ссылку друзьям», «Как стать партнёром?»
  sheet → support), «Предварительный доход» with the «?» sheet «Как считается доход» (the rules in the competitor's
  words, adapted) and the last weeks, the referral balance with «Перевести на баланс», friends / earned, the friends
  list with each friend's week, big invites, own promo codes folded under one row.
- «Крупные приглашения» (`REF_MILESTONES` in `shared/bonuses.ts`, `payDue` in `server/referrals.ts`, table
  `ref_milestones`, `ref_payouts.kind = 'milestone'`): when a friend's net deposits since binding (deposits − done
  withdrawals) pass 1 000 / 5 000 / 20 000 / 50 000 B AND the friend has played `REF_MILESTONE_TURNOVER` (3) × that in
  cases and battles since binding, the referrer gets +100 / +500 / +2 000 / +5 000 B (10 %, the owner's «друг пополнил
  1000 — ему 100») once per threshold, plus a bot message. Paid in the deposit's transaction (`payMilestones`) and by
  the tick for friends who played in the last 10 min (`payPlayedMilestones`, one set-based statement). The turnover is
  what keeps it from bankrupting the house: 3× played at 12 % edge ≈ 36 % of the threshold, more than 10 % + RevShare
  (15 % of a loss capped by the deposits) — never drop it or lower it below ~2.5. Net deposits, so depositing and withdrawing again never pays
  twice. The «Рефералы» page shows the ladder (reward first), the rule, each friend's progress on both conditions and
  running invite races.
- «Дорога» was REMOVED on 2026-11-03 (the owner: «дорогу удали»): no page, menu item, routes or quest template; the
  tick's `closeIdleRoads` now closes every open run at once (a crossed lane cashed out, an untouched stake back) with
  «Дорогу убрали из игры»; `server/road.ts`, `shared/road.ts`, the tables and `road.css` stay (mines reuse its classes).
  What it was: «Дорога» (`#/road`, menu item, `server/road.ts`, rules in `shared/road.ts`, tables `road_seeds`, `road_runs`): our
  take on Chicken Road on brainrot stakes (1–5, coins → `items_only`). Levels Лёгкий / Средний / Сложный / Хардкор =
  4 / 12 / 20 / 30 % crash per lane over 24 / 22 / 17 / 11 lanes; lane k pays floor2(0.94 / (1 − p)^k) (the house
  keeps 6 % wherever the player leaves), lanes above x50 are cut, a step whose win would pass 25 000 B is refused
  (`limit`), the last lane cashes out by itself. One active run per player (unique index); the run's key is
  committed before the stake (sha256 shown), lane k crashes when sha256("road:" + key + ":" + k)'s first 32 bits / 2³²
  < p, the key is revealed at the end. The tick closes runs idle for 30 min: after a step it takes the win for the
  player, before one it returns the same brainrots. A cash-out below x1 is no win (no LIVE tile). Not a house game.
  The scene (`src/styles/road.css`) is CSS only: lanes with manhole multipliers, CSS cars, barriers on crossed lanes.
- «BrainFlip» (CoinFlip on brainrots, iteration 30) was removed in iteration 31 at the owner's request: the page,
  routes, server, live topic and tick job are gone; `20261107100000_brainflip_refund.sql` (Worker-applied) returned the
  brainrots of flips still open to their creators and marked them cancelled. The `flips` table stays as history.
- «Мины» (`#/mines`, menu item, `server/mines.ts`, rules in `shared/mines.ts`, tables `mines_seeds`, `mines_runs`): a
  5×5 field, 3–24 mines (the owner set the floor at 3; presets 3/5/10/15/24), brainrot stakes 1–5 (coins → `items_only`). After k clear tiles with m mines it pays
  floor2(0.94 · C(25,k) / C(25−m,k)) — the house keeps 6 % wherever the player stops; a tile past x100 or 25 000 B is
  refused (`limit`), and when nothing more can be opened the win is taken by itself. The field is the first m places of a
  Fisher–Yates shuffle drawn from sha256("mines:" + key + ":" + i), committed before the stake, stored in
  `mines_runs.mines_at` and never sent before the round ends. The tick closes rounds idle for 30 min (after a tile: the
  win; before: the stake back). Not a house game. UI reuses the road's result/summary classes (`src/styles/mines.css`).
- Events (`shared/events.ts`, admin «Ивенты»): x2 luck in cases (`luck`, real: окуп chance ×2, average 88 %), the FUSE
  and upgrader events (`fuse_event`, `upgrade_event`) and Raining Tacos. The FUSE/upgrader events are the LOOK only —
  the owner said so explicitly — so their texts never promise better odds (no «x2 шанс» where nothing changes; same
  line as the refused «show 75 %, roll 50 %»). Icons are the owner's art in `public/events/luck-*.webp`. They ride with
  `/api/catalog` (`events`, `snap`) so a switch reaches every open app live; `EventBanner` on the game pages and
  `EventsHud` on every page (`src/components/Events.tsx`): the owner's «как ивенты удачи в SAB» — one square per
  running event (icon + time left + short name) on the phone's bottom bar, split around the upgrader disc (PC: pills in
  the header's empty middle — at the bottom it covered the upgrader's button; a narrow PC window drops the names); a tap
  leads to the event's game, the tacos square mutes / unmutes the music. While it shows on a phone,
  `<html data-hud="phone">` sets `--hud-h`, so pages and sticky `.action-bar`s make room (PC reserves nothing).
- Crypto deposits (iteration 38, `server/crypto.ts`, rules `shared/crypto.ts`, migration `crypto`): Crypto Pay
  (@CryptoBot) — the deposit sheet's «Крипта» tab: RUB packs 10…5 000 ₽ or any 10…200 000 ₽ (iteration 39, the owner: «от 0,1 $»; CryptoBot's own floor for a
  coin answers `crypto_too_small`) at `cryptoRate` B per ₽
  (setting `crypto` {rate}, default 1.4 = the owner's «100 ₽ — 140 монет»; owners change it in «Платежи»), a fiat
  invoice (`currency_type=fiat`, RUB) payable in USDT/TON/BTC/ETH/LTC/TRX/USDC/SOL, opened in Telegram
  (`mini_app_invoice_url`). Credited once (row lock + `crypto:<invoice_id>` in star_payments) by the signed webhook
  `POST /api/crypto/webhook` (HMAC-SHA256 of the body, key = SHA-256 of the token; the owner pastes the address shown in
  «Платежи» into the CryptoBot app's Webhooks) OR by asking CryptoBot (`getInvoices`) when the app polls the order and in
  the tick (`checkCryptoOrders`, 2 h back). A paid crypto invoice is also a `star_payments` row with stars = 0 and no
  order: every «deposited» sum (ranks, races, quests, milestones, sources, economy) counts it; Stars-only totals filter
  `stars > 0`. Like Stars: coins, wagering, the referrer's share, milestones; no promo/partner bonus. Secrets:
  `CRYPTO_PAY_TOKEN` (never in the repo), optional `CRYPTO_PAY_NET=testnet`. Tests fake CryptoBot with `useCryptoApi`.
- «Окуп в кейсах» (iteration 38, the owner: «укорочь шансы, в минус уйдём», temporary; owners only, admin «Ивенты»,
  setting `okup_cut` {factor 1/0.75/0.5/0.25/0.1/0 «Без окупа», until|null; one tap in the card applies it; luck can't run with 0
  — `luck_running` / `okup_zero` — or its «шанс окупа ×2» would lie; zero-chance drops vanish from the players' prize list}, `POST /api/admin/okup-cut`, logged): every drop dearer than a
  PAID case — hand-set chances too — × factor, the freed chance goes to the cheaper drops in their proportions, so cases
  and battles pay less on average (`cutOkup` → `solveCaseChances(…, cut)`, applied in `withChances` only: the healer and
  the case editor keep the usual model). Free, bonus and ticket cases (price 0) don't change; luck multiplies the cut
  chance. Migration `ref_once` switched ×0.5 on; tests delete the setting. No player text may promise «88 %» while it runs.
- «Откуда инвентарь» (iteration 38, owners; the owner: «чел с инвентарём на 15 тысяч — как он получает»): a button on
  the admin player card → `GET /api/admin/users/:id/audit` (`server/audit.ts`, `src/pages/admin/Audit.tsx`): deposits,
  withdrawals and holdings (+ what is beyond the deposits), real stakes vs payouts per game, free drops by case, other
  bonuses, admin gifts, inventory by source, top drops and the friends brought (no deposit and no play = twink flag).
- Luck x4 / x8 (iteration 35, settings `luck4` / `luck8`, admin «Ивенты» → Удача x2/x4/x8, the owner's icons
  `public/events/luck-x4|x8.webp`): REAL like x2 — the окуп share is ×4 / ×8 (capped at 50 %) and the average stays 88 %
  (`luckMultiplier` → `solveChances`). The owner asked for «ничего не делают» like the FUSE events; refused, because a
  «x8 удача» label promises odds — a do-nothing luck event would lie about real-money chances. The strongest running one
  counts (`me.luck` {x, until}); the bot broadcast names it. «Щелчок»'s default set leaves x4/x8 out
  (`SNAP_DEFAULT_EVENTS`); the admin can tick them.
- «Небо Meowl» 2.0 (iteration 37): coins lie one at a time (`SKY_COIN_CHANCE` 18 % of chunks), natural eggs are near
  impossible (`SKY_EGG_CHUNKS` 4 000); a run has a pool for everybody (`sky_runs.pool/paid`, admin «Фонд на всех»,
  default 100 B; per-player cap default 10 B) — a pick spends it in the same transaction, a spent pool refuses
  `sky_pool`. Fights: the last 30 s of every 3 minutes of the wall clock (`skyFight`, same in the room and the app):
  100 HP, a sword hit 20 within `SKY_HIT_REACH`, 0.6 s cooldown, 0 HP = knocked out (frozen, no picks) until the fight
  ends; fun only, no coins move (`server/rooms/sky.ts`: `f`/`sw`/`hit`/`ko`; button «Удар» / F). The flyer is the
  owner's broom Meowl (`public/sky/meowl-broom.webp`, background cut from the owner's picture — the checkerboard was
  painted in; `meowl-face.webp` for menus): the engine draws it from one image with the bristles fluttering apart
  (`split` in sprites.json), a lean into turns, a shadow, gold sparkles, the sword in fights; sounds `sfx.wind`
  (speed), `sfx.catMeow`, `swing`/`hit`/`ko`/`horn`. The old six winged frames are gone (`sky_sprites.py` still makes
  trees and houses).
- «Небо Meowl» (iteration 35, `#/sky`, `shared/sky.ts`, `server/sky.ts`, admin «Ивенты» → Небо Meowl, Worker-applied
  migration `sky`, tables `sky_runs|players|picks|eggs`): a multiplayer flight event. The admin launches it for N minutes
  with a coin cap per player (default 20 B; deposits only by default — multi-accounts don't farm; staff always fly),
  optionally repeated every K hours by the tick (`skyTick`), and can drop rare eggs (10 B, over the cap) next to
  everyone flying or N random players — they see «<admin> заспавнил редкое яйцо — успей подобрать!» with `sfx.eggAlert`.
  The running flight is the `sky` setting ({run, launch form}) and rides with the catalog (`catalog.sky`: seed, end, cap)
  → home card, menu item, a square in the events row, `?open=sky` from the bot. The map and the coins come from the
  run's seed: coins (0.5 B, trails per chunk) and natural eggs from a hash only (`chunkCoins`, `naturalEgg`), so the
  server re-derives every pick (`skyThing`); the terrain (`src/lib/sky/terrain.ts`: hypsometric tints, hill shading
  from the NW, contours, rivers, lakes, forests summer/autumn, rocks, villages with fields, paths and a mill) is drawn in
  Web Workers (`terrain.worker.ts`), the game on a canvas (`src/lib/sky/engine.ts`: floating joystick / WASD / held
  mouse, coins and eggs above the trees, Meowl's winged shadow, clouds with shadows, radar, arrows to eggs). A pick
  (`POST /api/sky/pick`) is real coins: the coin must be in the map, not taken (`sky_picks` primary key = shared, first
  come), within flight reach of the player's last pick or spawn (`canReach`: 1.35 × SKY_SPEED + slack) and under the
  cap. Multiplayer is a `GameRoom` Durable Object per run (`/api/room?t=<signed ticket with the public name>`, wrangler
  migration v2; `server/rooms/sky.ts` is the pure room logic, also served by `scripts/local-dev.mjs` over `ws`):
  positions in at ≤ ~4 Hz while moving, one snapshot of who moved every 250 ms out, coins taken and eggs dropped pushed
  by the API through `server/rooms/bridge.ts`; at most 150 players a room (free-plan request budget). Sprites:
  `scripts/blender/sky_sprites.py` (Meowl from above with six wing-beat frames, pine, oak, autumn oak, rock, two houses,
  mill) → `public/sky/*.webp` + `src/lib/sky/sprites.json` (anchor + units per pixel); the egg is the owner's picture.
- «Батл пасс» (iteration 37, `#/pass`, menu item, rules `shared/pass.ts`, `server/pass.ts`, tables `pass_orders`,
  `pass_plus`, `pass_claims`): a season = a Moscow calendar month, 30 levels (120 + 10·(k−1) XP each, 7 950 in all). XP is
  read, never stored: real non-demo stakes of the season (1 per B; 0.5 in mines, road, crash) + claimed quests (+20 daily,
  +60 weekly). FREE (top, iteration 39 — the owner: «на фри дохуя фармят») = a reward on 14 of 30 levels only: 5 tickets
  every third level, 15 on 5/15/25, brainrots 6/10/15 B on 10/20/30 ≈ 40 B a season (null = no reward, `no_reward`);
  BPlus (bottom) = 299 ⭐ through its own Stars
  invoice `pass:<order>` (pre-checkout/payment in `server/stars.ts` → `passCheckout`/`passPaid`, idempotent by charge
  id; no coins, no deposit, no referral share), worth 1.5× its price at the star rate (`passPlus`: weights 1, 4 every
  fifth (5 on 10/20), 10 at 30), open at once for every level reached. BPlus has no brainrots since iteration 39 (the
  owner: «всякое кроме брейнротов, а то никто не купит»): coins on most levels, tickets every third, a free opening of the
  dearest paid case ≤ the value on every fifth (`passCaseFor`: paid, on, no bonus, no floating price; the rest in coins
  → `case_keys`). Coins are wagered at once (bonus); openings and tickets through the drops trigger like any free drop;
  FREE brainrots ≤ the value + change (`payoutFor`). One row per level+track = claimed once; unclaimed burns with the season.
  «Не в минус»: the full pass ≈ 5 000+ B of stakes, whose edge (≈ 440 B after tickets) covers FREE + what BPlus gives
  over its price (≈ 200 B). «Экономика» counts BPlus stars as income (`passCoins`) and pass brainrots, coins and case
  openings (at the case price) as a bonus; the
  danger zone wipes claims, never purchases.
- «Анонс в игре» (iteration 37, like Sammy in Steal a Brainrot; admin «Ивенты» → «Анонс в игре», `shout` in
  `server/admin.ts`, rules `shared/shout.ts`): any admin, ≤ 200 chars, colour accent/red/green/gold, one per 20 s
  (advisory lock), logged; the `shout` setting rides with the catalog, `ShoutOverlay` drops it on top of every open app
  with the admin's round photo, name and `sfx.announce` for 8 s (an app opened within 2 min still gets it, once per
  device, `brainrotcrash:shout-seen`). Not the owner's «Сообщение на сайте» banner, not the bot broadcast.
- Immortality for trailers (iteration 37, admin «Ивенты», `POST /api/admin/immortal`, setting `immortal` = admin ids):
  each admin's own switch; the signed room pass carries `g:1` (`roomTicket({god})`, header `x-room-god`, `join(…, {god})`).
  In «Игра Кальмара» red light, hits, the candy and the glass never take them out (a wrong pane breaks, they walk on);
  leaving / idling / the hidden net still do (`NOT_GAMEPLAY`). In «Небо Meowl» fights they take no damage.
- «Игра Кальмара» (iteration 35, `#/squid`, rules in `shared/squid.ts`, `server/squid.ts`, the referee
  `server/rooms/squid.ts`, Worker-applied migration `squid`, tables `squid_games`, `squid_players`, setting `squid`): an
  admin event (admin «Ивенты» → Игра Кальмара): 1–10 prize places (a brainrot or coins each), «только с пополнением»
  (default on), the bot invite (default on; stopped once the lobby closes). The start puts the game in the catalog, so
  every open app gets `SquidInvite` at once (and a square in the events row, a home card, a menu item); 2 minutes to get
  in (`SQUID_LOBBY_MS`), then 4 knock-out stages with a 9-second break before each. Iteration 36 (the owner: «не
  заканчивался таймер — само закончилось, когда игрок пройдёт фулл»): only the lobby, the breaks and the night have a
  clock (`SQUID_STAGE[s].ms`, null = none); the other stages end when everyone still in is through or out, the top bar
  shows «Добежали 3 из 7» instead, and nobody waits for stragglers — 15 s disconnected = out «вышел», 20 s of green stood
  still = «уснул», 40 s without tracing the candy = «соты засохли»; a hidden 10-minute net (`SQUID_STAGE_CAP_MS`) only
  closes an abandoned room. «Тише едешь» (hold to run on
  green; moving on red after a 650 ms grace = out — easier since iteration 37: field 1 800, longer green, shorter red; the room caps the speed), «Кровавая ночь» (30 s, all
  against all, 100 HP, a sword hit 15–20 within reach, 600 ms cooldown), «Сахарные соты» (trace your shape —
  circle, triangle, star, heart — off the line or too fast cracks it; a stroke starts only on the line; the app sends a
  point every ≥ 50 ms so finger jitter never reads as «too fast»), «Стеклянный мост» (as many spans as players reach it,
  2–18 — `bridgeSpans`, else a few survivors would all fall; 7 s a step, the room steps for an idle walker; a step
  shows everyone which glass holds). Places go by crossing order; the room is the authority (the API only asks it
  `results`), `settleSquid` (players' apps when they see «done», and the tick) records everyone and pays once under the
  game's row lock; staff play but never take a place — the prize goes to the next player (as in giveaways). Players who
  join after the lobby only watch. The watcher is our own giant Meowl statue, not the show's doll; no blood — «выбыл».
  The same `GameRoom` class hosts both games (picked by the room name's `sky:` / `squid:` prefix). Art:
  `scripts/blender/squid_art.py` → `public/squid/*.webp` (watcher back / red-eyed, candy, sword, the arena — its torches
  recoloured to fire and the wood darkened to night in post —, the «Тише едешь» sand field between pink-capped walls,
  the bridge's tempered pane and the broken one, 4:1); on a PC the game page is a 600 px column. Local e2e: `scripts/local-dev.mjs` serves
  `/__dev/room?name=squid:<id>&op=skip|stage&stage=<s>` to walk a room through its phases (never in the Worker).
- «Щелчок» (admin «Ивенты» → Щелчок, `snap` setting): our take on Sammy's Snap from Steal a Brainrot. The admin picks
  1–180 minutes and the events; every chosen event runs until the same moment (a longer one keeps its end) and every
  open app — or one opened within 10 minutes — plays the 10-second cutscene once (`SnapOverlay`, seen-mark
  `brainrotcrash:snap-seen`), then the «ИВЕНТЫ ВКЛЮЧЕНЫ» card; the Raining Tacos music starts by itself when the card
  comes up. The film is `public/events/snap.mp4|webm` rendered by `scripts/blender/snap_cutscene.py` (Cycles, voxel
  brainrots built from the sprites): Sammyni Fatini (walking legs, a growing red aura) and — the second hero, the
  owner's wish — the owner's own Roblox avatar (white R6 body, sleepy face, «Zzz...» sleep mask, spiky white hair,
  «i love sleep» tee, grey plaid pyjama pants; textures in `scripts/blender/avatar/`, Zs float from his head until the
  snap wakes him) walk the red carpet side by side; the crowd each dance their own way (hop, headbang, sway, spin,
  shuffle, bounce) and turn to watch them pass; the snap at frame 181 = `SNAP_AT_SECONDS`, where the app plays
  `sfx.snap`. The app scores the walk itself (`sfx.snapScore`): a dark aura drone and a heavy footstep on each of
  Sammyni's steps (`STEP_SECONDS` in Events.tsx = the script's STRIDE: every 7.5 frames from frame 24), the charge
  hum after the walk. Headless Blender needs `libegl1` (apt) in this container; a full render is ~50 min.
- Speed: index.html starts `/api/me` and `/api/catalog` before the JS arrives (`window.__boot`, used once by `api()`);
  the catalog doesn't wait for the profile; the bottom bar's pages ship with the app and every other page is a lazy
  chunk prefetched when the app is idle (`LOADERS` in `App.tsx`); `buildMe` is one SQL round trip (`ME_SQL`); the
  catalog's reads run in parallel; `public/_headers` caches hashed bundles for good and pictures for an hour (SWR);
  every API answer carries `Server-Timing` (app / db with query count / connect).
- «Розыгрыши» (`#/giveaways`, `#/giveaways/<id>`, `server/giveaways.ts`, rules in `shared/giveaways.ts`, admin
  «Розыгрыши», tables `giveaways`, `giveaway_prizes|entries|winners`): admins make a «Гонка пополнений» (score = net
  deposits in the period: Stars + brainrot deposits − done withdrawals), a «Гонка приглашений» (friends bound in the
  period whose own net deposits reach the threshold, ≥ 10 B) or a «Розыгрыш» (join button; random winners among those
  who meet the deposit threshold and, if set, the free-case channel subscription — rechecked at the draw). Banner,
  title, description, conditions, start/end (MSK), 1–10 places with a catalog brainrot each (brainrots only, straight
  to the inventory). Top-5 leaderboard with the place's prize on the row (#1 highlighted), my place, winners. Staff
  (owners, admins) and banned/frozen players never place — an admin credits deposits himself. The minute tick
  settles giveaways at their end (row lock: once), bot message to the winners, `giveaways` live topic. A giveaway can
  also ask for a brainrot deposit of a given brainrot (`need_brainrot`, `need_brainrot_count`; must be in the deposit
  list): credited brainrot deposits in the period, checked on join, in the races and again at the draw — or (iteration 39,
  the owner: «чтоб пополнившие через крипту и звёзды тоже входили») Stars/crypto deposits in the period worth count × the
  brainrot's deposit price (`brainrotOk`, `broughtEnough`). Race scores and draw thresholds always counted Stars and
  crypto (`star_payments.credited`).
- Partner code at deposit (iteration 35): the deposit sheet's «Промокод или код партнёра» takes the 2-hour auto code OR
  a player's referral code (`resolveDepositPromo` in `server/depositPromo.ts`, live check `GET /api/deposit-promo`).
  A partner code binds the payer to that partner (`bindReferral`, same rules: once, forever, no self/loop; another
  partner's player is refused with that partner's code) and gives +15 % (`PARTNER_DEPOSIT_PERCENT`) on **Stars only**
  (`star_orders.partner_id`, paid only while still bound) — brainrot deposits are refused, they can be cycled out again.
  The partner earns the usual level percent of the deposit (`payDepositShare`), nothing extra.
- Case badges (iteration 35, `cases.badge` new|redesign + `badge_until`, 3 days): a new case gets «НОВЫЙ», a changed
  picture/name/composition «РЕДИЗАЙН» (unless a fresh «НОВЫЙ» runs); the case editor can force Авто / Новый / Редизайн /
  Нет. Card ribbon + halo, a badge on the case page.
- Floating price (iteration 35, «Биткоин» 10 000 / 5 000 / 799 / 99 B, art `scripts/blender/ticket_cases.py
  --only=bitcoin`): `cases.price_cycle` + `price_next_at`; the tick's `rotateFloatingPrices` (`server/floatingPrice.ts`)
  moves the price every 5–10 min to another value of the cycle, keeps `case_price_history` (chart + ▲/▼ on the card and
  the page) and broadcasts the catalog. The healer composes such a case for EVERY price of its cycle. Never in battles
  (both stakes must be equal: `floating_price`, the picker hides them). An opening sends `expectedPrice`; a moved price
  is refused (`price_changed`) instead of charging the new one.
- Safe openings (iteration 35): every case opening carries the app's `requestId`; the result is stored in
  `case_open_results` in the same transaction, so a repeat returns it instead of opening twice and an answer lost on the
  way («Что-то пошло не так») is recovered with `GET /api/case/opened/:requestId` (the tick deletes them after a day).
  `me.rev` (the database's clock when the profile was read) — the app never replaces its profile with an older one, so a
  late poll can't bring a spent brainrot back («этого брейнрота нет в инвентаре»).
- Economy guard: cashback, RevShare and the media loss share count only `HOUSE_GAMES` (case, battle) — the upgrader keeps 20 % (`UPGRADE_RTP`),
  dice already keeps ~23 % (1 match x2, 4 matches x3, else lose: 77 % RTP) and crash at high multipliers would turn a
  loss rebate into profit. Keep it that way.
- «Raining Tacos» (`TacosRain.tsx`, `src/lib/tacosMusic.ts`, settings `tacos` {enabled, endsAt}, admin «Ивенты» or
  «Щелчок»): while it runs, SVG tacos fall over every page (fixed layer under the header / bars / sheets, never takes a
  tap, off with reduced motion) and the owner's track `public/events/raining-tacos.mp3` plays by itself everywhere —
  nobody has to switch it on (the owner's wish). Browsers may refuse sound before the first touch: then it starts on
  the first tap anywhere. It waits for the snap cutscene's card, follows the app's sound switch, pauses in the
  background; the tacos square of the events row mutes it (`brainrotcrash:tacos-muted`). The owner had the old disco
  page removed («вечеринку убери, просто ивент»): `#/tacos` lands home; `server/tacos.ts` (`/api/tacos`, the golden
  taco catch, 5 % of 5 B, capped) is left unused.
- Site announcement (owner-only, admin «Рассылка» → «Сообщение на сайте»): settings `announcement`
  {text, authorName, authorPhoto, at} — the posting owner's Telegram name and photo; rides with `/api/catalog`, so it
  appears live in every open app as `AnnouncementBanner` under the header; each device hides it by its `at`
  (`brainrotcrash:announce-seen`), a new one shows again; empty text clears it. Not the bot broadcast.
- «Бонусы» (`server/bonuses.ts`): bonus cases `kind='bonus'` — `referral` (a key right on binding — the owner's
  explicit choice, don't move it back to the deposit; iteration 38: ONCE per account, «хоть миллион позовет»: at the
  account's first referral link — bound to someone, or its first friend, whichever comes first (`hadReferralCase` in
  `server/referrals.ts`); migration `ref_once` trimmed the unopened extras, what it took is in `ref_case_trim`) and `nick` (name ends with «@BrainrotCrash», any case — `NICK_TAG`, getChat on every open, 12 h);
  weekly cashback on net loss (cases, battles) at the brainrot rank's percent (3–8 %, `cashbackPercent` in
  `server/ranks.ts`), collected on Fridays (MSK) only — every finished week not collected
  yet, up to 4 back (`not_friday` otherwise); consolation spin (coins 1–30) after losing an upgrade with stake ≥ 300,
  once a day.
- 18+ (iteration 31; TERMS_VERSION 2 since iteration 36 — the wagering clause; a player who had accepted an older one
  sees «Соглашение обновлено» on the consent screen, `me.user.termsUpdated`): `users.terms_version` must be ≥ `TERMS_VERSION` (`shared/legal.ts`), else `assertActive` refuses
  every action with 403 `terms_required` and the app shows `ConsentScreen` (two checkboxes: 18+ and the documents)
  before anything else; `POST /api/legal/accept {adult: true, version}`. The texts are in `src/lib/legalDocs.ts`
  (`#/terms`, `#/privacy`, linked from Настройки and the bot's /terms) — a change players must accept again = a new
  `TERMS_VERSION`. They are templates written for the owner: a lawyer should check them. The privacy policy promises
  other players see only the Telegram name, photo and the public ID — keep it true (that is why the rank is not on the
  public profile).
- «Не в минус» — every bonus is paid out of the house's edge (12 % on cases/battles/upgrader), never from deposits:
  no coin bonus for depositing (multi-accounts would cycle it); the one deposit-linked reward is the weekly quest's
  70 tickets (≈ 8 B, 0.8 %) on the week's NET deposits, so bringing brainrots in and out again pays nothing. Brainrot ranks (`shared/ranks.ts`, `#/ranks`, opened
  from the profile's rank block — not in the menu since iteration 32): from everything ever deposited — Обычный 0 /
  Редкий 500 / Эпический 2 500 / Легендарный 10 000 / Мифический 25 000 / Brainrot God 75 000 / Секретный 250 000 B
  (the owner asked for easier ranks and more coins); cashback 3 → 8 % of net loss; a one-time gift (15 / 60 / 250 / 600 /
  1 800 / 6 000 B as a brainrot, `rank_gifts`) only after `RANK_GIFT_TURNOVER` (2) × the threshold played in cases and
  battles. The rank shows in the profile (with the way to the next one), «Бонусы», the admin player card and the admin
  withdrawal queue.
- Quests and tickets (iteration 32; `shared/quests.ts`, `server/quests.ts`, `#/quests`): every MSK day 3 new daily
  quests, every week 4 weekly ones, the same for everybody — built by `buildQuestSet` from templates and the paid cases
  (open case X N times, N games from S B, turnover in a game, net deposit 1 000 B of the week, a friend who played 300 B,
  daily quests on 5 days) and stored in `quest_sets` on first read, so catalog edits never change a running set. They
  pay **tickets** (`users.tickets`, `quest_claims.currency = 'tickets'`; older coin claims stay): 30 % of the house edge
  on the turnover asked for — 0.3 ticket per 1 B in the 12 % games, 0.15 in mines/road (a ~77 B case once = 23, like the
  owner's reference screenshots). Only paid stakes count. A ticket costs the house ≈ 0.12 B (`TICKET_VALUE`).
- Ticket cases (`cases.kind = 'tickets'`, `cases.ticket_price`; theme «Бесплатные»): «Затмение» 119 tickets (10 B coins
  68 %, 15 B coins 17 %, ≈30 / 40 / 50 B brainrots 10 / 4 / 1 %) and «Кенди» 240 (≈18 / 25 / 35 / 45 / 60 B brainrots
  35 / 30 / 20 / 10 / 5 %), hand-set chances, brainrots picked by price when the migration ran. Opened for tickets only,
  one at a time (`no_tickets`), never in battles, ×3/×5, quests or cashback (the drop has stake 0 and `meta.tickets`);
  the healer skips them. The owner also asked for «крутые брейнроты» with chance «Невозможно» inside: they are there
  (the three dearest brainrots, fixed 0 — since 2026-11-05 0.00001 = 0,001 %, a real tiny chance, so players see
  them; a prize at exactly 0 would still be hidden — showing what can't drop would mislead). Art: `scripts/blender/ticket_cases.py`
  → `public/cases/eclipse|candy.webp`. «Экономика» shows tickets handed out and what ticket cases really dropped.
- The Meowl tour (iteration 32; `src/components/Tour.tsx` — a lazy chunk —, state in `src/store/tour.ts`, Meowl in
  `Meowl.tsx` + `src/styles/meowl.css`): after the 18+ screen a new player (`users.onboarded_at` NULL; players who had
  already played were marked done by the migration) gets Meowl's offer «Пройти обучение / Пропустить»; the tour starts
  with «Бонусы» → the free case and waits until the player really opens it («Пропустить шаг» is always there and goes
  on to the case grid; «Вернуться к кейсу» if they left the page), then the case grid, the upgrader, quests and
  tickets, referrals, the profile (rank, inventory, withdrawals) and the balance «+». Each step spotlights its
  `data-tour` anchor (scrolled low into the band between the header and the bottom bar/disc/events row, Meowl on the
  bigger free side; only the bubble takes taps, so he never blocks a button), Meowl's line is typed with `sfx.type`
  while he talks; the close button is on every step. Done or
  skipped → `POST /api/onboarding`; Настройки → «Обучение с Meowl» replays it. Meowl is a voxel model from the sprite
  rendered in layers by `scripts/blender/meowl.py` (`public/meowl/*.webp`: body with a «ω» smile and blush, blink and
  talk overlays, two wings; pivots in `src/lib/meowl-layout.json`): CSS breathes, sways, flaps, blinks and moves the
  mouth (transform/opacity only, still with reduced motion).
- «Поделиться» after a win (case win card, upgrader win; `ShareWin.tsx`, `POST /api/share/win`): a prepared message
  with the brainrot's JPEG card (`public/share/brainrots/*.jpg` from `scripts/gen_share_cards.py`; uploads get
  `promo/share.jpg`) and «Играть» on the player's referral link; only the latest win of the last 15 minutes, 5 per
  10 minutes (`win_shares`).
- Owner-only «Экономика» (`economyReport`) and «Источники» (`traffic_sources`, `source_clicks`, `users.source`) in the
  admin. Источники: links `t.me/braincrashbot?start=s-<tag>`; a click counts once per player, a player belongs to the
  source only if that /start created them (within 10 min). Экономика: 7 / 30 days / all time — stars, deposits,
  withdrawals, played, what the games kept, every bonus (incl. admin gifts at catalog prices) — and the verdict: all-time
  deposits − done withdrawals − what players hold now (coins, referral balances, brainrots at catalog prices). Above
  zero = no bonus cost more than it brought.
- Anti-spam (iteration 33, `server/rateLimit.ts`): every non-GET action of a signed-in player goes through
  `rateLimit('act:<id>', ACTION_LIMIT)` in the router — 8 actions a second, then 429 `too_fast` «Не спамь — подожди
  N сек.»; player search 10 per 10 s. The counter lives in the Worker isolate's memory (cheap, no DB), so it stops
  bursts on one isolate, not a determined spread across several — the money paths keep their own row locks. `api()`
  holds the same 8/s on the client (no request is sent), and the toaster drops a toast whose text is already showing.
  Tests turn it off with `RATE_LIMIT=off` (the anti-spam test freezes `Date.now`).
- «Конфиги кейсов» (admin Кейсы, `server/caseConfigs.ts`, table `case_configs`, Worker-applied migration
  `case_configs`): «Сохранить текущий» stores every case (price, ticket price, kind, status, theme, order, mystery),
  the compositions with hand-set chances, the themes, the coin prizes and the brainrot prices as one JSONB; «Загрузить»
  first saves an automatic copy («Автокопия перед …», the last 10 are kept), then upserts it all set-based under the
  healer's advisory lock; cases newer than the config are hidden, never deleted; brainrot prices come back only with
  the checkbox (they move upgrades, withdrawals and inventories); brainrots deleted since are skipped and counted; then
  the healer runs, as after any admin save (a case that no longer fits today's prices is completed at once).
  Max 60 named configs; every save/load/delete is in `admin_log`.
- Staff are not players (iteration 33): `notStaff(col)` (`server/staff.ts`: not in `admins`, not an owner) keeps admins
  and owners out of the LIVE strip, «Топ дроп дня», player search, the admin stats (players, active, coins held) and
  «Экономика» (played, house result, holdings, admin gifts to staff). They still play everything for tests; their
  own history, profile and inventory are untouched.
- Режим стримера (Настройки, `src/store/streamer.ts`, `src/styles/streamer.css`, device-local
  `brainrotcrash:streamer`): blurs the streamer's OWN private things — balance and history, deposit/withdraw buttons
  (also stop taking taps), own stakes, the profile ID and @username — with a static blur (Слабо / Средне / Сильно) and
  «показывать под курсором» (hover un-blurs on a PC). Mark a new private element with `data-private="balance|money|
  stakes|account"`. Deliberately NOT done (the competitor's screenshot had them): trigger-word filters, hiding the case
  spin, blurring case art, hiding prices/amounts — those exist to slip gambling past TikTok/YouTube moderation in front
  of a mostly underage audience. Don't add them.
- Titles: a tap on a title icon opens a card anchored under it (`TitleBadges` in `TitleBadge.tsx`, portalled into the
  open `<dialog>` or body): picture, name, description, «Получен», «Редкость» = share of all players holding it
  (`percent` from `PERCENT_SQL` in `server/me.ts`; «Единственный в игре», «меньше чем у 1%»), «Поделиться».
- «Найти игрока» on the profile (`GET /api/players/search?q=`, `searchPlayers` in `server/players.ts`): ≥ 2 characters,
  by public ID, the exact @username or part of the Telegram name; staff never show; the answer carries only the public
  ID, name and photo (never the username) — the privacy policy says so. A result opens the public profile.
- Background music (`src/lib/bgMusic.ts`, `public/music/`): a CC0 playlist from OpenGameArt — «The Arplands»
  (LordZintick) and «Champloo Loop» (omfgdude), volume 0.28 — starts on the first tap and loops forever; its own switch
  in Настройки («Фоновая музыка», `brainrotcrash:music`, on by default); silent when the app's sounds are off, the page
  is hidden, the Snap cutscene plays or Raining Tacos is audible. New tracks must be CC0 / free for commercial use.
- Every button/tab/switch press gets a soft click + haptic (`src/lib/feedback.ts`); crash reaches x2 in 8 s.
- GitHub Pages is not an option: the app needs the server (DB, payments, webhook). Production is Cloudflare + Supabase
  (Netlify's free credits ran out).
- Local full stack: `node scripts/local-dev.mjs` (in-memory Postgres, fake bot API) applies every migration, so it
  mirrors production's catalog and cases; `SEED_ONLY=1` gives the seed lineup instead (what the e2e scripts expect). `server/api.test.ts` applies schema + seed only (skips `*_admin_snapshot.sql`):
  the owner reshapes production at will (he deleted most seed cases), the tests keep the stable seed lineup.
- Never commit the bot token or any Cloudflare/Supabase credentials; the token lives only in the Worker secret `BOT_TOKEN`.
- Achievements → titles (2026-11-07, the owner: «очень много достижений… титул, например останови ракетку на 20х —
  Космонавт»): 136 in `shared/achievements.ts` (12 groups, 5 tiers coloured by the `--tier-*` tokens, 8 secret ones
  shown as «???» until earned), each «stat ≥ goal» over numbers `server/achievements.ts#statsOf` counts in one SQL from
  the player's own history (non-demo drops + deposits, withdrawals, friends, quests, pass, giveaways, Squid, sky, the
  @BrainrotCrash nick). NO prizes — a title only. `user_achievements` + `users.ach_title` (Worker migration
  `achievements`); the tick checks everybody with a new drop since setting `ach_cursor` (≤ 300 a run) and the bot sends
  one «Новое достижение» per player (≤ 25 a run); `GET /api/achievements` also checks the viewer. Page `#/achievements`
  (menu «Достижения», profile link), «Надеть» → `POST /api/achievements/wear`; the worn title (`AchPill`) shows under the
  name in the profile and the public profile. The danger zone wipes them with the history.
- «Медиа-лига» (2026-11-07, the owner: «рейтинг, чтоб не ленились… за неактив падал… без наград»): media panel tab
  «Рейтинг» (`GET /api/media/league`, `shared/mediaLeague.ts`, `server/mediaLeague.ts`). RP from approved work only:
  video 10 + 1 per 1 000 views (≤ +30), stream 15 + 1 per 10 peak viewers (≤ +30), a friend who played 50 B = 3.
  Replayed from the events (nothing stored): from day 4 without approved content −2 %/day, from day 8 −5 %/day; friends
  add points but don't stop the cooling. Leagues Бронза 0 / Серебро 50 / Золото 150 / Алмаз 400 / Шторм 1000 fall with
  the rating. The tick (minute 7 and 37) warns once per stage at 3 / 7 / 14 idle days (`users.media_cool_stage`).
  Rating only — no rewards, by the owner's word.
- 2026-11-08 batch (the owner's competitor screenshots: «чтоб привлекало и выглядели оригинально, чтоб депали»):
  the auto-promo block moved under LIVE and became `.apromo` (Home.tsx): our mascot (`public/promo/mascot.webp`, the
  owner's red voxel guy) on a pile of our BC coins, «Осталось времени» h:mm:ss in `--promo-time` orange, a gold
  hourglass that turns over twice a minute and a parchment scroll «+N% к депозиту» (tap → deposit) — both our own
  Cycles renders (`scripts/blender/promo_props.py` → `public/promo/hourglass|scroll.webp`), the code taps to copy.
  Case themes on home are gradient pills (`.sec-pill`, tones pink/fire/violet/ocean/lime/gold in turn, `--pill-*`
  tokens, icon by the title's words). Background music is back: the first CC0 playlist (arplands + champloo, 0.28),
  started in App, «Фоновая музыка» in Настройки; «Громкость» = one master gain for every sfx (`setVolume`,
  `brainrotcrash:volume`) that the music follows. Настройки are cards (`.set-card`): Звук, Громкость, Фоновая музыка,
  Режим стримера, «Скрыть свою статистику» (`users.hide_stats`, `POST /api/privacy`: `publicName` → «И**н», no
  public ID / photo in LIVE, the top drop, giveaways, battles and the games' tops; the public profile refuses, search
  skips them), «Облегчённые эффекты» (`<html data-lite>`, `brainrotcrash:lite`, automatic on ≤ 4 cores or ≤ 3 GB:
  decor off, no backdrop blur), Листопад, «Тема оформления» Сталь / Осень / Хэллоуин (`brainrotcrash:theme`,
  applied by index.html before the first paint; Хэллоуин = Crash + `data-season="halloween"`), «Честная игра».
  «Честная игра» (`shared/fair.ts`, `server/fair.ts`, `FairSheet`, Worker migration `fair_privacy`, table
  `fair_seeds`): every case drop and upgrade roll is r = HMAC-SHA256(server seed, «client seed:nonce») first 52 bits;
  only the seed's SHA-256 is shown until the pair changes (the button, a new client seed, or after 20 games), then it
  is revealed and the sheet recomputes any game in the browser; `drops.meta.fair` = {p, n, r}. Mines/FUSE keep their
  per-round keys, crash its fixed point; battles and dice don't use the pairs. Tests force outcomes with
  `useFairOverride` (fixRandom); the pairs have their own test. Language switch NOT done (a full English copy of the
  app is a separate job).
- Max FPS (2026-11-08, the owner: «очень лагает, надо макс фпс всегда»): measured at 4× CPU throttle, every endless CSS
  loop — even transform/opacity — made Chrome recalc styles on every frame on every page, and the menu's drifting violet
  inside the clip-pathed planks tripled the idle work. Now no decoration loops: the «Max FPS» list at the end of
  `src/styles/perf.css` stops them all (garland twinkles, LIVE dot, floats, badge glints, event bobs, the menu violet —
  it stays as a still gradient, the «Бонусы» rainbow…); the apromo hourglass turns by a class twice a minute
  (`Hourglass` in Home.tsx, a 1.2 s transition). Idle home 270 → 82 ms/s of main-thread work, menu 640 → 91, style
  recalcs 0. Game motion (upgrader spin, crash flight, reels, spinners) is untouched. Never add an `infinite` animation
  for decoration; if one is needed, run it for a moment on an event.
- 2026-11-08 «neon casino» (the owner's art): every page's backdrop is the owner's picture on a fixed layer
  (`public/bg/phone.webp` portrait, `public/bg/pc.webp` from aspect 4:5 up) under a dark veil; the header logo is the
  pixel mascot + BC on transparency (`public/logo-pixel.webp`, `Logo` in Logo.tsx — rendered from the avatar script
  without its background); PC header has «Во весь экран» (`FullscreenButton` in Header.tsx: Telegram's Bot API 8.0
  fullscreen, else the browser's). Buttons/chips/tabs/switches restyled in `src/styles/brand-neon.css` (loaded last,
  `--neon-*` tokens): glossy red plates with a gold rim, dark glass with a gold edge; same places as before.
- «Brainrot Flight» (a 3D plane game on coin bets, 2026-11-09) was REMOVED the same day at the owner's word («удали его
  крч не будем его добавлять»): page, scene, models, server, routes, admin section and the three.js deps are gone; the
  Worker migration `flight` (table `flight_rounds`, setting `flight`) stays applied as history and the danger zone still
  wipes that table. Later the same day the owner took «деплой не делай сам» back: «делай всегда автодеплой» —
  finished, tested work goes to production as before.
- 2026-11-09 header / promo / support (the owner: «автопромо спиздили у другого бота — измени полностью»): the auto-promo
  is our own coupon `.apromo2` (Home.tsx, pages.css): a red stub with Sammyni Fatini (`/brainrots/sammyni-fatini.webp` —
  the owner's red voxel mascot, «наш маскот») peeking over it and a gold «+N% к депу» stamp, a perforation, the code in
  a dashed slot (tap = copy), «смена кода» h:mm:ss and a bar drained by ONE linear animation to the next code
  (`PromoBar`), then «Пополнить с +N%». The hourglass, scroll, old mascot pictures and `promo_props.py` are gone.
  Header: logo · settings (right after the logo) · balance (pushed right) · the profile as a pill with the avatar and
  the first name (only the avatar while «Пополнить» or the wallet switch needs the room) — brand-neon.css. Support is a
  slim red «Помощь» tab docked on the right edge half-way up (`.support-tab`), not the round corner button.
- «Ритуал» 2.0 (2026-11-09, the owner: «секретный рецепт, мультиплеер», then «когда соберут — попадают в открытый мир,
  испытание, лутают по своей цене, окуп рандом, макс 1.5х, только участники; скрой ритуал — я подсказками покажу»).
  HIDDEN: no menu item, no home tile — three quick taps on Sammyni in the auto-promo coupon (`secretTap` in Home.tsx) or
  `#/ritual`. Rules `shared/ritual.ts`, server `server/ritual.ts` (setting `ritual`, row-locked; config in it). The
  secret is ONE regular brainrot in the admin's price band (default 1–60 B, «нищие тоже»), that drops from an active
  paid case (any mutation counts); `slots` (default 3) different players lay it within `windowMin` (3) — nothing is
  taken while waiting. When the circle closes every brainrot BURNS (`takeItem`, a `drops` row game 'ritual' — the stake
  plays wagering down) and each owner gets a trial (`ritual_trials`, Worker migration `ritual_trials`): their brainrot's
  price × a multiplier from `RITUAL_MULTS` (0.4 26 % / 0.8 25 % / 1 22 % / 1.25 16 % / 1.5 11 % → okup 49 %, ≈ 0.89 average,
  never above ×1.5 — the owner's cap) drawn with their own «Честная игра» pair, paid AT ONCE (`payoutFor` over the
  catalog incl. mutants + change in coins). It is a stake, never free coins, so twinks can't farm it. `#/trial/<id>`
  (src/pages/Trial.tsx, v2 after the owner's «попал в игру и нихуя не поняли, сделай джойстик»): a camera follows you over a
  world bigger than the screen (VIEW 480 of 1000 units), a joystick bottom-left (or tap a spot), a gold arrow at your feet
  points to the nearest closed chest, walking onto a chest opens it, «Сундуки n/3» + the timer on top, a one-line intro
  card; one rAF loop writes transforms to the DOM. The other participants' positions are polled every second
  (`ritual_trials.pos_x/y`). Every participant is sent there by `RitualFx` (asks `/api/ritual` for `myTrial`) wherever
  they are in the app. Three chests reveal brainrot / coins / the multiplier; the page says the payout is already decided. Optional x2 luck for everybody (`luckMin`, default 15; refused under «Без окупа»), the
  `RitualFx` animation for everybody, then the circle sleeps (`cooldownMin` 30) and a new secret is drawn (unless an
  admin pinned one). Wrong brainrots open hints for everybody (0/5/15/30). «Что может выпасть» sheet: the brainrots up to ×1.5
  of the band's top (no odds). The owner asked to also list Strawberry Elephant, Skibidi Toilet, John
  Pork and Headless Horseman there «как визуал, они не падают» — REFUSED as drops (showing unreachable prizes as loot
  misleads players, same line as FUSE); they stand only as «Хранители» statues in the trial world, never in the sheet.
  Later the owner had the odds table and every «не выпадает» line removed («всё тайно»): the sheet lists only brainrots
  that really can drop, no percentages. Admin «Ивенты» → «Ритуал (скрытый)»: the secret (pin one by hand / random), price
  band, players 2–5, window, cooldown, luck minutes, wake, open/close, trials stats (staked vs paid).
- Trial v3 (2026-11-09, the owner: «по маленьким брейнам лутал, много ходил, жуткая музыка, страшный стиль»): the payout
  is split by `splitLoot` (shared/ritual.ts) into 6–8 cheap brainrots of the catalog (mutants too, never the guardians)
  + the change in coins, scattered so there are at least 6 chests (≤ `TRIAL_CHESTS` 10); the pieces + coins add up to
  exactly price × mult. World `TRIAL_WORLD` 1600, 150 s. Night look: `--trial-*` tokens, a static «flashlight» vignette
  `.tdark`, dimmed decor; music `sfx.creep()` (drone, tritone whistle, heartbeat, creaks; Web Audio) while the trial
  page is open, background music held (`bgMusic.hold`).
- «Ракета» (2026-11-09, the owner's drawing: «проект внутри ракеты», and «ракетная капсула» instead of a competitor's
  arcade cabinet in the upgrader): `main.page.rocket-hull` (App.tsx) carries the rocket's nose on top
  (`public/rocket/nose.webp`; low on the games in `COMPACT_NOSE`, so they still fit a phone) and the tail with fins and a
  flame at the bottom (`tail.webp`). The hull's red side rails were REMOVED the same evening (the owner: «убери это»,
  «очень лагает»): page-tall pseudo-elements with a shadow made scrolling janky (p95 33 → 16.8 ms at 4× throttle);
  no filters on the rocket pictures either.
  The upgrader's stake and target are `Ship`s: a short capsule whose porthole is a HOLE (holdout) — the rarity glow and
  the brainrot sit behind it (`ship__window`, centre/radius from the render's capsule.json); the stake stands on a pad
  (`capsule-pad.webp`), the target lifts off (`capsule-fly.webp`). Art: `scripts/blender/rocket_shell.py` →
  `rocket_post.py`; styles `src/styles/rocket.css` (loaded last), tokens `--rocket-*`.
- «Nova» — the current look (2026-11-10, the owner: «максимально имбовый дизайн с кастом иконками… современный, а то
  будто 2000 года… ракету убери… фулл передел»): `<html … data-ui="nova">` in index.html + `src/styles/nova.css`
  (loaded last). ONE design layer over everything before it; deleting `data-ui="nova"` brings the previous look and the
  «Тема оформления» picker back (the picker and the seasons are off while it is set). Language: an ink-dark page with
  two static brand glows and a dot grid (no picture), flat rounded cards with a hairline edge (`--nv-card`), one warm
  accent — the «crash» gradient `--nv-grad` (ember → red) — for what you press, gold only for coins, green for
  free/wins; controls in sentence-case Manrope, titles and numbers in Unbounded; no gloss, bevels, gold rims.
  Every rule sits under `:root[data-ui='nova']:not(#nv)` (the `:not(#nv)` gives an id's weight, so it beats the older
  skins whatever their selectors; their `!important` perf guards still hold) and is written nested (`postcss-nested`
  in postcss.config.js). A control restyled there must restate its states (disabled / active / selected). It
  re-points the shared tokens (surfaces, lines, text, accent, radii, the older skins' `--neon-*` / `--menu-*`), so most
  pages follow by themselves; then blocks for the header, the floating bottom dock, sheets, the menu, home, case
  cards, the upgrader's thin gauge (band 72–90 %, same `--chance`/needle frame), games' panels, PC sidebar.
  Custom icons: `src/components/Glyph.tsx` (27 duotone glyphs on a 24 px grid: a `.g-fill` shape at 20 % under 1.7 px
  strokes) — the bottom bar, the menu rows (icon chips instead of brainrot pictures) and the game tiles use them; the
  old `Icon` stays for small controls. The rocket frame around the pages is gone (nose/tail markup removed from
  App.tsx; `public/rocket/nose|tail.webp` unused); the upgrader's capsules stay. Garland hidden. Support is a small
  round button above the dock. Verified: 60 fps scrolling at 4× CPU throttle, 248 tests.
- Menu + bottom bar (2026-11-09 evening, the owner's reference): the menu planks are red (`--menu-liquid-*`,
  `--menu-blob-*` tokens; «Бонусы» red with a red/gold sheen), every stake game sits behind ONE «Игровые режимы» button
  that unfolds a 2-column grid (`GAMES` in SideMenu.tsx: Апгрейд, Краш, Мины, FUSE, Дайсы, Батлы — picture, name,
  one line; open by default on a game page); the bottom bar's upgrader button is a round red disc with a gold ring
  (rocket.css). «Бонусы» → the bonus code card is the owner's picture rebuilt (`.bnc--code2`, art cropped from it:
  `public/bonus/code-art.webp`), «Подтвердить →».
- «Админ-машина» (2026-11-09, like the game's hourly Admin Machine; `shared/adminMachine.ts`, `server/adminMachine.ts`,
  setting `admin_machine`, on by default): in the first 5 minutes of every hour the tick rolls one event of the pool
  (default x2 luck, x4 luck, Raining Tacos, FUSE and upgrader looks) and switches it on for `minutes` (20) — luck is real,
  left out while «Без окупа» runs. `catalog.adminMachine` {last, next}; `MachineFx` shows a strip of event icons stopping
  on the one that started (a reveal of the server's roll). Admin «Ивенты» → «Админ-машина»: on/off, pool, minutes,
  «Крутануть сейчас». Home tile counts down to the next roll.
- 2026-11-12 batch (the owner: «троллинг… баннер у каждого… пуш… аналитика… чистка… зима»):
  «Троллинг» (opt-in on-screen pranks from the admin) was built and REMOVED the same day: the owner wanted it without
  the player's consent («без разрешения или удали») — pranks on players who didn't agree are not done, so it is gone
  (the Worker migration `troll` stays applied as history: `users.troll_ok`, `troll_events`).
  «Друг выиграл» (`claimFriendWin` in notifications.ts, Worker migration `friend_win`): a referrer hears about a
  friend's real win ≥ 300 B and ≥ ×2 the stake within 15 min, at most once per 6 h (`users.friend_win_at|drop`).
  Owner «Партнёры и рефералы» under «Источники» (`partnerFunnel`, `GET /api/admin/partners?days=`): per referrer —
  friends, payers, deposits, withdrawals, played, what the games kept (stakes − payouts, no demo), what the partner was
  paid (ref_payouts + ref_revshare) and the result for us. Partner banners: `video/partner-banner/template.html`
  (HyperFrames, the 7-second 16:9 upgrader banner with the ElevenLabs voice «Твой лучший дроп — Brainrot Crash» and a
  card «Промокод от <ник>» + code + «+N% к депозиту» + referral case); `node scripts/render-partner-banners.mjs --nick X
  --code Y [--percent 20]` or a JSON list → `video/partner-banner/out/<CODE>.mp4` (gitignored). Winter: index.html sets
  `data-season="winter"` from 2026-11-12 (the owner: «сейчас запусти снегопад») until 15 Jan 2027 MSK, even under Nova; `WinterSnow` snows for 9 s when the app opens
  (finite, off with lite/reduced motion/the «Снегопад» switch = the leaves switch) + a frosty header rim
  (`src/styles/winter.css`). Clean-up: Tour.tsx/store/tour.ts and unused rocket nose/tail and old dial art deleted.
- Winter theme (2026-11-12, the owner: «зимний интерфейс и украшения везде… можно было переключить на обычный… у всех
  автоматически зимний»): `data-season="winter"` for everybody until 15 Jan 2027 MSK unless Настройки → «Зимняя тема» is
  off on that device (`brainrotcrash:winter` = off, `setWinterTheme` reloads). `src/styles/winter.css` (two ids beat
  Nova): the owner's art as the backdrop on every page — `public/winter/bg-phone.webp` (portrait) / `bg-pc.webp` (from
  aspect 4:5 up; the owner listed them the other way round, they are placed by their shape) under a dark veil; a light
  garland under the header (`garland.svg`); Santa hats (`hat.svg`) on `.btn--primary|--green`, the free-case «Открыть» and
  inside the corner of every case card (cards use content-visibility, which clips overflow) with a snow cap
  (`snowcap.svg`) along their top; Music: our own arrangements of public-domain carols —
  «Jingle Bells» and «We Wish You a Merry Christmas» (`scripts/music/carols.py` → `public/music/jingle-bells.mp3`,
  `we-wish.mp3`; celesta, pads, bass, sleigh bells, a room echo); the owner asked for «Last Christmas» — under copyright,
  not made. The usual playlist (`USUAL` in bgMusic.ts) plays with the theme off. Snow NEVER stops while the theme is on
  (the owner: «всегда снегопад, побольше»): three tiled flake layers (`public/winter/snow-far|mid|near.svg`) sliding one
  400px tile per loop by transform — the one endless decoration allowed, cheap (3 compositor layers, z-index 61 so it
  falls over the case opening too); lite keeps one layer, reduced motion none. The case opening wears the winter
  backdrop, a garland, a snow cap on the reel and «❄» after its title.
- «Рождественская обнова» countdown (2026-11-12, the owner's banner): `XmasCountdown` on home right before the admin machine
  tile (then the free case) until 1 Dec 2026 00:00 MSK (`XMAS_UPDATE_AT`), then gone by itself (`useReached`). The art is
  the owner's picture with its printed numbers painted out (cv2 inpaint) → `public/winter/xmas-countdown.webp` (2172×724);
  the live days/hours/minutes/seconds sit in the four boxes by percentages + container units (`src/styles/xmas.css`);
  only `Digits` re-renders each second. A tap opens the news channel (`NEWS_URL`), where the update is announced.
- «Кнопка» and «Бутылочка» (2026-11-12, the owner's reference video «два режима», «60 %, не обанкротиться»; Worker migration
  `button_bottle`). «Кнопка» (`#/button`, `shared/button.ts`, `server/button.ts`, `ButtonGame.tsx`, art
  `public/games/button-up|down.webp` from `scripts/blender/button_bottle.py`): stake 1–6 brainrots, every press holds
  with 60 % (`BUTTON_STEP_CHANCE`); after k held rungs «Забрать» pays M_k = floor2((0.92 − (1 − 0.6^k)·0.03)/0.6^k) ×
  stake as `payoutFor` (×1.51 / 2.5 / 4.15 / 6.89 / 11.47 / 19.1 / 31.82); a failed press burns the stake and pays 3 %
  of it in coins («за участие», counted INSIDE the 92 % — any strategy returns ≤ 92 %); rungs past ×50 or 25 000 B aren't
  offered (the top one cashes out by itself); presses come from a pre-committed key like mines (`button_seeds`,
  sha256("button:key:k") < 0.6); the tick closes idle rounds (`closeIdleButtons`). «Бутылочка» (`#/bottle`,
  `shared/bottle.ts`, `server/bottle.ts`, `Bottle.tsx`, `public/games/bottle.webp`): stake 1–5; `POST /api/bottle/board`
  builds 6 tiles from the catalog closest to stake × 0.3/0.5/0.75/1.1/2/6 (≤ ×10, ≤ 25 000 B; refused `no_board` when the
  catalog can't make the cheapest ≤ 0.6× and the dearest ≥ 1.5×) with chances solved to return exactly 88 % (base
  weights tilted by one λ, each ≥ 0.2 %); the board is stored (`bottle_boards`, 10 min, once) and the spin plays exactly
  it — a changed stake or price → `board_stale`; the roll is the player's «Честная игра» pair (`fairRoll`); the bottle turns
  by WAAPI and stops on the rolled tile's angle (no near-miss). Shown chances = rolled chances. `scripts/sim-button-bottle.ts`
  (npx vite-node) checks both over 1 M rounds. Neither is a HOUSE_GAME (no cashback/RevShare); pass XP 0.5 / 1; both in
  the menu's «Игровые режимы», `WhatsNew` announces them (NEWS_ID `button-bottle-2026-11`).
- Admin «% к пополнению» promo codes (2026-11-12, the owner: «в промокоде на проценты депозит»; Worker migration
  `deposit_promo_codes`): admin «Промокоды» → награда «% к депу» = `promo_codes.reward_type 'deposit'`, `reward_amount` =
  the percent (1…`MAX_DEPOSIT_CODE_PERCENT` 50). Typed in the deposit form (Stars and brainrots) → `resolveDepositPromo`
  (kind 'code'); the order keeps `star_orders|item_deposits.promo_id`; when the deposit is credited `spendDepositCode`
  claims ONE activation per player under the code's row lock (used or run out → paid without the bonus). The bonus is
  wagered with the deposit. At /code or «Бонусы» such a code answers `promo_deposit` («введи в окне пополнения»).
- Home 2 (2026-11-12, the owner: «максимально детализированный… новичкам и постоянным… клиенты рекламили сами, без
  дисбаланса»; `src/components/HomeHero.tsx`, `src/styles/home2.css` loaded after nova.css): the home page starts with
  «Старт» (`StartPath`: free case → first deposit +20 % → upgrader; shown until all three are done — from
  `stats.casesOpened|freeCaseAt`, `deposited`, `stats.upgrades`; NO reward for finishing, each step's own benefit already
  exists), then `QuickTiles` (free case with its timer / «Забрать» — the old `.free-row` under the promo is gone —,
  quests with the tickets held, bonuses), LIVE (a gold crown on the day's top drop), the promo coupon, `InviteCard`
  («Зови друзей»: the existing 15 % RevShare, friends + this week's income from `/api/referrals`, «Позвать друга»,
  «В историю», copy), the countdown, the admin machine, the channel strip (moved down), the cases. Self-marketing
  without new payouts: «В историю» = `shareStory` in telegram.ts (WebApp.shareToStory, Bot API 7.8; the link is the
  widget — Premium only — and is in the caption too) on the invite card (`summary.storyPhoto`) and next to «Поделиться»
  after a win (`/api/share/win` → `photo`). No reward for a story or a share: unverifiable, farmable.
- Motion 2 (2026-11-12, the owner: «везде красивую анимацию… имбу»; `src/styles/motion2.css` loaded last,
  `src/lib/motion.ts` `installMotion()` in main.tsx): one language — things rise into place on a soft spring and answer
  a touch at once; every animation is ONE-SHOT, transform/opacity only (the Max FPS rule holds: no loops). A page's
  first blocks arrive as a cascade (`:where(.page > * > *)`, zero specificity, so a component's own animation wins);
  blocks that mount BELOW the screen (`BLOCKS` in motion.ts: page blocks, home blocks, case cards, theme pills) wait
  with `data-rv="wait"` and rise in when scrolled to (one IntersectionObserver, a MutationObserver rescans, cascade of
  up to 5; the attribute is removed after the animation); a ripple from the finger on buttons/chips/tiles (a clipped
  `.rpl` span, so the button keeps its winter hat); the bottom bar's icon pops on the tab you land on; chips/tabs pop,
  the switch thumb springs; sheets' content and the menu rows cascade in; the crown drops onto the top drop; the
  «Старт» step's node and button arrive last. Off with reduced motion and «Облегчённые эффекты» (`data-lite`).
- «Почта» (2026-11-12, the owner: «сообщение от админа или предмет… уведомление в боте только если что-то дано… от имени
  Sammyni Fatini… одному, мульти, всем»; `shared/mail.ts`, `server/mail.ts`, Worker migration `mail`: `mail_letters` +
  one `mail` row per recipient). Admin «Выдача» → «Почта от Sammyni Fatini» (`src/pages/admin/MailAdmin.tsx`): Одному /
  Нескольким (≤ 300 @username/ID, resolved in one query, missing ones named) / Всем; title ≤ 80, text ≤ 1 500 (plain
  text, rendered as text), up to 6 gifts — coins, brainrot, case openings (case_keys), tickets, media coins, a title;
  coins/brainrot/case can be «Для демо»; per-gift caps `MAIL_GIFT_MAX`; optional «забрать до N дней»; a live preview;
  the sent list with read / taken counts and «Отозвать» (gifts not taken yet can't be taken; an untaken recalled letter
  leaves every mailbox; its broadcast stops). Gifts to everyone and «Без отыгрыша» are owners' only. Credits follow
  «Выдача»: real coins and brainrots wagered ×bonus, demo stays demo (demo coins switch an empty wallet to demo), a
  brainrot/case deleted since is paid as its snapshot price in coins. A gift is taken once: `claimed_at` under the
  row's lock, in one transaction (`claimMail`, «Забрать всё» `claimAllMail`). The bot pings ONLY for letters with
  gifts: list letters via `mail.notify_pending` (`sendMailNotices` after the response, then the tick, quiet hours
  too), a letter to everyone as a broadcast (`mail_letters.broadcast_id`). Player: the header envelope (`MailButton`,
  red edge + count while `me.mail` {unread, gifts} > 0), menu «Почта», `#/mail` (`src/pages/Mail.tsx`, `mail.css`):
  Sammyni's hero, letters (unread dot, «Подарок»), the letter sheet with a card per gift (`giftLine` +
  `giftDescription`), «Забрать», «Удалить письмо» once nothing waits. `catalog.mailAll` (the newest letter to
  everyone) makes open apps refetch the mailbox. The danger zone wipes `mail`.
- 2026-11-12 evening OUTAGE: the site answered «Не удалось загрузиться» for everybody — Cloudflare Error 1027, the
  Workers FREE plan's 100 000 requests a day (account-wide, resets 00:00 UTC = 03:00 MSK) ran out: 75k on the 11th,
  then 24k / 39k an hour from 16:00 UTC on the 12th (the evening crowd + a mail to everyone). Static pages still load
  (assets are free), every `/api/*` gets 429. The only instant fix is Workers Paid ($5/month, 10 M requests) — the
  owner's billing. Polls cut the same day: `/api/me` 5 min with the live socket (1 min without), the catalog 5 min,
  LIVE drops not polled at all while the socket is up (30 s without), the home invite card 5 min. Before adding any
  poll, count it × every open app.
- Тест-сервер (2026-11-13, the owner: «другой сервер, но связки одни — дропы живые, а деньги другие и вся эко»):
  `wrangler.test.jsonc` → Worker `safebet-test` (https://safebet-test.teonytofficial.workers.dev, placement eu-north-1),
  entry `worker/test.ts` = production's Worker + EVERY migration file (`server/testMigrations.gen.ts`, written by
  `scripts/gen-test-migrations.mjs`; `useBootstrapMigrations` in autoMigrate) so its own fresh database builds itself on
  the first request. Own database: the owner's separate Supabase account, project `gktcvtjytuoxhcfuzoys` (Stockholm),
  secret DATABASE_URL (transaction pooler); own bot (secret BOT_TOKEN). `STAGE=test` (`server/stage.ts`): testers only
  (owners, admins, setting `testers`; admin «Выдача» → «Тест-сервер: тестеры», owners add/remove), Stars/crypto/brainrot
  deposits, withdrawals, exchange and BPlus refused (`test_server`), the «ТЕСТ-СЕРВЕР» strip with «+10 000» test coins
  (`/api/test/coins`, no wagering, up to 1 M held). Shared with production, read-only, over `/api/mirror/catalog|live`
  (secret MIRROR_KEY on BOTH Workers; production answers 404 without it): the catalog tables (`MIRROR_TABLES`, copied
  by the test tick every 5 min when production's `catalog_version` moved, or «Скопировать каталог с прода сейчас»; the
  JSON goes to Postgres as text — `jsonb_populate_recordset` — so the Worker never parses it), production's LIVE strip
  and «Топ дроп дня» (cached 15 s, polled every 20 s by test apps). Same KV for uploaded pictures. Deploy:
  `npm run deploy:test`. Both Workers share the account's daily request limit.
- Request budget, day 2 (2026-11-13): 123k requests by 20:00 UTC with no spike — steady 5–10k an hour from the
  morning: the crowd outgrew the free plan. A sample of the fetches: `/api/live` + `/api/live/ticket` ≈ 33 %
  (every return to the Telegram app reconnected the socket = a ticket request + the socket + `me` read twice),
  `/api/me` ≈ 18 %, `/api/withdrawals/current`, the free-case gate, the catalog. Cut: the live ticket lives 10 min
  (`TICKET_TTL_MS`) and the app reuses it (`cachedTicket` in src/lib/live.ts, dropped when a socket never opened),
  `me` refetches on return/open only if older than 20 s (`refreshMe`), the withdrawal poll is 2 min with the socket
  (30 s without), the gate is fresh for 15 s. It saves maybe a quarter; the real fix is still Workers Paid.
- Тест-сервер mirror, lessons (2026-11-14): a Worker can't fetch another Worker of the same account over workers.dev —
  the test Worker reaches production through a service binding (`services` → PROD in wrangler.test.jsonc,
  `useProdService`). Supabase's transaction pooler dropped the connection on one ~900 KB message and on a TEMP table:
  the catalog is staged in 64 KB pieces into the plain tables `mirror_parts` → `mirror_json` (test database only),
  then upserted. The test tick (every 5 min) mirrors whenever production's `catalog_version` moved. Meme cases
  (Вась 25, Птичка 55, Верити 129, Медведь 239, Котость 449, theme «Мемные») and the partner case Гехор 89
  («Партнёры») live in `20261214100000_meme_cases_admin_snapshot.sql` — on production too since 2026-11-14 (the owner:
  «все делай прод»; in autoMigrate's MIGRATIONS, items of brainrots missing from the catalog are skipped; the tests mark
  it applied).
- «Сундуки Сэмми» (2026-11-14, the owner: «шанс норм… чтоб люди не выигрывали всегда, мы и так нищие»; Worker migration
  `liftChests` = `20261215100000_lift_chests.sql`). EARLY ACCESS: `EARLY_GAMES` in server/stage.ts — open on the test
  server and for admins; on production only once listed in the setting `games_live` (JSON array, e.g. `["chests"]`), else
  403 `game_closed`; `catalog.gamesLive` hides it from the menu's «Игровые режимы». Opened on production 2026-11-14 by
  Worker migration `20261216100000_games_live.sql` (`["chests"]`, the tests mark it applied); `WhatsNew` NEWS_ID
  `chests-meme-2026-11` announces it with the meme cases. `#/chests`, `shared/chests.ts`,
  `server/chests.ts`, `Chests.tsx`, `src/styles/games3.css`: stake 1–5 brainrots, 6 chests, 2 hide Meowl-mimics; after k
  safe ones «Забрать» pays 0.88 / P(k safe) = ×1.32 / 2.2 / 4.4 / 13.2 (88 % wherever you stop); traps = the 2 chests with
  the smallest sha256("chests:" + key + ":" + i), key committed before the stake (`chests_seeds`/`chests_runs`, like
  mines); the tick closes idle runs. Pass XP 0.5; the danger zone wipes it. Not HOUSE_GAMES.
  «Лифт» (a shared crash-like round built with it) was REMOVED the same day at the owner's word («лифта удали»): page,
  server, rules, routes, menu item and the hub's scheduled broadcasts are gone; its tables `lift_rounds|lift_bets` (same
  migration) stay as history, the danger zone still wipes `lift_bets`, and `LiveHub.alarm()` only clears a leftover
  `scheduled` key.
- «v3» look (2026-11-15, the owner's BrainrotFarm video: «ультра красиво, как у них, но свой вариант… максимально быстро…
  убери текст у демо, поставь значок»): `<html … data-v3>` in index.html + `src/styles/v3.css` (loaded last, under
  `:root[data-v3]:not(#v3a):not(#v3b):not(#v3c)` — three ids beat Nova and winter; delete the attribute to get Nova back).
  World: graphite floor, light as the material — every brainrot / chest stands in a pool of its rarity's colour; denser
  (56 px header, 14 px body); browser surfaces themed. PC: the sidebar is gone, the sections sit in the header row
  (`TopNav.tsx`: Главная · «Игры» panel of game tiles · Бонусы · Задания · Батл пасс · Розыгрыши · Рефералы · «Ещё» =
  the menu drawer; `v3On()` in Header.tsx), the live column stays left. Upgrader: the rocket capsules are replaced by lit
  stages (`Ship` in Upgrader.tsx now renders `.ustage`: light pool, floor shadow, big art; empty stake = violet chevrons,
  empty target = a dashed aim), a thick gauge band (68–92 %) green for the chance on a dark-red rest, the result as one
  word in the ring («СУПЕР!» / «МИМО» + «брейнрот твой» / «ставка сгорела»), a one-shot ray burst behind a won target.
  Shown chance = rolled chance, as always. Demo is a flask icon everywhere (`DemoIcon` / `DemoTag` in DemoTag.tsx, the
  wallet switch's knob) — no «ДЕМО» word. Speed: the deposit, settings/fair and player sheets are lazy chunks mounted on
  first open (`Later` in App.tsx, prefetched when idle), main JS −13 KB gz; two meme case pictures re-encoded.
- v3.1 (2026-11-16, the owner's second BrainrotFarm video: «топ дроп дня с анимацией… в дропе кейсов фон красиво…
  другие дизайны… свой аналог, наши цвета, не копируй»). «Топ дроп дня» = `TopDrop` in Home.tsx: a wide plate filled
  with the drop's rarity colour, our crash arrow drawn big behind the brainrot, the price chip in the corner; every 4.5 s
  it turns between «who» (photo + name) and «what» (the brainrot) — one class flip, paused while hidden; a new top drop
  lands with one flash. LIVE tiles: a spotlight cone in the rarity colour + the name under the art (`.ld__name`).
  Brainrot cards (`.bcard`, every grid: case prizes, inventory, targets) are filled with their rarity, strong at the top
  and sinking into graphite; legendary+ get a lit edge. Each game has its own colour (`data-g` on the menu's `.gmode`
  and TopNav's tiles, `--g` per route in v3.css): upgrader ember, crash space blue, mines red, button magenta, bottle
  teal, chests gold, fuse violet, dice sky, battles amber — gradient tiles with a white glyph. Case cards: the name on
  top in capitals, «N предм.» on the stage's floor. Header chip drops the kopecks from 1 000 B.
- Phone fit (2026-11-16, the owner: «с телефона экран вылетает за края», HOTFIXED ON PRODUCTION the same hour):
  `src/styles/fit.css`, loaded last for every look — `html { overflow-x: clip }`, the header row shrinks (the balance
  chip gives way, its number ellipsizes), «Пополнить» becomes «+» under 400 px, the gear hides under 350 px. Cause: a
  long balance next to «Пополнить» made the header 6–13 px wider than the phone. Checked with a Playwright sweep of 19
  pages × iPhone 13 / Galaxy S9+ / iPhone SE (scrollWidth vs clientWidth + every element past the edge).
- 2026-11-16 (the owner's BrainrotFarm upgrader screenshots: «так, но под свой; пшеницу убрать — наша марка; кружок
  сияет, как новая машина»; «звуки тапа, когда трогаешь кейс или листаешь — убери»; «тяжёлый вес, чтоб нормально
  листался»; «временно отключи у всех зимний стиль»). v3 dial: an outer rim of fine white ticks, a thick bezel in dark car
  paint (a conic paint in `.uring__track`, the reflections in `.uring__bezel` on top, a sheen crossing it once when a spin
  starts and on the result), the chance arc running inside the bezel, a perforated grille in the middle with a ring of
  hair ticks and our BC mark pressed faintly into it (`.uring__logo`, grayscale 13 %), «—» while empty. Slots: «Твой
  вклад» / «Цель» on top, our mascot Sammyni's silhouette on the stage with ember chevrons down (stake) / gold up
  (target), «Выбрать из инвентаря» / «Выбрать цель» under it. Press sounds, haptics and the ripple now fire on «click»
  (`feedback.ts`, `motion.ts`), so a finger that starts a scroll makes no sound; case cards are silent. Under v3 blocks no
  longer rise in on scroll (`installMotion` returns early) and the first screen only fades in (0.22 s) — a solid page.
  Winter is paused for everybody: `var WINTER = false` in index.html (true brings it back until 15 Jan).
- v3.2 (2026-11-16, the owner: «не точь-в-точь цвета — чёрный в оранжево-красный под наш стиль», a BrainrotFarm «Кейс за ник»
  video as the example, «свой, не копируй»). v3's base is warm now: every neutral in v3.css moved from hue 285 to an ember
  maroon (hue ~27, `--bg` oklch(0.168 0.032 27), surfaces 0.205 / 0.248 / 0.3, warm hairlines, `--tg-color` #1f100d,
  `--scrim|panel-deep|overlay-bg|reel-bg` too), the header and the dock follow; no violet anywhere (game tiles keep their
  own colours). Case page (`CasePage.tsx`): `.case-bay` wraps the strip → counts → speed → gates → open button → hint
  (`display: contents` in the older looks; desktop.css targets `.case-bay >`); under v3 it is a lit «витрина»: the strip is
  the case's prizes dearest first as big rarity plates with names, dragged by the finger (no marquee, no marker — a look
  inside, not a result), a 56 px capital open button; the case art is compact above it; «ВОЗМОЖНЫЕ ПРИЗЫ» centred.
  «Кейс за ник»: a green «Скопировать @BrainrotCrash» button and three steps (`.nick-gate__copy|__steps`). Upgrader: quick
  pick x1.5 added (8 chips in one row), a «Честная игра» shield button by the sound one, tabs «Мои · n/5 / Брейнроты /
  Желаемые» — «Желаемые» are targets starred with «В желаемые» (device-local `brainrotcrash:up-wish`, ≤ 60). BF's coin
  slider in the stake was NOT taken: stakes are brainrots only.
- v3.3 + fair upgrader (2026-11-16, the owner's two BrainrotFarm videos: «апгрейдер честный по своим шансам — поставил на
  50, сделал x2, получил 100»; asked, he chose «без комиссии»). `UPGRADE_RTP` = 1: chance = stake / target, 50 % ↔ x2.
  With no edge the upgrader pays nothing it didn't earn: out of `REVSHARE_GAMES` (case, battle only), pass XP 0
  (`PASS_XP_PER_B.upgrade`), quest tickets 0 and its quest templates removed, and its stakes no longer play wagering
  down (Worker migration `upgrade_fair` = `20261217100000_upgrade_fair.sql`: `drops_wager` skips game 'upgrade' —
  else a bonus could be «wagered» at no cost and withdrawn). Cashback / milestones / rank gifts already counted only
  HOUSE_GAMES. The consolation spin stays (once a day, ≤ 30 B, wagered). Ring (v3): a thick band, the win zone bright
  green CENTRED AT THE BOTTOM and growing to both sides with the chance (`--dial-turn: 180deg − chance/2`, turning the
  arc, its end dots `.uring__ends`, the trail and the needle together — the server's roll frame is unchanged), the rest
  bright red, white dots at the zone's ends, the pointer waits at the bottom in the zone's middle (`UpgradeRing` sets
  the rest angle chance × 180°), a glow while it spins (`.uring__glow`); the «Апгрейд» button sits right under the
  stake/target pair, then the quick picks and tools. Sound: `sfx.pegTick` — a crisp quiet click (≈ 6.5 kHz burst + a
  small glassy body, ≤ 1 per 42 ms) per 7.5° the pointer passes, measured from the reference video (~20/s, spreading
  out as it slows). Case page: `PrizeCarousel` (CasePage.tsx) steps the prizes one card every 1.8 s with the middle
  one lit (three copies, a jump back with no transition; waits while hidden, still with reduced motion); the opening
  reel under v3 has no lens or garland: the same rarity plates, a lit white frame in the middle instead of the line;
  the win card is warm. Home: «Старт» moved to «Бонусы» (top), «Зови друзей» (`InviteCard onRefs`, no stats row) to
  «Рефералы» (top).
- v3.4 (2026-11-16, the owner: «не копируем, свой стиль», «кейсы в конце падают в тайминге», «обычные звуки — качественные,
  апгрейдер и кейс не трогай», «почту — в бонусы», «баланс чётко», «кейсы на главной жирнее, движения меньше», «дроп
  крутился без остановки», «музыку тише»). Ring: the white end dots are gone (ours, not the reference's). Case opening
  fix: the result used to jump in while the reel was still 1–2 cards away — the compositor's flight started late (the
  first frame decodes 64 pictures) and a wall-clock timer ended it; `useReelSpin` now reads the animation's own
  `currentTime` and lands on `animation.finished` (a +4 s safety timer only); `UpgradeRing` reads the same clock; the
  stop jitter is ±13 px so the drop sits inside the v3 frame. UI sounds: real samples `public/sfx/*.wav` (click, cta,
  soft, tab, coin, cashout, error; 32 kHz, our own synthesis in `scripts/music/ui_sounds.py` — layered partials and a
  soft room), played by `sample()` in sound.ts for `press`/`tap`/`liquid`/`coin`/`cashout`/`error`, loaded at the first
  touch (`warmSounds`), the old synth as the fallback; the upgrader's and the reels' sounds unchanged. Background music
  `VOLUME` 0.06 (was 0.18). «Почта» left the menu and the header — a row on top of «Бонусы» (count, red edge while
  something waits). Header (v3): the balance never shrinks or ellipsizes; under 430 px the gear hides (settings stay in
  the profile). Home case cards (v3): bigger art (scale 1.12), bolder name, a solid gold price plate, no lift / settle
  animation; the «Новый» ribbon sits on the stage. Case page strip: `PrizeCarousel` runs without a stop — two copies, one
  linear CSS animation (`v3-strip-run`, 2.2 s per prize, `--run`), the one endless motion on that page, at the owner's word.
- BrainrotGo brainrots (2026-11-16, the owner: «все брейнроты, которых у нас нет, из brainrotgo — в каталог с ценами, ищи
  тщательно»): Worker migration `go_brainrots` = `20261218100000_go_brainrots.sql` adds the 60 the client's list had and
  we lacked — 39 brainrots, 7 gears (Cursed / Rainbow / Phantom / Crystal / Eclipse Slap, Crystal / Rainbow Hammer) and 14
  bases (`no_mutations`), at his prices (B 1:1), not in stock; the 39 get their 15 mutated copies at the market curve,
  443 of them with the wiki's own art. Pictures from the Steal a Brainrot wiki (pageimages / base skin icons / the
  «<Mutation> <Name>» files; a few names differ there: Spaghetti Tualetti, Mieteteira Bicicleteira, Los Sweethearts,
  S'more Serat, Sammyni Truckini, Scarino Crowino), normalised to the 480 px stage; the four gears the wiki has no art for
  are our glove / hammer recoloured. NOTE: importing `scripts/normalize_brainrots.py` runs its `main()` on the whole
  public/brainrots folder — exec it with `main()` stripped.
- v3 backdrop (2026-11-16, the owner's art: «замени фон… везде»): `body::before` in v3.css = `public/bg/v3-phone.webp`
  (portrait) / `public/bg/v3-pc.webp` (from aspect 4:5 up, the mascot on the right) under a light veil, on every page.
- No mutants in cases (2026-11-17, the owner: «во всех кейсах мутационные замени на обычные той же цены или ближе, шанс
  тот же — скоро передел мутаций»): `unmutateCases` in `server/caseSwap.ts`, once from the tick (setting `case_unmutate`,
  its value logs every swap). Each mutated case item → the closest-priced active regular brainrot the case doesn't hold;
  the case's current base chances are written down as `fixed_chance` first, so the odds don't move (luck events no longer
  scale those cases, as with any hand-set case). A floating-price case is only relabelled (chances move ≤ 0.0001 %).
  Checked on a copy of the production catalog: 90 mutant items in 45 cases → 0, every chance equal. Tests pre-set it.
- «Sky» (2026-11-17, the owner: «оранжевый поменяй на голубой… шрифты имбовые… иконки норм… зелёный в апгрейде на жёлтый…
  профиль и бонусы редизайн»): `src/styles/sky.css` (after v3.css, same three-id weight) — accent #38BDF8 (`--accent*`,
  `--nv-grad`), v3's warm neutrals moved to navy (hue 255) and its ember to blue (232) in v3.css itself; fonts Onest
  (`@fontsource-variable/onest`, body) + Unbounded (titles/numbers). Icons: Phosphor (`@phosphor-icons/react`, MIT) —
  `Glyph` = duotone, `Icon` = bold (hand paths kept only for pumpkin/road). Presses: `haptic('press')` = a soft impact on
  every button and the bottom bar (no more liquid drop). Upgrader: 5 s / 7 turns, `cubic-bezier(0.32, 0, 0.12, 1)` (short
  wind-up, long gradual stop; `spinAt` solves the same bezier for the ticks), the win zone / word / glow YELLOW (hue 92),
  light one-shot result motion (`sky-ring-win` breath, `sky-ring-lose` small shake). Case cards: no dark stage box behind
  the art. «Достижения» left the menu → a tile in the profile. Profile: hero (avatar, name, ID chip, gear), wallet with
  «Пополнить» / «Вывод», shortcut tiles (Достижения, Тикеты, Рефералы, Бонусы, Медиа/Админ), rank, a 4-cell stats grid +
  best drop; inventory cards: «Продать» + a small withdraw icon. Bonuses: every bonus case is one card (art left, words
  right, one CTA — blue when ready). The red mascot backdrop (bg/v3-*) stays.
- Sky 2 (2026-11-17 evening, the owner's Brainrot Battle / BrainrotFarm screenshots — our own versions): spin curves from a
  SPEED profile (`src/lib/spinCurve.ts`: integrated, ~90 linear keyframes for WAAPI + `at(t)` for the loop) —
  `UPGRADE_CURVE` 1.5 s wind-up from half speed / 1.5 s full speed / 3 s gradual stop (`SPIN.normal` 6 s, 10 turns), `CASE_CURVE` quick wind-up,
  a slight ease in the middle, a slow stop (useReelSpin; still ONE flight to the exact drop, no overshoot). 3D icons:
  Microsoft Fluent Emoji 3D (MIT) recoloured to a navy→sky→white ramp, 128 px WebP in `public/icons3d/<glyph>.webp`;
  `Glyph` renders them (prop `flat` keeps the Phosphor line icon — the upgrader disc). Menu game tiles: dark plates, the
  3D icon on top. Case win card remade (lit rarity stage, rarity chip, gold price plate, full-width sell). Dice are real
  CSS 3D cubes (`.cdie`, six coloured sides with a gem; one WAAPI tumble that ends with the server's colour facing the
  player; idle = blue glass). Battles: header «Кейс-батлы» + «Создать батл» unfolding the picker, «Ожидают игроков»
  (dashed empty state), «Мои» / «Недавние» as cards (chips, case art, avatars vs, winner, «Смотреть»). Quests: a pill per
  period («Каждый день» blue / «Каждую неделю» gold), one big gradient card with a 3D icon, «Задания n/m» unfolds the list
  (open by itself when a reward waits).
- Sky 3 (2026-11-17 night, the owner): Батл пасс season 2 — seasons numbered from Oct 2026 = 1 (`passSeason().number`,
  name «2 · Ноябрь»); BPlus `PASS_PLUS_RETURN` 2.5 (the owner chose «2.5× цены»): coins on every non-case level (growing
  1 / 1.4 / 1.8 by tens), case openings on every fifth (weights 5, 8 on 10/20, 24 at 30 = the best case), no tickets;
  FREE = 5 tickets every third level + 2 B every fifth + 4 B on 10/20, 6 B at 30 (no brainrots). Economics: a full BPlus
  season now gives ≈ 2.5× its price; the stakes' edge over a full pass (~600 B) no longer covers it for a player who
  completes BPlus (≈ −100…−170 B per such player, case openings cost the house 88 % of their price) — the owner's call.
  FUSE: `FUSE_OKUP_TOP` 1.2 — 77 % cheaper, 20 % x1–x1.2, 3 % x1.2–x2 (average still 88 %). The case page spins a single
  opening INSIDE the prize strip (`CaseOpening inlineHost`, `.case-strip--spin`, v3 only; several cases and «Пропустить»
  keep the overlay; the result card is the overlay). 3D icons also for tag/star/sparkle/send/crown; theme headings
  (`.sec-pill`) are centred uppercase on a lit banner with a 3D icon; the admin-machine tile and the channel strip use 3D
  icons. «Топ дроп дня» is our own card (`.tdrop`: the brainrot on a pedestal, crown kicker, name, price, who — nothing
  flips). FUSE under v3 = our Christmas voxel machine (`scripts/blender/xmas_fuse.py` → `public/fuse/xmas/machine.webp`,
  straight front view, still; one small shudder while it works); the old living house stays for older looks. Quest cards
  use our chests from the same script (`public/quests/chest-blue|gold.webp`). Українська: `src/lib/i18n.ts` + our
  dictionary `src/lib/i18n-uk.json` (no ready translation exists), a MutationObserver swaps matching text / placeholder /
  title / aria-label on the rendered page (exact key or a prefix rule); Настройки → «Язык · Мова» (`brainrotcrash:lang`,
  reloads). Main screens only; server/bot texts stay Russian. New Russian UI text that should translate → add it to the
  JSON.
- 2026-11-17 batch (the owner: «мутационные не убрал… Winter Fuse… Coming in… мины с картинками брейнов… бомба кубик…
  баттл с ботом… цены лёдовые… свои анимации»; tickets keep their name — «ненадо оставь»). `unmutateCases` now runs on
  EVERY tick while any case item is a mutant (the test server's mirror re-copies production's case_items; skipped only
  when the setting `case_unmutate` is "tests" or {off: true}). «Winter Fuse» (was Haunted Fuse everywhere): closed for
  players until 1 Dec 2026 00:00 MSK (`FUSE_OPENS_AT` in shared/fuse.ts, setting `fuse_opens_at` ms overrides it, 0 =
  open; server `fuse_soon`, staff can still play to test), the page shows «Coming in Nд hh:mm:ss» (`.fuse-soon`).
  Mines: the bomb is the owner's purple cube (`public/mines/bomb.webp`); a clear tile shows a random catalog brainrot
  picture — decoration only, the rules and payouts are unchanged. Battles «Играть с ботом» (`POST /api/battles/:id/bot`,
  creator of a waiting battle only; Worker migration `battle_bot` = `battles.vs_bot`, winner_id −1 = the bot): the bot
  rolls the same case once by the same rules — dearer takes both, equal = draw — so it pays exactly like opening the case.
  Price buttons (case cards, battle picker) are frosted ice with a one-shot shine; own one-shot animations (frost ring on
  the win card, press scale on case cards, top drop drop-in), reduced-motion guarded.
- Flat mutation multipliers (2026-11-17, the owner's list: Gold 1.11, Diamond 1.3, Rainbow 2.44, Bloodrot 2.63, Candy 2.33,
  Lava 2.19, Galaxy 2.78, Yin Yang 2.88, Radioactive 2.88, Cursed 2.79, Divine 3, Cyber 3.11, Phantom 3.24, Crystal 3.49,
  Eclipse 3.9 — «каждые брейны»): the market curve is gone; `curve` in shared/mutations.ts holds the same number three
  times and SQL `mutation_mult` is flat (Worker migration `mutation_flat`). It re-priced EVERY copy once, own prices too
  (price_manual cleared; setting `mutation_flat` marks it done, later admin prices stay), via SQL `reprice_mutants()`;
  the test server calls it after each catalog mirror (production's prices come along). × the admin's «Поправка» as before.
- Deposit mutation (2026-11-17, the owner's competitor deposit screenshots: «при пополнении указать мутацию… иксы как у них,
  без +10 %, под наши цены»): each line of a brainrot deposit has «Указать мутацию» → a 2-column grid (без мутации + 15
  mutations with icon and ×mult). Price = the deposit list price × `DEPOSIT_MUTATION_MULT` (shared/deposit.ts: Gold 1.12,
  Diamond 1.09 (the owner's later word), Candy 2.22, Lava 2.24, Rainbow 2.59, Galaxy 2.61, Bloodrot 2.61, Yin Yang 2.39, Radioactive 2.08, Cursed
  2.43, Divine 2.35, Cyber 2.37, Phantom 2.65, Crystal 3.2, Eclipse 4.1 — the reference's Garama set), then бафы on top.
  The request item carries `mutation` {id, name, mult}, its name «X [Mutation]»; the bot shows «⚠️ мутация (проверь!)»
  with the price without it. Coins are credited as before. «разделить» (count > 1) gives every piece its own line and mutation (`split`, keys `<id>#<i>`); бафы stay per brainrot.
- Test → prod case transfer (2026-11-18, the owner: «перенеси»): the test server's admin «Тест-сервер: тестеры» card has
  «Перенести кейсы и шансы на прод» (owners only, `POST /api/admin/push-cases` → `pushCasesToProd` in server/stage.ts →
  production's `POST /api/mirror/import`, MIRROR_KEY): production first saves «Автокопия перед переносом с теста» in
  «Конфиги кейсов» (`snapshotCases`), then upserts case_sections + cases and replaces each sent case's case_items
  (with fixed_chance); items whose brainrot isn't on production are skipped and counted. The automatic prod → test
  mirror is OFF since the same day (it wiped the owner's hours of test case setup); «Скопировать каталог с прода
  сейчас» still copies on purpose. `unmutateCases` is once-only again.
- «Сундуки Сэмми» closed on production again (2026-11-18, the owner: «убери на проде сэмми сундуки»): Worker migration
  `chests_off` takes "chests" out of `games_live` — hidden from the menu, new rounds `game_closed`, running ones finish;
  admins and the test server still see it.
- Case rebalance (2026-11-18, the owner: «окуп 10–15 %, остальные не окуп, брейны те же, дороже — почти ноль»): Worker
  migration `case_rebalance` (generated from production's data) sets fixed chances in every active paid case except
  floating ones and Пасхальный (no drop under its price): drops > 10× the price = 0.00001, drops above the price share
  12 % (10 % in Императорский / Старт Колор / Королевский) by 1/price, cheaper ones the rest tilted to RTP ≈ 85 %; a few
  cases with one cheap drop land lower (Скибиди/Порк/Меовл/Слон ≈ 35–43 %). Old chances: table case_items_backup_20261118.
  Second pass the same day (`case_rebalance2`, «ещё х1.5 реже, инбаланс исправь»): окуп 8 % (6.7 % in those three), freed
  share to the cheap drops; cases with < 3 drops under the price got catalog brainrots near 0.3/0.55/0.8 of it
  (Пасхальный, Скибиди, Порк, Меовл, Слон, Мутантный, Старт Колор, Призрачный, …). RTP now ≈ 57–89 %.
- PIN for staff and media (2026-11-20, the owner: «пин-код для медиек и админов… свернул — заново… 3 неверных — снять, кроме
  владельцев»; Worker migration `pin`: users.pin_hash|pin_set_at|pin_fails|pin_locked_until; `server/pin.ts`, `shared/pin.ts`,
  `PinGate.tsx` around the admin and media pages only — the owner: «когда заходил внутрь панели»). Owners, admins and media
  partners set a 4-digit PIN once (typed twice), then type it on entering the panel («Назад» leads home); the unlock token (`x-pin`, HMAC, 12 h, dies with a new PIN) lives in memory only and is dropped on
  `visibilitychange` → hidden, so a minimised mini app asks again. Admin routes and `/api/media*` refuse without it
  (`pin_setup` / `pin_required`). 3 wrong tries in a row: an admin loses the `admins` row, a media partner `media_platform`
  (PIN cleared, `admin_log` 'pin_strip', owners told in the bot); owners are never stripped — paused 15 min (`pin_locked`).
  Owners «Сбросить PIN» on the admin player card (`POST /api/admin/users/:id/pin/reset`). Tests: `PIN_CHECK=off`, own test.
  PIN extras (same day, the owner; Worker migration `pin_extra`: users.pin_ips|pin_word_hash|pin_hint): «Не спрашивать на
  этом устройстве 30 дней» (checkbox on the keypad, remembered per device; or the panel's «Настройки PIN-кода» card) = a
  device unlock `d.…` (HMAC, 30 days, dies with a new PIN) kept in localStorage `brainrotcrash:pin-device`, sent as
  `x-pin`; session unlocks are `s.…`. «Разрешённые IP» (≤ 10, `cf-connecting-ip`, «Добавить мой IP») skip the PIN.
  «Ключевое слово» + hint (optional, asked after the PIN is set, changeable in the card; stored hashed, compared without
  case/extra spaces, the hint may not contain the word): «Забыл PIN» shows the hint, the right word clears the PIN and the
  keypad asks for a new one; a wrong word counts as a wrong PIN (same 3 tries). The card sits under the unlocked panel
  (`PinSettingsCard`); `/api/pin/settings|ips|word|device` need the panel unlocked.

- 2026-11-20 lag / outage (the owner: «очень лагает»): `wrangler tail` showed a quarter to two thirds of requests
  hanging ~20 s and failing with «proxy request failed, cannot connect to the specified address» — the Worker's TCP
  connect to the Supabase pooler (aws-0-eu-west-1, 6543); Supabase and the DB itself were healthy (no waiting locks,
  slowest query ~0.5 s). `run` in worker/index.ts now gives a connection 3 s (`connectionTimeoutMillis`) and starts the
  request over with a fresh pool up to 3 times — only when the pool never connected (`NotConnected`), so nothing ran in
  the database. Diagnose next time with `npx wrangler tail safebet --format json` + the GraphQL hourly wall-time quantiles.
  The retry alone didn't help: when a connect failed, all 3 tries failed. What fixed it: `placement` in wrangler.jsonc
  switched from `{ "region": "aws:eu-west-1" }` to `{ "mode": "off" }` — the Worker now connects from the colo near the
  player instead of the placement host in Ireland (whose route to the pooler was broken). Right after: 103 requests,
  0 errors, p50 0.58 s / p90 1.8 s (was 20 s hangs, ~20 % 500s). Normal requests are a bit slower (farther from the DB);
  try putting the region back once the route recovers. 2026-11-28, after the move to the new Supabase project, placement is `aws:eu-west-1` again — set through the Cloudflare API (PATCH workers/scripts/safebet/settings, no code deploy; the owner said «на прод»): /api/me p50 409 → 194 ms, /api/catalog 295 → 132 ms, no connect errors. wrangler.jsonc still says `{ "mode": "off" }` — change it to the region before the next production deploy, or the deploy turns placement off again.

- Upgrader commission back (2026-11-21, the owner after «почему выбивают драконов»: «верни апгрейдер и так далее»): the
  no-commission week (v3.3) let zero-deposit twinks fire hundreds of 80–130 B shots at Dragon Cannelloni at 8–13 %.
  `UPGRADE_RTP` 0.8 again; the upgrader is back in `REVSHARE_GAMES`, pass XP 1 per B, quest tickets 0.15 per B and its four
  quest templates; Worker migration `upgrade_commission` puts its stakes back into `drops_wager`. The v3 ring look stays.
  Checked before: 5 days of upgrades won 3 714 vs 3 641 expected by the shown chances — luck, no bug.
- Twinks + «Правила» (2026-11-22, the owner's competitor screenshot «Создание промокодов заблокировано»: «правила… выследи
  твинков… ограничения только твинкам… автоматически»). `#/rules` (`RULES` in src/lib/legalDocs.ts, linked from Настройки
  and the block card): numbered points 1–6 (account, multi-accounts 2.1–2.4, promo codes 3.1–3.4, games, deposits,
  restrictions 6.1–6.5); not a new TERMS_VERSION. Worker migration `twinks`: `user_ips` (keyed HMAC of cf-connecting-ip,
  12 bytes, written after GET /api/me — never the address) + users.twink_of|twink_reasons|twink_at|twink_cleared.
  `detectTwinks` (server/twinks.ts, tick every 10 min at minute %10 = 3, one set-based UPDATE): pairs linked ONLY by a shared
  network (the owner: «по имени не определяй, только по айпи»): an ip hash used by 2–4 accounts in 30 days; ref / promo
  between them are recorded as context reasons (the name signal was removed the same day); the one with fewer deposits (then the newer) gets
  `twink_of` = the other. Never staff or media; sticky until an owner clears it. A twink: `createUserPromo` → 403 `twink`
  (the card in Рефералы, `GET /api/twink`); any account activating a linked account's own code → `linked_promo`. Admin
  player card «Твинки» (reasons; owners «Не твинк» / «Снова следить», `POST /api/admin/users/:id/twink`, logged).
- «Ты в сети?» (2026-11-24, the owner, straight to prod): under every open withdrawal in the admins' bot chats a button
  «📶 Ты в сети?» (`w:<id>:o`) sends the player a bot message «Ты в сети?» with «✅ Да» / «❌ Нет» (`wo:<id>:y|n`,
  `handleOnlineAnswer` in server/withdrawals.ts, only the request's owner can answer); the answer edits the player's message
  and is posted as a reply under the request in every admin chat. Nothing stored.
