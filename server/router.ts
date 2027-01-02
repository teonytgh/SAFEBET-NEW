import { TWINK_MESSAGE, clearTwink, isTwink, rememberIp, twinkInfo } from './twinks';
import { assertPin, clientIp, deviceToken, pinSettings, pinStatus, recoverPin, resetPin, setPin, setPinIps, setPinWord, verifyPin } from './pin';
import * as fair from './fair';
import { leaders } from './leaders';
import * as winter from './winter';
import { setPrivacy } from './players';
import * as league from './mediaLeague';
import { deleteCaseConfig, listCaseConfigs, loadCaseConfig, saveCaseConfig } from './caseConfigs';
import { ACTION_LIMIT, rateLimit } from './rateLimit';
import { ensureSchema } from './autoMigrate';
import { db, tx } from './db';
import { setWalletMode } from './economy';
import * as pass from './pass';
import { checkDepositPromo } from './depositPromo';
import * as admin from './admin';
import * as mail from './mail';
import * as stage from './stage';
import { resolveUser } from './users';
import * as cryptoPay from './crypto';
import * as audit from './audit';
import { authenticate, type Viewer } from './auth';
import * as mutations from './mutations';
import { packBrainrots } from '../shared/mutations';
import { allBrainrots, allCases, bumpCatalogVersion, cachedCatalog, caseSections, topDrop24h } from './catalog';
import { cancelCrash, cashOutCrash, startCrash, waitCrash } from './crash';
import { crashRoundView, waitCrashRound } from './crashRound';
import { fuseState, runFuse } from './fuse';
import * as tacos from './tacos';
import { cashoutMines, minesState, pickMines, startMines } from './mines';
import { buttonState, cashoutButton, pressButton, startButton } from './button';
import { bottleBoardFor, bottleState, spinBottle } from './bottle';
import { cashoutChests, chestsState, openChest, startChests } from './chests';
import { acceptTerms, createSource, economyReport, finishOnboarding, listSources, partnerFunnel, setPartnerCode, shareWin } from './growth';
import { claimQuest, questsState } from './quests';
import { claimRankGift, rankState } from './ranks';
import * as giveaways from './giveaways';
import { env } from './env';
import { eventsOf, getSettings } from './settings';
import { HttpError, forbidden } from './errors';
import * as bonuses from './bonuses';
import * as freeGate from './freeGate';
import * as games from './games';
import { adminRitual, getTrial, moveTrial, offerRitual, openTrialChest, ritualView, setRitual } from './ritual';
import { broadcast, liveTicket, markViewer, publicOnline } from './live';
import { buildMe } from './me';
import { wearFrame } from './streak';
import { recentDrops } from './liveDrops';
import { publicProfile, searchPlayers } from './players';
import * as battles from './battles';
import * as depositList from './depositList';
import * as deposits from './itemDeposits';
import * as referrals from './referrals';
import * as stars from './stars';
import * as withdrawals from './withdrawals';
import { serveAudio, serveUpload } from './storage';
import * as music from './music';
import * as snow from './snow';
import * as machines from './machines';
import type { Body } from './validate';
import * as sky from './sky';
import * as squid from './squid';
import * as arena from './arena';
import type { ArenaView } from '../shared/arena';
import * as mc from './mediaChannels';
import * as mcoins from './mediaCoins';
import * as mpromo from './mediaPromo';
import { claimMediaReward, mediaDemoBrainrot, mediaDemoCoins, mediaReport, setMediaLevel } from './media';

type Access = 'user' | 'admin';

interface Route {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  access: Access;
  /** Return the fresh player state alongside the result so the client can update in one round trip. */
  withMe?: boolean;
  handler: (ctx: { v: Viewer; body: Body; params: Record<string, string>; url: URL; req: Request }) => Promise<unknown>;
}

const routes: Route[] = [
  { method: 'GET', path: '/api/me', access: 'user', handler: ({ v }) => buildMe(v, { visit: true }) },
  { method: 'POST', path: '/api/frame', access: 'user', withMe: true, handler: ({ v, body }) => wearFrame(v, body) },
  { method: 'GET', path: '/api/pin', access: 'user', handler: ({ v, req }) => pinStatus(v, req.headers.get('x-pin'), clientIp(req)) },
  { method: 'POST', path: '/api/pin/device', access: 'user', handler: ({ v, req }) => deviceToken(v, req.headers.get('x-pin'), clientIp(req)) },
  { method: 'POST', path: '/api/pin/recover', access: 'user', handler: ({ v, body }) => recoverPin(v, body) },
  { method: 'GET', path: '/api/pin/settings', access: 'user', handler: ({ v, req }) => pinSettings(v, req.headers.get('x-pin'), clientIp(req)) },
  { method: 'POST', path: '/api/pin/ips', access: 'user', handler: ({ v, body, req }) => setPinIps(v, body, req.headers.get('x-pin'), clientIp(req)) },
  { method: 'POST', path: '/api/pin/word', access: 'user', handler: ({ v, body, req }) => setPinWord(v, body, req.headers.get('x-pin'), clientIp(req)) },
  { method: 'POST', path: '/api/pin/set', access: 'user', handler: ({ v, body }) => setPin(v, body) },
  { method: 'POST', path: '/api/pin/verify', access: 'user', handler: ({ v, body }) => verifyPin(v, body) },
  { method: 'GET', path: '/api/admin/music', access: 'admin', handler: () => music.library() },
  { method: 'POST', path: '/api/admin/music/select', access: 'admin', handler: ({ v, body }) => music.select(v, body) },
  { method: 'POST', path: '/api/admin/music/rename', access: 'admin', handler: ({ v, body }) => music.rename(v, body) },
  { method: 'POST', path: '/api/admin/music/off', access: 'admin', handler: ({ v, body }) => music.setOff(v, body) },
  { method: 'POST', path: '/api/admin/music/delete', access: 'admin', handler: ({ v, body }) => music.remove(v, body) },
  { method: 'POST', path: '/api/admin/snow', access: 'admin', handler: ({ v, body }) => snow.setSnow(v, body) },
  { method: 'POST', path: '/api/admin/users/:id/pin/reset', access: 'admin', handler: ({ v, params }) => resetPin(v, Number(params.id)) },
  // A pass for the live-updates WebSocket (/api/live, served by the Worker).
  { method: 'GET', path: '/api/live/ticket', access: 'user', handler: async ({ v }) => {
    // Only the Cloudflare Worker serves the socket; elsewhere (local dev) the app keeps polling.
    return { ticket: env('LIVE_UPDATES') === '1' ? liveTicket(v.id) : null };
  } },
  {
    method: 'GET',
    path: '/api/catalog',
    access: 'user',
    handler: () =>
      cachedCatalog(async () => {
        // In parallel: every await here is a round trip to the database.
        const [settings, brainrots, cases, sections, ownTop, liveNow, ritual, mailAll, prod, gamesLive, winterView, bgMusic, bgMusicOff, snowIsOn, machineList, arenaDoor] = await Promise.all([
          getSettings(), allBrainrots(), allCases(false), caseSections(), topDrop24h(), mc.liveMedia(), ritualView(db), mail.latestLetterToAll(),
          stage.isTestStage() ? stage.prodLive() : Promise.resolve(null),
          stage.liveGames(),
          winter.winterCatalog(),
          music.activeMusic(),
          music.musicOff(),
          snow.snowOn(),
          machines.machineCards(),
          arena.arenaSettings().then((s): ArenaView => ({ open: s.open })),
        ]);
        const topDrop = (prod?.topDrop as typeof ownTop | undefined) ?? ownTop;
        // Mutated copies go in short form (~1 800 rows → a few KB); the app expands them (shared/mutations.ts).
        const packed = packBrainrots(brainrots);
        return {
          brainrots: packed.brainrots,
          mutants: packed.mutants,
          cases,
          sections,
          topDrop,
          // Admin «Приём пополнений», the global announcement, the events and «Щелчок» ride with the catalog, so a
          // change reaches every open app at once. All are admin writes: they bump the catalog version and bust this
          // cache. (An event's end is a time: the app compares it with its clock.)
          depositOpen: settings.depositOpen,
          announcement: settings.announcement,
          events: eventsOf(settings),
          snap: settings.snap,
          // Admin «Музыка и снег» (2026-12-11): the track every app plays (null = built-in), «выключить у всех», snow.
          music: bgMusic,
          musicOff: bgMusicOff,
          snow: snowIsOn,
          // «Небо Meowl» while it runs (its seed draws the map and the coins in the app).
          sky: settings.sky.run,
          // «Игра Кальмара» from its start until it is settled (the invite in every open app).
          squid: settings.squid,
          // «Admin Abuse»: the 3D island's door.
          arena: arenaDoor,
          // «Анонс в игре»: every open app shows a fresh one on top.
          shout: settings.shout,
          // Media streaming right now (their linked YouTube/Twitch, checked by the tick).
          liveMedia: liveNow,
          // «Ритуал» (2026-11-09): the circle for everybody.
          ritual,
          // «Почта» (2026-11-12): the newest letter to everyone — a new one makes every open app refetch its mailbox.
          mailAll,
          // Тест-сервер (2026-11-13): the app shows the «ТЕСТ-СЕРВЕР» strip and production's LIVE.
          stage: stage.isTestStage() ? 'test' : null,
          // «Новогодний сезон» (2026-11-28): the season's dates and the Black Friday windows (look, black case, banner).
          winter: winterView,
          // Games in early access that are open on production (setting `games_live`); the test server opens them all.
          gamesLive: stage.isTestStage() ? [...stage.EARLY_GAMES] : gamesLive,
          // «Автоматы» (2027-01): the running claw machines in short form.
          machines: machineList,
        };
      }),
  },
  { method: 'GET', path: '/api/ritual', access: 'user', handler: ({ v }) => ritualView(db, v) },
  { method: 'GET', path: '/api/ritual/trial/:id', access: 'user', handler: ({ v, params }) => getTrial(v, params.id!) },
  { method: 'POST', path: '/api/ritual/trial/:id/move', access: 'user', handler: ({ v, params, body }) => moveTrial(v, params.id!, body) },
  { method: 'POST', path: '/api/ritual/trial/:id/open', access: 'user', handler: ({ v, params, body }) => openTrialChest(v, params.id!, body) },
  { method: 'POST', path: '/api/ritual/offer', access: 'user', withMe: true, handler: ({ v, body }) => offerRitual(v, body) },
  { method: 'GET', path: '/api/mail', access: 'user', handler: ({ v }) => mail.myMail(v) },
  { method: 'POST', path: '/api/mail/claim-all', access: 'user', withMe: true, handler: ({ v }) => mail.claimAllMail(v) },
  { method: 'POST', path: '/api/mail/:id/read', access: 'user', handler: ({ v, params }) => mail.readMail(v, params.id!) },
  { method: 'POST', path: '/api/mail/:id/claim', access: 'user', withMe: true, handler: ({ v, params }) => mail.claimMail(v, params.id!) },
  { method: 'DELETE', path: '/api/mail/:id', access: 'user', handler: ({ v, params }) => mail.deleteMail(v, params.id!) },
  { method: 'GET', path: '/api/history', access: 'user', handler: ({ v }) => games.history(v) },
  { method: 'GET', path: '/api/withdrawals', access: 'user', handler: ({ v }) => withdrawals.myWithdrawals(v) },
  { method: 'POST', path: '/api/withdrawals', access: 'user', withMe: true, handler: ({ v, body }) => withdrawals.createWithdrawal(v, body) },
  { method: 'GET', path: '/api/withdrawals/current', access: 'user', handler: ({ v }) => withdrawals.currentWithdrawal(v) },
  { method: 'POST', path: '/api/withdrawals/exchange', access: 'user', withMe: true, handler: ({ v, body }) => withdrawals.exchangeItems(v, body) },
  { method: 'POST', path: '/api/withdrawals/:id/cancel', access: 'user', withMe: true, handler: ({ v, params }) => withdrawals.cancelWithdrawal(v, params.id!) },
  { method: 'POST', path: '/api/shop/buy', access: 'user', withMe: true, handler: ({ v, body }) => games.buy(v, body) },
  { method: 'POST', path: '/api/inventory/sell', access: 'user', withMe: true, handler: ({ v, body }) => games.sell(v, body) },
  { method: 'POST', path: '/api/upgrade', access: 'user', withMe: true, handler: ({ v, body }) => games.upgrade(v, body) },
  { method: 'POST', path: '/api/dice', access: 'user', withMe: true, handler: ({ v, body }) => games.dice(v, body) },
  { method: 'GET', path: '/api/drops/live', access: 'user', handler: async () => (stage.isTestStage() ? ((await stage.prodLive())?.drops ?? []) : recentDrops()) },
  { method: 'POST', path: '/api/test/coins', access: 'user', withMe: true, handler: ({ v }) => {
    if (!stage.isTestStage()) throw new HttpError(404, 'not_found', 'Нет такого адреса');
    return stage.takeTestCoins(v.id);
  } },
  { method: 'GET', path: '/api/admin/testers', access: 'admin', handler: () => stage.listTesters() },
  { method: 'POST', path: '/api/admin/mirror', access: 'admin', handler: async () => {
    if (!stage.isTestStage()) throw new HttpError(404, 'not_found', 'Нет такого адреса');
    return { version: await stage.mirrorCatalog(true) };
  } },
  { method: 'POST', path: '/api/admin/push-cases', access: 'admin', handler: async ({ v }) => {
    if (!stage.isTestStage()) throw new HttpError(404, 'not_found', 'Нет такого адреса');
    if (!v.isOwner) throw forbidden('Переносят на прод только владельцы');
    const r = await stage.pushCasesToProd();
    if (!r) throw new HttpError(502, 'prod_unreachable', 'Прод не ответил — попробуй ещё раз');
    return r;
  } },
  { method: 'POST', path: '/api/admin/testers', access: 'admin', handler: async ({ v, body }) => {
    if (!stage.isTestStage()) throw new HttpError(404, 'not_found', 'Нет такого адреса');
    if (!v.isOwner) throw forbidden('Тестеров добавляют только владельцы');
    const user = await resolveUser(body.user, { createById: true });
    return stage.setTester(Number(user.id), body.on !== false);
  } },
  { method: 'GET', path: '/api/online', access: 'user', handler: () => publicOnline() },
  { method: 'GET', path: '/api/machines', access: 'user', handler: () => machines.machinesState() },
  { method: 'GET', path: '/api/machines/pools/:id', access: 'user', handler: ({ v, params }) => machines.machineProof(v, params.id!) },
  { method: 'POST', path: '/api/machines/pull', access: 'user', withMe: true, handler: ({ v, body }) => machines.pullMachine(v, body) },
  { method: 'GET', path: '/api/admin/machines', access: 'admin', handler: ({ v }) => machines.adminMachines(v) },
  { method: 'POST', path: '/api/admin/machines/:id', access: 'admin', handler: ({ v, params, body }) => machines.setMachine(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/machines/:id/refill', access: 'admin', handler: ({ v, params }) => machines.refillMachine(v, params.id!) },
  { method: 'POST', path: '/api/case/open', access: 'user', withMe: true, handler: ({ v, body }) => games.openCase(v, body) },
  { method: 'GET', path: '/api/case/opened/:requestId', access: 'user', withMe: true, handler: ({ v, params }) => games.openedCase(v, params.requestId!) },
  { method: 'POST', path: '/api/crash/start', access: 'user', withMe: true, handler: ({ v, body }) => startCrash(v, body) },
  { method: 'POST', path: '/api/crash/wait', access: 'user', withMe: true, handler: ({ v, body }) => waitCrash(v, body) },
  { method: 'POST', path: '/api/crash/cashout', access: 'user', withMe: true, handler: ({ v, body }) => cashOutCrash(v, body) },
  { method: 'POST', path: '/api/crash/cancel', access: 'user', withMe: true, handler: ({ v, body }) => cancelCrash(v, body) },
  { method: 'GET', path: '/api/crash/round', access: 'user', handler: ({ v, url }) => (url.searchParams.get('wait') ? waitCrashRound(v.id) : crashRoundView(v.id)) },
  { method: 'GET', path: '/api/tacos', access: 'user', handler: ({ v }) => tacos.tacosState(v) },
  { method: 'POST', path: '/api/tacos/catch', access: 'user', withMe: true, handler: ({ v }) => tacos.catchTaco(v) },
  { method: 'POST', path: '/api/arena/ticket', access: 'user', handler: ({ v }) => arena.arenaTicket(v) },
  { method: 'GET', path: '/api/squid', access: 'user', handler: ({ v }) => squid.squidState(v) },
  { method: 'GET', path: '/api/squid/mine', access: 'user', handler: ({ v }) => squid.squidMine(v) },
  { method: 'POST', path: '/api/squid/settle', access: 'user', handler: () => squid.settleSquid() },
  { method: 'GET', path: '/api/sky', access: 'user', handler: ({ v }) => sky.skyState(v) },
  { method: 'POST', path: '/api/sky/join', access: 'user', handler: ({ v }) => sky.joinSky(v) },
  { method: 'GET', path: '/api/sky/ticket', access: 'user', handler: ({ v }) => sky.skyTicket(v) },
  { method: 'POST', path: '/api/sky/pick', access: 'user', handler: ({ v, body }) => sky.skyPick(v, body) },
  { method: 'GET', path: '/api/fuse', access: 'user', handler: ({ v }) => fuseState(v) },
  { method: 'POST', path: '/api/fuse', access: 'user', withMe: true, handler: ({ v, body }) => runFuse(v, body) },
  { method: 'POST', path: '/api/legal/accept', access: 'user', withMe: true, handler: ({ v, body }) => acceptTerms(v, body) },
  { method: 'POST', path: '/api/onboarding', access: 'user', withMe: true, handler: ({ v }) => finishOnboarding(v) },
  { method: 'GET', path: '/api/ranks', access: 'user', handler: ({ v }) => rankState(v) },
  { method: 'POST', path: '/api/ranks/:level/claim', access: 'user', withMe: true, handler: ({ v, params }) => claimRankGift(v, params.level) },
  { method: 'GET', path: '/api/quests', access: 'user', handler: ({ v }) => questsState(v) },
  { method: 'GET', path: '/api/winter', access: 'user', handler: ({ v }) => winter.winterState(v) },
  { method: 'POST', path: '/api/winter/streak', access: 'user', withMe: true, handler: ({ v, body }) => winter.claimStreak(v, body) },
  { method: 'POST', path: '/api/winter/cells/:day', access: 'user', withMe: true, handler: ({ v, params }) => winter.openCell(v, params.day!) },
  { method: 'POST', path: '/api/winter/shop', access: 'user', withMe: true, handler: ({ v, body }) => winter.buy(v, body) },
  { method: 'GET', path: '/api/admin/winter', access: 'admin', handler: ({ v }) => winter.adminWinter(v) },
  { method: 'POST', path: '/api/admin/winter', access: 'admin', handler: ({ v, body }) => winter.setWinter(v, body) },
  { method: 'GET', path: '/api/leaders', access: 'user', handler: ({ v }) => leaders(v) },
  { method: 'GET', path: '/api/fair', access: 'user', handler: ({ v }) => fair.fairState(v) },
  { method: 'POST', path: '/api/fair/rotate', access: 'user', handler: ({ v, body }) => fair.rotateFair(v, body) },
  { method: 'POST', path: '/api/privacy', access: 'user', withMe: true, handler: ({ v, body }) => setPrivacy(v, body) },
  { method: 'POST', path: '/api/quests/:id/claim', access: 'user', withMe: true, handler: ({ v, params }) => claimQuest(v, params.id!) },
  { method: 'POST', path: '/api/share/win', access: 'user', handler: ({ v }) => shareWin(v) },
  { method: 'GET', path: '/api/mines', access: 'user', handler: ({ v }) => minesState(v) },
  { method: 'POST', path: '/api/mines/start', access: 'user', withMe: true, handler: ({ v, body }) => startMines(v, body) },
  { method: 'POST', path: '/api/mines/pick', access: 'user', withMe: true, handler: ({ v, body }) => pickMines(v, body) },
  { method: 'POST', path: '/api/mines/cashout', access: 'user', withMe: true, handler: ({ v }) => cashoutMines(v) },
  { method: 'GET', path: '/api/button', access: 'user', handler: ({ v }) => buttonState(v) },
  { method: 'POST', path: '/api/button/start', access: 'user', withMe: true, handler: ({ v, body }) => startButton(v, body) },
  { method: 'POST', path: '/api/button/press', access: 'user', withMe: true, handler: ({ v }) => pressButton(v) },
  { method: 'POST', path: '/api/button/cashout', access: 'user', withMe: true, handler: ({ v }) => cashoutButton(v) },
  { method: 'GET', path: '/api/chests', access: 'user', handler: ({ v }) => chestsState(v) },
  { method: 'POST', path: '/api/chests/start', access: 'user', withMe: true, handler: ({ v, body }) => startChests(v, body) },
  { method: 'POST', path: '/api/chests/open', access: 'user', withMe: true, handler: ({ v, body }) => openChest(v, body) },
  { method: 'POST', path: '/api/chests/cashout', access: 'user', withMe: true, handler: ({ v }) => cashoutChests(v) },
  { method: 'GET', path: '/api/bottle', access: 'user', handler: ({ v }) => bottleState(v) },
  { method: 'POST', path: '/api/bottle/board', access: 'user', handler: ({ v, body }) => bottleBoardFor(v, body) },
  { method: 'POST', path: '/api/bottle/spin', access: 'user', withMe: true, handler: ({ v, body }) => spinBottle(v, body) },
  { method: 'GET', path: '/api/giveaways', access: 'user', handler: () => giveaways.listGiveaways() },
  { method: 'GET', path: '/api/giveaways/:id', access: 'user', handler: ({ v, params }) => giveaways.giveawayDetail(v, params.id!) },
  { method: 'POST', path: '/api/giveaways/:id/join', access: 'user', handler: ({ v, params }) => giveaways.joinGiveaway(v, params.id!) },
  { method: 'POST', path: '/api/promo', access: 'user', withMe: true, handler: ({ v, body }) => games.activatePromo(v, body) },
  { method: 'POST', path: '/api/stars/invoice', access: 'user', handler: ({ v, body }) => stars.createInvoice(v, body) },
  {
    method: 'GET',
    path: '/api/deposit-promo',
    access: 'user',
    handler: ({ v, url }) => checkDepositPromo(v.id, url.searchParams.get('code'), url.searchParams.get('via')),
  },
  { method: 'GET', path: '/api/stars/orders/:id', access: 'user', handler: ({ v, params }) => stars.orderStatus(v, params.id!) },
  // Crypto deposits through @CryptoBot (iteration 38).
  { method: 'GET', path: '/api/crypto', access: 'user', handler: () => cryptoPay.cryptoInfo() },
  { method: 'POST', path: '/api/crypto/invoice', access: 'user', handler: ({ v, body }) => cryptoPay.createCryptoInvoice(v, body) },
  { method: 'GET', path: '/api/crypto/orders/:id', access: 'user', handler: ({ v, params }) => cryptoPay.cryptoOrderStatus(v, params.id!) },
  // Before /:publicId: «search» would match it too.
  { method: 'GET', path: '/api/players/search', access: 'user', handler: ({ v, url }) => searchPlayers(v, url.searchParams.get('q')) },
  { method: 'GET', path: '/api/players/:publicId', access: 'user', handler: ({ params }) => publicProfile(params.publicId!) },
  { method: 'POST', path: '/api/item-deposits', access: 'user', handler: ({ v, body }) => deposits.createItemDeposit(v, body) },
  { method: 'GET', path: '/api/item-deposits/current', access: 'user', handler: ({ v }) => deposits.currentItemDeposit(v) },
  { method: 'GET', path: '/api/item-deposits/catalog', access: 'user', handler: () => depositList.depositCatalog() },
  {
    method: 'POST',
    path: '/api/wallet',
    access: 'user',
    withMe: true,
    handler: async ({ v, body }) => {
      await ensureSchema();
      const mode = body.mode === 'demo' ? 'demo' : 'real';
      await tx((c) => setWalletMode(c, v.id, mode));
      return { mode };
    },
  },
  { method: 'GET', path: '/api/media', access: 'user', handler: ({ v }) => mediaReport(v) },
  { method: 'GET', path: '/api/media/league', access: 'user', handler: ({ v }) => league.mediaLeague(v) },
  { method: 'POST', path: '/api/media/channels', access: 'user', handler: ({ v, body }) => mc.linkChannel(v, body) },
  { method: 'POST', path: '/api/media/channels/:id/verify', access: 'user', handler: ({ v, params }) => mc.verifyChannel(v, params.id!) },
  { method: 'DELETE', path: '/api/media/channels/:id', access: 'user', handler: ({ v, params }) => mc.unlinkChannel(v, params.id!) },
  { method: 'POST', path: '/api/media/videos', access: 'user', handler: ({ v, body }) => mc.submitVideo(v, body) },
  { method: 'POST', path: '/api/media/cashout', access: 'user', withMe: true, handler: ({ v }) => mcoins.cashoutMediaCoins(v) },
  { method: 'GET', path: '/api/media/merchant', access: 'user', handler: ({ v }) => mcoins.merchantItems(v) },
  { method: 'POST', path: '/api/media/merchant/buy', access: 'user', withMe: true, handler: ({ v, body }) => mcoins.buyMerchant(v, body) },
  { method: 'POST', path: '/api/media/promo-request', access: 'user', handler: ({ v, body }) => mpromo.requestMediaPromo(v, body) },
  { method: 'POST', path: '/api/media/claim', access: 'user', withMe: true, handler: ({ v, body }) => claimMediaReward(v, body) },
  { method: 'POST', path: '/api/media/demo-coins', access: 'user', withMe: true, handler: ({ v, body }) => mediaDemoCoins(v, body) },
  { method: 'POST', path: '/api/media/demo-brainrot', access: 'user', withMe: true, handler: ({ v, body }) => mediaDemoBrainrot(v, body) },
  { method: 'GET', path: '/api/item-deposits/mods', access: 'user', handler: () => depositList.depositMods() },
  { method: 'GET', path: '/api/bonuses', access: 'user', handler: ({ v }) => bonuses.bonusSummary(v) },
  { method: 'POST', path: '/api/bonuses/cashback', access: 'user', withMe: true, handler: ({ v }) => bonuses.claimCashback(v) },
  { method: 'POST', path: '/api/consolations/:id/open', access: 'user', withMe: true, handler: ({ v, params }) => bonuses.openConsolation(v, params.id!) },
  { method: 'GET', path: '/api/referrals', access: 'user', handler: ({ v }) => referrals.referralSummary(v) },
  { method: 'GET', path: '/api/referrals/friends', access: 'user', handler: ({ v }) => referrals.referralFriends(v) },
  { method: 'POST', path: '/api/referrals/transfer', access: 'user', withMe: true, handler: ({ v }) => referrals.transferRefBalance(v) },
  { method: 'GET', path: '/api/twink', access: 'user', handler: async ({ v }) => ({ twink: await isTwink(v.id), message: TWINK_MESSAGE }) },
  { method: 'GET', path: '/api/admin/users/:id/twink', access: 'admin', handler: ({ params }) => twinkInfo(Number(params.id)) },
  { method: 'POST', path: '/api/admin/users/:id/twink', access: 'admin', handler: ({ v, params, body }) => clearTwink(v, Number(params.id), body.cleared !== false) },
  { method: 'GET', path: '/api/referrals/promos', access: 'user', handler: ({ v }) => referrals.userPromos(v) },
  { method: 'POST', path: '/api/referrals/promos', access: 'user', withMe: true, handler: ({ v, body }) => referrals.createUserPromo(v, body) },
  { method: 'DELETE', path: '/api/referrals/promos/:id', access: 'user', withMe: true, handler: ({ v, params }) => referrals.deleteUserPromo(v, params.id!) },
  { method: 'GET', path: '/api/free-case/gate', access: 'user', handler: ({ v }) => freeGate.freeGateState(v) },
  { method: 'POST', path: '/api/free-case/share', access: 'user', handler: ({ v }) => freeGate.prepareShare(v) },
  { method: 'POST', path: '/api/free-case/share/confirm', access: 'user', handler: ({ v, body }) => freeGate.confirmShare(v, body) },
  { method: 'POST', path: '/api/item-deposits/:id/cancel', access: 'user', handler: ({ v, params }) => deposits.cancelItemDeposit(v, params.id!) },
  { method: 'GET', path: '/api/battles', access: 'user', handler: ({ v }) => battles.listBattles(v) },
  { method: 'POST', path: '/api/battles', access: 'user', withMe: true, handler: ({ v, body }) => battles.createBattle(v, body) },
  { method: 'GET', path: '/api/battles/:id', access: 'user', handler: ({ v, params }) => battles.getBattle(v, params.id!) },
  { method: 'POST', path: '/api/battles/:id/join', access: 'user', withMe: true, handler: ({ v, params }) => battles.joinBattle(v, params.id!) },
  { method: 'POST', path: '/api/battles/:id/bot', access: 'user', withMe: true, handler: ({ v, params }) => battles.playBot(v, params.id!) },
  { method: 'POST', path: '/api/battles/:id/cancel', access: 'user', withMe: true, handler: ({ v, params }) => battles.cancelBattle(v, params.id!) },

  { method: 'GET', path: '/api/admin/stats', access: 'admin', handler: () => admin.stats() },
  { method: 'GET', path: '/api/admin/whois', access: 'admin', handler: ({ url }) => admin.whois(url.searchParams.get('ids')) },
  { method: 'GET', path: '/api/admin/users', access: 'admin', handler: ({ url }) => admin.searchUsers(url.searchParams.get('q')) },
  { method: 'GET', path: '/api/admin/users/:id', access: 'admin', handler: ({ params }) => admin.userDetail(params.id!) },
  { method: 'GET', path: '/api/admin/users/:id/audit', access: 'admin', handler: ({ v, params }) => audit.playerAudit(v, params.id!) },
  { method: 'POST', path: '/api/admin/give', access: 'admin', handler: ({ v, body }) => admin.give(v, body) },
  { method: 'GET', path: '/api/admin/mail', access: 'admin', handler: () => mail.adminLetters() },
  { method: 'POST', path: '/api/admin/mail', access: 'admin', handler: ({ v, body }) => mail.sendMail(v, body) },
  { method: 'POST', path: '/api/admin/mail/:id/recall', access: 'admin', handler: ({ v, params }) => mail.recallLetter(v, params.id!) },
  { method: 'POST', path: '/api/admin/users/:id/ref-code', access: 'admin', handler: ({ v, params, body }) => setPartnerCode(v, params.id!, body) },
  { method: 'GET', path: '/api/pass', access: 'user', handler: ({ v }) => pass.passState(v) },
  { method: 'POST', path: '/api/pass/claim', access: 'user', withMe: true, handler: ({ v, body }) => pass.claimPass(v, body) },
  { method: 'POST', path: '/api/pass/buy', access: 'user', handler: ({ v }) => pass.buyPlus(v) },
  { method: 'GET', path: '/api/pass/orders/:id', access: 'user', handler: ({ v, params }) => pass.passOrderStatus(v, params.id!) },
  { method: 'POST', path: '/api/admin/shout', access: 'admin', handler: ({ v, body }) => admin.shout(v, body) },
  { method: 'GET', path: '/api/admin/ritual', access: 'admin', handler: () => adminRitual() },
  { method: 'POST', path: '/api/admin/ritual', access: 'admin', handler: ({ v, body }) => setRitual(v, body) },
  { method: 'POST', path: '/api/admin/okup-cut', access: 'admin', handler: ({ v, body }) => admin.setOkupCut(v, body) },
  { method: 'POST', path: '/api/admin/top-drop/reset', access: 'admin', handler: ({ v }) => admin.resetTopDrop(v) },
  { method: 'POST', path: '/api/admin/immortal', access: 'admin', handler: ({ v, body }) => admin.setImmortal(v, body) },
  { method: 'POST', path: '/api/admin/users/:id/wager/clear', access: 'admin', handler: ({ v, params }) => admin.clearWager(v, params.id!) },
  { method: 'POST', path: '/api/admin/users/:id/demo/clear', access: 'admin', handler: ({ v, params }) => admin.clearDemoCoins(v, params.id!) },
  { method: 'GET', path: '/api/admin/economy', access: 'admin', handler: ({ v }) => economyReport(v) },
  { method: 'GET', path: '/api/admin/sources', access: 'admin', handler: ({ v }) => listSources(v) },
  { method: 'GET', path: '/api/admin/partners', access: 'admin', handler: ({ v, url }) => partnerFunnel(v, Number(url.searchParams.get('days')) || null) },
  { method: 'POST', path: '/api/admin/sources', access: 'admin', handler: ({ v, body }) => createSource(v, body) },
  { method: 'POST', path: '/api/admin/take', access: 'admin', handler: ({ v, body }) => admin.take(v, body) },
  { method: 'POST', path: '/api/admin/punish', access: 'admin', handler: ({ v, body }) => admin.punish(v, body) },
  { method: 'GET', path: '/api/admin/punishments', access: 'admin', handler: () => admin.punishments() },
  { method: 'POST', path: '/api/admin/punishments/:id/revoke', access: 'admin', handler: ({ v, params }) => admin.revokePunishment(v, params.id!) },
  { method: 'GET', path: '/api/admin/promos', access: 'admin', handler: () => admin.promos() },
  { method: 'POST', path: '/api/admin/promos', access: 'admin', handler: ({ v, body }) => admin.createPromo(v, body) },
  { method: 'DELETE', path: '/api/admin/promos/:id', access: 'admin', handler: ({ v, params }) => admin.deletePromo(v, params.id!) },
  { method: 'GET', path: '/api/admin/media/promos', access: 'admin', handler: ({ v }) => mpromo.adminPromoRequests(v) },
  { method: 'POST', path: '/api/admin/media/promos/:id', access: 'admin', handler: ({ v, params, body }) => mpromo.adminPromoRequestAction(v, params.id!, body) },
  { method: 'GET', path: '/api/admin/media/merchant/configs', access: 'admin', handler: ({ v }) => mcoins.adminMerchantConfigs(v) },
  { method: 'POST', path: '/api/admin/media/merchant/configs', access: 'admin', handler: ({ v, body }) => mcoins.adminMerchantConfigSave(v, body) },
  { method: 'POST', path: '/api/admin/media/merchant/configs/:id/load', access: 'admin', handler: ({ v, params }) => mcoins.adminMerchantConfigLoad(v, params.id!) },
  { method: 'DELETE', path: '/api/admin/media/merchant/configs/:id', access: 'admin', handler: ({ v, params }) => mcoins.adminMerchantConfigDelete(v, params.id!) },
  { method: 'POST', path: '/api/admin/media/merchant/hide', access: 'admin', handler: ({ v, body }) => mcoins.adminMerchantHide(v, body) },
  { method: 'GET', path: '/api/admin/media/merchant', access: 'admin', handler: ({ v }) => mcoins.adminMerchant(v) },
  { method: 'POST', path: '/api/admin/media/merchant', access: 'admin', handler: ({ v, body }) => mcoins.adminMerchantSave(v, body) },
  { method: 'DELETE', path: '/api/admin/media/merchant/:id', access: 'admin', handler: ({ v, params }) => mcoins.adminMerchantRemove(v, params.id!) },
  { method: 'POST', path: '/api/admin/media/:id/coins', access: 'admin', handler: ({ v, params, body }) => mcoins.adminMediaCoins(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/media/chat', access: 'admin', handler: ({ v, body }) => mcoins.adminSetMediaChat(v, body) },
  { method: 'GET', path: '/api/admin/media/extra', access: 'admin', handler: async () => ({ coins: await mcoins.mediaCoinBalances(), chat: await mcoins.mediaChatLink() }) },
  { method: 'GET', path: '/api/admin/media/channels', access: 'admin', handler: () => mc.adminMediaChannels() },
  { method: 'POST', path: '/api/admin/media/channels/:id', access: 'admin', handler: ({ v, params, body }) => mc.adminChannelAction(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/media/videos/:id', access: 'admin', handler: ({ v, params, body }) => mc.adminVideoAction(v, params.id!, body) },
  { method: 'GET', path: '/api/admin/media', access: 'admin', handler: () => admin.mediaList() },
  { method: 'POST', path: '/api/admin/media', access: 'admin', handler: ({ v, body }) => admin.setMedia(v, body) },
  { method: 'POST', path: '/api/admin/media/:id/level', access: 'admin', handler: ({ v, params, body }) => setMediaLevel(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/media/:id', access: 'admin', handler: ({ v, params }) => admin.removeMedia(v, params.id!) },
  { method: 'GET', path: '/api/admin/settings', access: 'admin', handler: () => admin.readSettings() },
  { method: 'GET', path: '/api/admin/sky', access: 'admin', handler: () => sky.adminSky() },
  { method: 'GET', path: '/api/admin/arena', access: 'admin', handler: ({ v }) => arena.adminArena(v) },
  { method: 'POST', path: '/api/admin/arena/open', access: 'admin', handler: ({ v, body }) => arena.adminArenaOpen(v, body) },
  { method: 'POST', path: '/api/admin/arena/host', access: 'admin', handler: ({ v, body }) => arena.adminArenaHost(v, body) },
  { method: 'POST', path: '/api/admin/arena/unban/:id', access: 'admin', handler: ({ v, params }) => arena.adminArenaUnban(v, params.id!) },
  { method: 'GET', path: '/api/admin/squid', access: 'admin', handler: () => squid.adminSquid() },
  { method: 'POST', path: '/api/admin/squid/start', access: 'admin', handler: ({ v, body }) => squid.adminSquidStart(v, body) },
  { method: 'POST', path: '/api/admin/squid/cancel', access: 'admin', handler: ({ v }) => squid.adminSquidCancel(v) },
  { method: 'POST', path: '/api/admin/sky/start', access: 'admin', handler: ({ v, body }) => sky.adminSkyStart(v, body) },
  { method: 'POST', path: '/api/admin/sky/config', access: 'admin', handler: ({ v, body }) => sky.adminSkyConfig(v, body) },
  { method: 'POST', path: '/api/admin/sky/stop', access: 'admin', handler: ({ v }) => sky.adminSkyStop(v) },
  { method: 'POST', path: '/api/admin/sky/eggs', access: 'admin', handler: ({ v, body }) => sky.adminSkyEggs(v, body) },
  { method: 'POST', path: '/api/admin/settings', access: 'admin', handler: ({ v, body }) => admin.updateSettings(v, body) },
  { method: 'GET', path: '/api/admin/brainrots', access: 'admin', handler: () => admin.adminBrainrots() },
  { method: 'POST', path: '/api/admin/brainrots', access: 'admin', handler: ({ v, body }) => admin.createBrainrot(v, body) },
  { method: 'PATCH', path: '/api/admin/brainrots/:id', access: 'admin', handler: ({ v, params, body }) => admin.updateBrainrot(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/brainrots/:id', access: 'admin', handler: ({ v, params }) => admin.deleteBrainrot(v, params.id!) },
  { method: 'GET', path: '/api/admin/mutations', access: 'admin', handler: () => mutations.adminMutations() },
  { method: 'POST', path: '/api/admin/mutations/fill', access: 'admin', handler: ({ v }) => mutations.fillMutants(v) },
  { method: 'GET', path: '/api/admin/mutations/:id', access: 'admin', handler: ({ params }) => mutations.adminMutants(params.id!) },
  { method: 'POST', path: '/api/admin/mutations/:id/power', access: 'admin', handler: ({ v, params, body }) => mutations.setMutationPower(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/upload', access: 'admin', handler: ({ v, body }) => admin.upload(v, body) },
  { method: 'GET', path: '/api/admin/titles', access: 'admin', handler: () => admin.titles() },
  { method: 'POST', path: '/api/admin/titles', access: 'admin', handler: ({ v, body }) => admin.createTitle(v, body) },
  { method: 'PATCH', path: '/api/admin/titles/:id', access: 'admin', handler: ({ v, params, body }) => admin.updateTitle(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/titles/:id', access: 'admin', handler: ({ v, params }) => admin.deleteTitle(v, params.id!) },
  { method: 'GET', path: '/api/admin/titles/:id/holders', access: 'admin', handler: ({ params }) => admin.titleHolders(params.id!) },
  { method: 'POST', path: '/api/admin/titles/:id/grant', access: 'admin', handler: ({ v, params, body }) => admin.grantTitle(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/titles/:id/revoke', access: 'admin', handler: ({ v, params, body }) => admin.revokeTitle(v, params.id!, body) },
  { method: 'GET', path: '/api/admin/cases', access: 'admin', handler: () => admin.adminCases() },
  { method: 'POST', path: '/api/admin/cases', access: 'admin', handler: ({ v, body }) => admin.createCase(v, body) },
  { method: 'PATCH', path: '/api/admin/cases/:id', access: 'admin', handler: ({ v, params, body }) => admin.updateCase(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/cases/:id', access: 'admin', handler: ({ v, params }) => admin.deleteCase(v, params.id!) },
  { method: 'POST', path: '/api/admin/cases/:id/recompose', access: 'admin', handler: ({ v, params }) => admin.recomposeCase(v, params.id!) },
  { method: 'GET', path: '/api/admin/case-configs', access: 'admin', handler: () => listCaseConfigs() },
  { method: 'POST', path: '/api/admin/case-configs', access: 'admin', handler: ({ v, body }) => saveCaseConfig(v, body) },
  { method: 'POST', path: '/api/admin/case-configs/:id/load', access: 'admin', handler: ({ v, params, body }) => loadCaseConfig(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/case-configs/:id', access: 'admin', handler: ({ v, params }) => deleteCaseConfig(v, params.id!) },
  { method: 'GET', path: '/api/admin/sections', access: 'admin', handler: () => admin.adminSections() },
  { method: 'POST', path: '/api/admin/sections', access: 'admin', handler: ({ v, body }) => admin.createSection(v, body) },
  { method: 'PATCH', path: '/api/admin/sections/:id', access: 'admin', handler: ({ v, params, body }) => admin.updateSection(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/sections/:id', access: 'admin', handler: ({ v, params }) => admin.deleteSection(v, params.id!) },
  { method: 'GET', path: '/api/admin/withdrawals', access: 'admin', handler: ({ url }) => withdrawals.adminWithdrawals(url.searchParams.get('status')) },
  { method: 'POST', path: '/api/admin/withdrawals/:id', access: 'admin', handler: ({ v, params, body }) => withdrawals.adminWithdrawalAction(v, params.id!, body) },
  { method: 'GET', path: '/api/admin/admins', access: 'admin', handler: () => admin.admins() },
  { method: 'POST', path: '/api/admin/admins', access: 'admin', handler: ({ v, body }) => admin.addAdmin(v, body) },
  { method: 'DELETE', path: '/api/admin/admins/:id', access: 'admin', handler: ({ v, params }) => admin.removeAdmin(v, params.id!) },
  { method: 'GET', path: '/api/admin/logs', access: 'admin', handler: () => admin.logs() },
  { method: 'GET', path: '/api/admin/payments', access: 'admin', handler: () => stars.adminPayments() },
  { method: 'GET', path: '/api/admin/crypto', access: 'admin', handler: () => cryptoPay.adminCryptoPayments() },
  { method: 'GET', path: '/api/admin/item-deposits', access: 'admin', handler: ({ url }) => deposits.adminItemDeposits(url.searchParams.get('status')) },
  { method: 'POST', path: '/api/admin/item-deposits/:id', access: 'admin', handler: ({ v, params, body }) => deposits.adminItemDepositAction(v, params.id!, body) },
  { method: 'GET', path: '/api/admin/broadcasts', access: 'admin', handler: () => admin.broadcasts() },
  { method: 'POST', path: '/api/admin/announce', access: 'admin', handler: ({ v, body }) => admin.announce(v, body) },
  { method: 'POST', path: '/api/admin/broadcasts/:id/stop', access: 'admin', handler: ({ v, params }) => admin.stopAnnounce(v, params.id!) },
  { method: 'GET', path: '/api/admin/free-gate', access: 'admin', handler: () => freeGate.adminFreeGate() },
  { method: 'GET', path: '/api/admin/giveaways', access: 'admin', handler: () => giveaways.adminGiveaways() },
  { method: 'POST', path: '/api/admin/giveaways', access: 'admin', handler: ({ v, body }) => giveaways.createGiveaway(v, body) },
  { method: 'PATCH', path: '/api/admin/giveaways/:id', access: 'admin', handler: ({ v, params, body }) => giveaways.updateGiveaway(v, params.id!, body) },
  { method: 'POST', path: '/api/admin/giveaways/:id/settle', access: 'admin', handler: ({ v, params }) => giveaways.settleGiveawayNow(v, params.id!) },
  { method: 'POST', path: '/api/admin/giveaways/:id/cancel', access: 'admin', handler: ({ v, params }) => giveaways.cancelGiveaway(v, params.id!) },
  { method: 'GET', path: '/api/admin/deposit-items', access: 'admin', handler: () => depositList.adminDepositItems() },
  { method: 'POST', path: '/api/admin/deposit-mods', access: 'admin', handler: ({ v, body }) => depositList.saveDepositMods(v, body) },
  { method: 'POST', path: '/api/admin/deposit-items', access: 'admin', handler: ({ v, body }) => depositList.addDepositItem(v, body) },
  { method: 'PATCH', path: '/api/admin/deposit-items/:id', access: 'admin', handler: ({ v, params, body }) => depositList.updateDepositItem(v, params.id!, body) },
  { method: 'DELETE', path: '/api/admin/deposit-items/:id', access: 'admin', handler: ({ v, params }) => depositList.removeDepositItem(v, params.id!) },
];

const compiled = routes.map((r) => ({
  ...r,
  regex: new RegExp(`^${r.path.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
}));

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const MAX_BODY = 2_500_000;

export async function handle(req: Request): Promise<Response> {
  const url = new URL(req.url);
  // The Worker's own migrations before anything reads their tables (one query per isolate, then a flag). A failure
  // is logged, not answered: routes that don't touch the new tables keep working.
  await ensureSchema().catch((e) => console.error('auto-migrate', e));
  const img = /^\/api\/img\/([^/]+)$/.exec(url.pathname);
  if (img && req.method === 'GET') return serveUpload(img[1]!);
  const audio = /^\/api\/audio\/([^/]+)$/.exec(url.pathname);
  if (audio && req.method === 'GET') return serveAudio(audio[1]!, req);
  // Admin «Музыка» (2026-12-11): the file is the body itself (megabytes — not JSON); same PIN as every admin route.
  if (url.pathname === '/api/admin/music/upload' && req.method === 'POST') {
    try {
      const v = await authenticate(req, { refreshProfile: false });
      if (!v.isAdmin) return json({ error: 'forbidden', message: 'Нет доступа' }, 403);
      await assertPin(v, req.headers.get('x-pin'), clientIp(req));
      const r = await music.upload(v, req);
      await bumpCatalogVersion();
      broadcast('catalog');
      return json(r);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, message: e.message }, e.status);
      console.error('music upload', e);
      return json({ error: 'server_error' }, 500);
    }
  }
  // CryptoBot's invoice updates: authenticated by their HMAC signature (server/crypto.ts), not by initData.
  if (url.pathname === '/api/crypto/webhook' && req.method === 'POST') {
    try {
      return await cryptoPay.cryptoWebhook(req);
    } catch (e) {
      console.error('crypto webhook error', e);
      return json({ error: 'server_error' }, 500);
    }
  }
  // Тест-сервер → прод: the owner's «Перенести кейсы на прод» (test server's themes, cases, compositions with chances).
  if (url.pathname === '/api/mirror/import' && req.method === 'POST') {
    if (!stage.mirrorAllowed(req)) return json({ error: 'not_found', message: 'Нет такого адреса' }, 404);
    try {
      return json(await stage.importCasesFromTest(await req.text()));
    } catch (e) {
      console.error('import cases', e);
      return json({ error: 'server_error', message: String(e) }, 500);
    }
  }
  // Тест-сервер: production hands its catalog and LIVE drops to the test Worker (shared secret, server/stage.ts).
  if (url.pathname.startsWith('/api/mirror/') && req.method === 'GET') {
    if (!stage.mirrorAllowed(req)) return json({ error: 'not_found', message: 'Нет такого адреса' }, 404);
    if (url.pathname === '/api/mirror/catalog') return stage.mirrorCatalogResponse(url.searchParams.get('since') ?? '');
    if (url.pathname === '/api/mirror/live') {
      const [drops, top] = await Promise.all([recentDrops(), topDrop24h()]);
      return json({ drops, topDrop: top });
    }
  }
  // Telegram's own calls: authenticated by the webhook secret header, not by initData.
  if (url.pathname === '/api/telegram/webhook' && req.method === 'POST') {
    try {
      return await stars.handleWebhook(req);
    } catch (e) {
      console.error('webhook error', e);
      return json({ error: 'server_error' }, 500);
    }
  }

  const pathMatches = compiled.filter((r) => r.regex.test(url.pathname));
  if (!pathMatches.length) return json({ error: 'not_found', message: 'Нет такого адреса' }, 404);
  const route = pathMatches.find((r) => r.method === req.method);
  if (!route) return json({ error: 'method_not_allowed', message: 'Метод не поддерживается' }, 405);
  const params = { ...(route.regex.exec(url.pathname)?.groups ?? {}) };

  try {
    let body: Body = {};
    if (req.method !== 'GET') {
      const text = await req.text();
      if (text.length > MAX_BODY) throw new HttpError(413, 'too_large', 'Слишком большой запрос');
      if (text) {
        try {
          body = JSON.parse(text) as Body;
        } catch {
          throw new HttpError(400, 'bad_json', 'Неверный формат запроса');
        }
        if (!body || typeof body !== 'object' || Array.isArray(body)) throw new HttpError(400, 'bad_json', 'Неверный формат запроса');
      }
    }
    const v = await authenticate(req, { refreshProfile: url.pathname === '/api/me' });
    markViewer(v.id);
    if (url.pathname === '/api/me') rememberIp(v.id, clientIp(req));
    // Тест-сервер: testers only, and no real money in or out.
    if (stage.isTestStage()) {
      await stage.assertTester(v);
      stage.assertTestRoute(url.pathname, req.method);
    }
    // Anti-spam: every action (not a read) counts against the player's per-second budget.
    if (req.method !== 'GET') rateLimit(`act:${v.id}`, ACTION_LIMIT);
    if (route.access === 'admin' && !v.isAdmin) throw forbidden();
    // A frozen admin keeps the account but not the panel (owners can't be punished).
    if (route.access === 'admin' && v.frozen && !v.isOwner) throw forbidden('Аккаунт заморожен — админка недоступна');
    if (route.access === 'admin' || url.pathname.startsWith('/api/media')) await assertPin(v, req.headers.get('x-pin'), clientIp(req));
    const result = await route.handler({ v, body, params, url, req });
    // Any admin edit can change what players see (names, prices, chances, cases, themes): refresh every open app.
    if (route.access === 'admin' && req.method !== 'GET') {
      await bumpCatalogVersion();
      broadcast('catalog');
    }
    if (route.withMe) return json({ result, me: await buildMe(v) });
    return json(result);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.code, message: e.message, ...e.data }, e.status);
    console.error('api error', url.pathname, e);
    return json({ error: 'server_error', message: 'Ошибка сервера, попробуй ещё раз' }, 500);
  }
}
