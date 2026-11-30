// Тест-сервер (wrangler.test.jsonc → `safebet-test`): the production Worker plus every migration file, so its own
// fresh database is built by the first request (server/stage.ts says what differs on the test server).
import { useBootstrapMigrations } from '../server/autoMigrate';
import { TEST_MIGRATIONS } from '../server/testMigrations.gen';

useBootstrapMigrations(TEST_MIGRATIONS);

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
