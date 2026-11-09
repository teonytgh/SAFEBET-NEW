// Brainrot Flight economy check (shared/flight.ts): measures E[min(total, cap)] per speed and the real RTP, landing
// rate, payout spread and biggest win over N rounds (default 1 000 000 per speed).
//   npx tsx scripts/flight-sim.mjs [rounds] [rtp]
import { randomBytes } from 'node:crypto';
import { FLIGHT_SPEEDS, MEAN_TOTAL, SPEED_TABLES, landChance, playFlight } from '../shared/flight.ts';

const N = Number(process.argv[2] ?? 1_000_000);
const RTP = Number(process.argv[3] ?? 0.94);

// A fast seeded generator fed by crypto randomness (the server uses HMAC-SHA256 per draw; the statistics are the same).
let s = randomBytes(4).readUInt32LE();
const rng = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

for (const speed of FLIGHT_SPEEDS) {
  let staked = 0;
  let paid = 0;
  let landed = 0;
  let max = 0;
  let totalSum = 0;
  const buckets = { '0': 0, '<1': 0, '1-2': 0, '2-5': 0, '5-20': 0, '20-100': 0, '100+': 0 };
  for (let i = 0; i < N; i++) {
    const r = playFlight(speed, 1, RTP, rng);
    // The uncapped-by-landing total (what the plane carried at the end), for MEAN_TOTAL.
    totalSum += r.events.length ? r.events[r.events.length - 1].total : 1;
    staked += 1;
    paid += r.payout;
    if (r.landed) landed++;
    if (r.payout > max) max = r.payout;
    const p = r.payout;
    if (p === 0) buckets['0']++;
    else if (p < 1) buckets['<1']++;
    else if (p < 2) buckets['1-2']++;
    else if (p < 5) buckets['2-5']++;
    else if (p < 20) buckets['5-20']++;
    else if (p < 100) buckets['20-100']++;
    else buckets['100+']++;
  }
  const t = SPEED_TABLES[speed];
  console.log(
    `${speed.padEnd(6)} (${t.label}) mean total ${(totalSum / N).toFixed(3)} (table ${MEAN_TOTAL[speed]}) · land ${(100 * landed / N).toFixed(2)}% (expected ${(100 * landChance(speed, RTP)).toFixed(2)}%) · RTP ${(100 * paid / staked).toFixed(2)}% · max ×${max.toFixed(2)}`,
  );
  console.log('        payouts:', Object.entries(buckets).map(([k, v]) => `${k}: ${(100 * v / N).toFixed(2)}%`).join(' · '));
}
