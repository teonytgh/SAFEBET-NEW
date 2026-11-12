/**
 * Monte-Carlo check of «Кнопка» and «Бутылочка» (2026-11-12, the owner: «не обанкротиться»).
 * npx vite-node scripts/sim-button-bottle.ts — prints what each strategy / stake returns on average.
 */
import { readFileSync } from 'node:fs';
import { BUTTON_STEP_CHANCE, buttonConsolation, buttonLadder, buttonMultiplier } from '../shared/button';
import { bottleBoard, bottlePick } from '../shared/bottle';
import type { Brainrot } from '../shared/types';

const N = 1_000_000;
// The seed catalog's prices (production has more brainrots + 15 mutations each: boards only get closer there).
const sql = readFileSync('netlify/database/migrations/20261017150100_seed_catalog.sql', 'utf8');
const catalog: Brainrot[] = [...sql.matchAll(/\('([a-z0-9-]+)',\s*'([^']+)',\s*([\d.]+),\s*'\/brainrots/g)].map((m) => ({
  id: m[1]!, name: m[2]!, price: Number(m[3]), image: '', status: 'active',
}) as unknown as Brainrot);
console.log(`catalog: ${catalog.length} brainrots, ${Math.min(...catalog.map((b) => b.price))}–${Math.max(...catalog.map((b) => b.price))} B`);

console.log('\n«Кнопка»: p =', BUTTON_STEP_CHANCE, 'ladder', buttonLadder(100).join(' / '));
for (const stop of [1, 2, 3, 4, 5, 6, 7]) {
  const stake = 100;
  if (stop > buttonLadder(stake).length) break;
  let paid = 0;
  for (let i = 0; i < N; i++) {
    let held = 0;
    let lost = false;
    while (held < stop) {
      if (Math.random() < BUTTON_STEP_CHANCE) held++;
      else { lost = true; break; }
    }
    paid += lost ? buttonConsolation(stake) : stake * buttonMultiplier(held);
  }
  console.log(`  take after ${stop}: returns ${(paid / (N * stake) * 100).toFixed(2)} %  (×${buttonMultiplier(stop)})`);
}

console.log('\n«Бутылочка» (RTP target 88 %):');
for (const stake of [5, 20, 50, 100, 300, 1000, 5000]) {
  const board = bottleBoard(stake, catalog);
  if (!board) { console.log(`  stake ${stake}: refused (no fair board)`); continue; }
  let paid = 0;
  let back = 0;
  for (let i = 0; i < N; i++) {
    const t = board[bottlePick(board, Math.random())]!;
    paid += t.price;
    if (t.price >= stake) back++;
  }
  console.log(`  stake ${stake}: returns ${(paid / (N * stake) * 100).toFixed(2)} %, окуп ${(back / N * 100).toFixed(1)} %, tiles ${board.map((t) => `${t.price}@${(t.chance * 100).toFixed(1)}%`).join(' ')}`);
}
