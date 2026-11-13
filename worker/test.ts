// Тест-сервер (wrangler.test.jsonc → `safebet-test`): the production Worker plus every migration file, so its own
// fresh database is built by the first request (server/stage.ts says what differs on the test server).
import { useBootstrapMigrations } from '../server/autoMigrate';
import { TEST_MIGRATIONS } from '../server/testMigrations.gen';

useBootstrapMigrations(TEST_MIGRATIONS);

export { default, LiveHub, GameRoom } from './index';
