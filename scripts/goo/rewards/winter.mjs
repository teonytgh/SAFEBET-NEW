// «Новый год»: the snowy square, the advent house's roof, lanterns, the shop's sign.
import { C, G, INK, L, O, On, P, R, Rn, S, c, garland, gift, moon, r1, save, sky, spark, star, stars, tent } from './lib.mjs';

const fir = (x, y, s, lights = false) => G(`translate(${x} ${y}) scale(${s})`, P('M-8 0V-20H8V0Z', 'wood', 4) + [[0, 50, 46], [-28, 40, 42], [-54, 28, 42]].map(([dy, w, h]) => P(`M${-w} ${dy - 14}Q${-w * 0.5} ${dy - 20} 0 ${dy - 14 - h}Q${w * 0.5} ${dy - 20} ${w} ${dy - 14}Q${w * 0.5} ${dy - 6} 0 ${dy - 12}Q${-w * 0.5} ${dy - 6} ${-w} ${dy - 14}Z`, 'mint', 4) + S(`M${w * 0.2} ${dy - 14 - h * 0.7}Q${w * 0.55} ${dy - 20} ${w - 6} ${dy - 14}Q${w * 0.5} ${dy - 8} ${w * 0.1} ${dy - 13}Z`, C.mint[2]) + S(`M0 ${dy - 12 - h}Q${w * 0.2} ${dy - h * 0.6 - 14} ${w * 0.34} ${dy - 14 - h * 0.34}q-8 8 -14 0q-8 8 -18 0q-6 6 -18 -1Q${-w * 0.12} ${dy - h * 0.7 - 14} 0 ${dy - 12 - h}Z`, '#fff')).join('') + (lights ? [[-26, -22, 'sun'], [4, -18, 'red'], [26, -22, 'sky'], [-16, -48, 'pink'], [14, -48, 'lime'], [0, -70, 'sun']].map(([a, b, k]) => O(a, b, 5, k, 3)).join('') + star(0, -112, 13, 'sun', 4) : ''));
const snow = (y, w = 1000, h = 240) => P(`M-10 ${y}C${w * 0.15} ${y - 14} ${w * 0.3} ${y + 8} ${w * 0.5} ${y - 2}S${w * 0.85} ${y - 12} ${w + 10} ${y}V${h + 10}H-10Z`, '#fff') + S(`M0 ${y + 22}C${w * 0.15} ${y + 10} ${w * 0.3} ${y + 30} ${w * 0.5} ${y + 20}S${w * 0.85} ${y + 10} ${w} ${y + 22}V${h}H0Z`, '#cfe3ff');
const hut = (x, y, s, col) => G(`translate(${x} ${y}) scale(${s})`, P('M-40 0V-48H40V0Z', col, 4) + P('M-12 0V-30H12V0Z', 'wood', 4) + R(-32, -38, 14, 14, 2, 'sun', 3.5) + R(18, -38, 14, 14, 2, 'sun', 3.5) + P('M-54 -44L0 -92L54 -44Q46 -36 38 -42Q28 -34 18 -42Q8 -34 -2 -42Q-12 -34 -22 -42Q-34 -34 -54 -44Z', '#fff', 4) + S('M8 -80L48 -45Q40 -40 34 -46Q24 -62 8 -80z', '#cfe3ff'));
save('hero-winter', 1000, 240, [
  sky('#1f3a8f', '#2c53b4', '#4778d6'), moon(610, 44, 24), stars([[700, 26, 7], [540, 70, 6], [980, 30, 7], [380, 40, 8], [250, 24, 6], [90, 60, 7]]),
  S('M0 214q120 -110 250 -40q100 -70 220 0q110 -80 220 -10q130 -80 310 50z', '#3a66c4'), garland(0, -2, 560, -2, 28, 16, ['#ffd23f', '#ff5f63', '#a4ee2c', '#5cc8ff'], true), garland(560, -2, 1010, 2, 24, 13, ['#ffd23f', '#ff5f63', '#a4ee2c', '#5cc8ff'], true),
  tent(380, 204, 130, 110, 'red', '#fff', 'sun'), fir(250, 210, 0.9), fir(130, 210, 1.1, true), hut(510, 206, 0.8, 'orange'), snow(196),
  hut(712, 212, 0.86, 'pink'), fir(930, 218, 1.16, true), gift(886, 228, 40, 32, 'red', 'sun', -5), gift(972, 230, 44, 32, 'grape', 'lime', 4),
].join(''));
/** the advent house: its roof with a chimney (stretched over the doors) */
save('house-roof', 400, 128, [
  P('M292 84V22H336V100Z', 'red', 5) + S('M314 26H333V90L314 84Z', C.red[2]) + P('M284 26Q282 10 300 10Q316 2 330 10Q346 10 344 26Q334 34 324 27Q312 34 302 27Q292 34 284 26Z', '#fff', 5),
  P('M8 118L200 22L392 118Q396 126 386 126H14Q4 126 8 118Z', '#c9813f', 5), P('M6 112L186 18Q200 10 214 18L394 112Q398 126 382 122Q370 134 354 118Q338 128 324 112Q308 122 292 98Q276 104 264 84Q244 86 232 66Q214 72 200 54Q186 72 168 66Q156 86 136 84Q124 104 108 98Q92 122 76 112Q62 128 46 118Q30 134 18 122Q2 126 6 112Z', '#fff', 5),
  S('M214 20L392 113q3 9 -8 7Q300 56 214 20Z', '#cfe3ff'), O(200, 94, 17, 'sun', 5) + spark(200, 94, 11, '#fff'),
].join(''));
save('icicles', 80, 26, P('M-4 0H84V8Q78 8 75 22Q70 8 62 9Q56 9 54 16Q50 8 42 9Q34 8 30 24Q25 8 16 9Q11 9 9 15Q6 8 -4 8Z', '#fff', 4));
const lantern = (on) => [P('M30 14V4', 'none', 4), P('M14 24Q30 6 46 24Z', on ? 'red' : 'stone', 4.5), P('M16 24H44L48 62H12Z', on ? 'sun' : '#5d3ea4', 4.5), on ? S('M30 30Q40 44 34 54Q30 60 24 54Q20 44 30 30Z', '#fff') + S('M17 26h5l-2 34h-6z', C.sun[1]) : S('M17 26h5l-2 34h-6z', '#8a6cc9'), L('M30 26V24', INK, 1), P('M8 62H52V72H8Z', on ? 'red' : 'stone', 4.5)].join('');
save('lantern-on', 60, 78, lantern(true)); save('lantern-off', 60, 78, lantern(false));
save('flake', 64, 64, G('translate(32 32)', [0, 60, 120].map((a) => G(`rotate(${a})`, L('M0 -25V25M-7 -19L0 -12L7 -19M-7 19L0 12L7 19', INK, 11))).join('') + [0, 60, 120].map((a) => G(`rotate(${a})`, L('M0 -25V25M-7 -19L0 -12L7 -19M-7 19L0 12L7 19', '#b9ebff', 5))).join('') + On(0, 0, 4, '#fff')));
void r1; void c; void Rn;
