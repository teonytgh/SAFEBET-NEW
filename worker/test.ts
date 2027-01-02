// Тест-сервер (wrangler.test.jsonc → `safebet-test`): the production Worker plus every migration file, so its own
// fresh database is built by the first request (server/stage.ts says what differs on the test server).
import { useArenaHosts } from '../server/arena';
import { useBootstrapMigrations } from '../server/autoMigrate';
import { OWNER_IDS } from '../server/env';
import prodSettings from '../server/prodSettings.json';
import { useProdCopy } from '../server/stage';
import { TEST_MIGRATIONS } from '../server/testMigrations.gen';

useBootstrapMigrations(TEST_MIGRATIONS);

// Production has a new owner (OWNER_IDS in server/env.ts); the test server keeps its earlier owners too — in this
// bundle only, production never sees this file.
(OWNER_IDS as number[]).push(7263901569, 8621306718);

// 2027-01-01 («прогони полностью прод туда как копия»): production's catalog, cases and game settings, once.
useProdCopy({ stamp: '2027-01-01', settings: prodSettings });

// The island's hosts on the test server (2027-01-02, the owner): GLITCH = @Glitch_blox, ТЕОНИТ = @teonyt.
useArenaHosts({ owner: 8837300727, mouse: 7263901569 });

import prod from './index';

export { LiveHub, GameRoom } from './index';

// The test server must never show up in search results: its robots.txt shuts everything.
export default {
  ...prod,
  fetch(req: Request, env: unknown, ctx: unknown) {
    if (new URL(req.url).pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } });
    return (prod.fetch as (r: Request, e: unknown, c: unknown) => Promise<Response>)(req, env, ctx);
  },
};
