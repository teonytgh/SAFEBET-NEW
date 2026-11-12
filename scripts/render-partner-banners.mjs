#!/usr/bin/env node
/**
 * Personal video banners for partners (2026-11-12, the owner: «у каждого свой баннер с ником, где рекламит свой промо
 * на реферальный кейс и бонус депозит»). The 7-second 16:9 banner (the upgrader win, the voice «Твой лучший дроп —
 * Brainrot Crash», @BrainrotCrash in the search) with a card «Промокод от <ник>», the code, «+N% к депозиту» and the
 * referral case. Template: video/partner-banner/template.html (HyperFrames).
 *
 *   node scripts/render-partner-banners.mjs partners.json      # [{ "nick": "Blogger", "code": "BLOG", "percent": 20 }]
 *   node scripts/render-partner-banners.mjs --nick Blogger --code BLOG [--percent 20]
 *
 * Output: video/partner-banner/out/<CODE>.mp4. The code is the partner's referral code: entered at a deposit it gives
 * +MEDIA_PROMO_PERCENT % (media partners) and binds the player, who gets the referral case.
 */
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const dir = path.join(root, 'video/partner-banner');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function parseArgs(argv) {
  if (argv[0] && !argv[0].startsWith('--')) return JSON.parse(readFileSync(argv[0], 'utf8'));
  const o = {};
  for (let i = 0; i < argv.length; i += 2) o[argv[i].replace(/^--/, '')] = argv[i + 1];
  return [o];
}

const partners = parseArgs(process.argv.slice(2));
if (!partners.length || partners.some((p) => !p.nick || !p.code)) {
  console.error('Нужны nick и code: node scripts/render-partner-banners.mjs --nick Blogger --code BLOG');
  process.exit(1);
}
const template = readFileSync(path.join(dir, 'template.html'), 'utf8');
mkdirSync(path.join(dir, 'out'), { recursive: true });
for (const p of partners) {
  const code = String(p.code).toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
  const nick = String(p.nick).slice(0, 24);
  const percent = Math.max(0, Math.min(100, Math.round(Number(p.percent ?? 20))));
  // A long code would not fit the dashed box: shrink it.
  const size = code.length <= 8 ? 74 : code.length <= 11 ? 58 : 46;
  const work = path.join(dir, '.work', code);
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  cpSync(path.join(dir, 'assets'), path.join(work, 'assets'), { recursive: true });
  cpSync(path.join(dir, 'hyperframes.json'), path.join(work, 'hyperframes.json'));
  const html = template
    .replaceAll('{{NICK}}', esc(nick))
    .replaceAll('{{CODE}}', esc(code))
    .replaceAll('{{PERCENT}}', String(percent))
    .replace('font-size:74px; letter-spacing:.04em;', `font-size:${size}px; letter-spacing:.04em;`);
  writeFileSync(path.join(work, 'index.html'), html);
  const out = path.join(dir, 'out', `${code}.mp4`);
  execFileSync('npx', ['--yes', 'hyperframes@0.9.34', 'render', '-o', out], { cwd: work, stdio: 'inherit' });
  if (!existsSync(out)) throw new Error(`no output for ${code}`);
  rmSync(work, { recursive: true, force: true });
  console.log(`✓ ${nick} → ${path.relative(root, out)}`);
}
