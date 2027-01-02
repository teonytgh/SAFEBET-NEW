// «Admin Abuse» island: arena/src (readable) → public/arena/{index.html,game.css,game.js} (minified, versioned by content).
// Runs in `npm run build` and when the local server starts.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithEsbuild } from 'vite';

export async function buildArena() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  const read = (f) => readFileSync(path.join(root, 'arena/src', f), 'utf8');
  const out = path.join(root, 'public/arena');
  mkdirSync(out, { recursive: true });
  const [js, css] = await Promise.all([
    transformWithEsbuild(read('game.js'), 'game.js', { sourcemap: false, minify: true, target: 'es2020', legalComments: 'none' }),
    transformWithEsbuild(read('game.css'), 'game.css', { loader: 'css', sourcemap: false, minify: true }),
  ]);
  const v = createHash('sha256').update(js.code).update(css.code).digest('hex').slice(0, 10);
  writeFileSync(path.join(out, 'game.js'), js.code);
  writeFileSync(path.join(out, 'game.css'), css.code);
  writeFileSync(path.join(out, 'index.html'), read('index.html').replaceAll('@@V@@', v));
  return v;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log('arena', await buildArena());
