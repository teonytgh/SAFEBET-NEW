// Bonuses, the ticket machine, the piggy bank, signposts; the quest board; the help booth.
import { moon, C, G, INK, L, O, On, P, R, Rn, S, awning, bush, c, coin, envelope, garland, gift, ground, lolly, r1, save, sky, spark, star, stars, tent, ticketS, wheel } from './lib.mjs';

// ---------------------------------------------------------------- «Бонусы»: Крашик jumps out of a giant present
save('hero-bonuses', 1000, 240, [
  sky('#5f34b4', '#7b41c9', '#a14fd0'),
  stars([[590, 26, 9], [700, 56, 6], [505, 40, 8], [380, 22, 6], [760, 20, 5], [985, 60, 7], [60, 60, 7], [655, 110, 5]]),
  moon(470, 62, 30),
  wheel(390, 140, 74, '#8f5be6'),
  S('M0 210L120 130L220 210zM560 214l50 -62 44 62zM640 214l38 -44 40 44z', '#7037bd'),
  tent(520, 210, 150, 130, 'pink', '#fff', 'sky'),
  garland(560, -4, 800, 18, 22, 9, ['#ffd23f', '#5cc8ff', '#ff7fb6', '#a4ee2c'], true),
  garland(800, 18, 1010, -6, 20, 8, ['#ffd23f', '#5cc8ff', '#ff7fb6', '#a4ee2c'], true),
  garland(40, -4, 560, -4, 26, 16, ['#ffd23f', '#5cc8ff', '#ff7fb6', '#a4ee2c'], true),
  bush(690, 206, 0.9, 'mint'), lolly(300, 208, 60, 26, 'mint'), bush(250, 210, 1, 'lime'),
  ground(200, '#8bd92a', '#5fae15'),
  // behind the big box
  gift(752, 210, 62, 56, 'sky', 'sun', -5), gift(964, 212, 68, 74, 'mint', 'pink', 5),
  // the lid flew off
  G('translate(770 112) rotate(-24)', R(-56, -14, 112, 28, 6, 'pink', 5) + Rn(-53, -11, 106, 8, 3, C.pink[1]) + Rn(-12, -12, 24, 24, 0, C.sun[0]) + L('M-12 -13v26M12 -13v26', INK, 3.5) + P('M0 -14C-40 -52 -48 -10 0 -14C40 -52 48 -10 0 -14Z', 'sun', 5) + O(0, -18, 7, 'sun', 4)),
  // the giant box
  P('M794 134H932L926 220H800Z', 'pink', 5) + S('M797.500 190L796 218.500H930L931 190Z', C.pink[2]) + Rn(849, 136, 28, 82, 0, C.sun[0]) + Rn(849, 190, 28, 28, 0, C.sun[2]) + L('M849 136V219M877 136V219', INK, 4) + S('M801 139h12l3 46h-13z', C.pink[1]) + P('M784 122H942V140H784Z', 'pink', 5) + S('M788 125h150v5H788z', C.pink[1]) + Rn(849, 124.500, 28, 13, 0, C.sun[1]) + L('M849 124v14M877 124v14', INK, 4),
  // in front
  gift(828, 226, 50, 38, 'lime', 'grape', 3), gift(908, 228, 58, 34, 'orange', 'sky', -3), coin(776, 218, 12), coin(868, 224, 10), coin(954, 222, 13), coin(726, 222, 9),
  spark(740, 150, 10, '#fff0a3'), spark(972, 110, 12, '#fff0a3'), spark(946, 84, 7, '#fff'), star(722, 90, 11, 'sun', 4, 12), star(966, 32, 10, 'pink', 4, -10),
].join(''));

// ---------------------------------------------------------------- pieces
const TONES = ['lime', 'sun', 'orange', 'pink', 'red', 'sky', 'mint', 'grape'];
/** one pair of stripes, repeated along a booth's awning */
for (const t of TONES) save(`awning-${t}`, 60, 60, P('M0 3H30V40a15 15 0 0 1 -30 0z', t, 5) + P('M30 3H60V40a15 15 0 0 1 -30 0z', '#fff', 5) + S('M2.500 31H27.500V40a12.500 12.500 0 0 1 -25 0z', C[t][2]) + S('M32.500 31H57.500V40a12.500 12.500 0 0 1 -25 0z', '#cfd9f2') + S('M2.500 5.500H27.500V11H2.500z', C[t][1]));
/** a plank of the signpost pointing right: slice 30 / 70 */
for (const t of TONES) save(`plank-${t}`, 240, 72, P('M14 6H198L232 34L198 62H14Q6 62 6 54V14Q6 6 14 6Z', t, 5) + S('M9 50H210L197 59.500H15Q9 59.500 9 53.500Z', C[t][2]) + S('M9 14Q9 8.500 15 8.500H197L203 13.500H9Z', C[t][1]) + O(18, 34, 4, 'stone', 3));

/** the piggy bank: cashback */
save('pig', 220, 190, [
  S('M30 178a84 9 0 0 0 168 0a84 9 0 0 0 -168 0z', INK, 0.35),
  P('M60 140L56 174Q70 180 84 174L86 150Z', 'pink') + P('M142 148L146 174Q160 180 172 172L172 136Z', 'pink'),
  P('M196 92C214 84 214 66 202 66C194 66 194 78 204 78', 'none', 6) + L('M196 92C214 84 214 66 202 66C194 66 194 78 204 78', C.pink[0], 0.1),
  P('M112 38C164 38 200 66 200 104C200 140 164 162 112 162C76 162 52 150 40 132L22 126Q12 110 20 92L36 88C44 58 72 38 112 38Z', 'pink', 5),
  S('M197 110C194 138 160 159.500 112 159.500C78 159.500 54 148 42 131L24 124C40 128 60 142 112 142C160 142 190 128 197 110Z', C.pink[2]),
  P('M62 54L50 24Q76 24 88 44Z', 'pink', 5) + S('M64 48L57 30Q72 32 80 43Z', C.pink[2]),
  L('M100 47q24 -4 46 4', C.pink[1], 8),
  P('M24 92Q40 90 42 108Q42 124 26 125Q14 108 24 92Z', 'pink', 4) + On(28, 103, 3.5, INK) + On(30, 114, 3.5, INK),
  O(70, 84, 9, '#fff', 4) + On(68, 85, 4.5, INK) + L('M52 126q10 8 20 2', INK, 5) + S('M84 104a10 6 0 1 0 20 0a10 6 0 1 0 -20 0z', C.pink[2], 0.8),
  // the slot and a coin going in
  P('M116 42Q138 41 156 48L154 56Q136 49 116 50Z', INK, 3), coin(137, 24, 19, 5), P('M114 43Q138 41 157 49L155 58Q136 50 114 51Z', INK, 2),
].join(''));
/** the same pig on a holiday: Friday, coins pour out */
save('coins', 150, 70, coin(24, 50, 16) + coin(128, 52, 14) + coin(58, 44, 19) + coin(98, 46, 18) + coin(78, 30, 16) + coin(44, 24, 11) + spark(112, 16, 9, '#fff0a3') + spark(20, 20, 7, '#fff'));

/** the ticket machine's top: an antenna sign with bulbs and a robot's eyes */
save('machine-top', 360, 84, [
  P('M180 30V6', 'none', 6), O(180, 10, 9, 'red', 4) + S('M175 6q3 -3 6 -2l-4 6z', '#fff', 0.9),
  P('M42 84L60 34Q64 24 76 24H284Q296 24 300 34L318 84Z', 'grape', 5), S('M50 72L62 36Q66 28 76 28H284Q294 28 298 36L303 50Q180 30 50 72Z', C.grape[1], 0.45),
  O(122, 56, 19, '#fff', 5) + On(126, 58, 9, INK) + On(129, 54, 3.5, '#fff'), O(238, 56, 19, '#fff', 5) + On(242, 58, 9, INK) + On(245, 54, 3.5, '#fff'),
  L('M158 66q22 14 44 0', INK, 6), O(78, 58, 5, 'sun', 3) + O(282, 58, 5, 'sun', 3),
].join(''));
/** a strip of tickets coming out of it */
save('machine-tickets', 220, 64, G('translate(0 0)', ticketS(52, 22, 84, 'sun', 6) + ticketS(118, 30, 84, 'pink', -3) + ticketS(176, 26, 84, 'lime', 8)));

/** three stops of the start path */
const stop = (x, y, col) => O(x, y, 20, col, 5);
save('trail', 360, 92, [
  L('M40 62C90 14 130 88 180 52S270 20 320 54', INK, 16), L('M40 62C90 14 130 88 180 52S270 20 320 54', '#c9813f', 9), L('M40 62C90 14 130 88 180 52S270 20 320 54', '#ffe1b0', 3.5, ' stroke-dasharray="2 13"'),
  bush(108, 84, 0.42, 'mint') + bush(246, 80, 0.38, 'lime') + star(104, 16, 8, 'sun', 3.5) + star(262, 78, 0.1, 'sun', 0),
].join(''));
void stop;

/** «Друзья» card art on the bonus page … signs' pictures come from the icon set. */

// ---------------------------------------------------------------- «Задания»: the notice board
save('board-roof', 400, 92, [
  P('M200 8L390 64L378 84L200 32L22 84L10 64Z', 'red', 5), S('M200 11.500L384 65.500L380 72L200 20L20 72L16 65.500Z', C.red[1]), L('M62 62l-8 12M106 49l-8 12M150 36l-8 12M250 36l8 12M294 49l8 12M338 62l8 12', INK, 4),
  star(200, 20, 15, 'sun', 4.5),
].join(''));
for (const [n, t] of [['red', 'red'], ['sky', 'sky'], ['lime', 'lime'], ['sun', 'sun']]) save(`pin-${n}`, 34, 38, S('M8 32a9 4 0 0 0 20 0a10 4 0 0 0 -20 0z', INK, 0.3) + P('M17 20V34', 'none', 4) + O(17, 14, 11, t, 4) + S('M10 12q2 -6 8 -6l-2 5z', '#fff', 0.95) + S('M26 15a9 9 0 0 1 -16 5q9 2 16 -5z', C[t][2]));
/** Крашик's hammer and a clipboard, next to him on the roof */
save('quest-tools', 150, 120, [
  G('translate(46 64) rotate(-10)', R(-34, -44, 68, 88, 8, 'wood', 5) + R(-26, -34, 52, 70, 4, '#fffaf0', 3.5) + R(-16, -52, 32, 15, 5, 'stone', 4) + L('M-14 -18l5 5 9 -10M-14 4l5 5 9 -10', C.lime[2], 5) + L('M8 -16h10M8 6h10M-14 24h32', '#8e80b4', 4.5)),
  G('translate(112 66) rotate(24)', R(-6, -26, 12, 72, 5, 'wood', 4.5) + P('M-30 -44H20Q32 -42 34 -32H20V-22H-30Z', 'stone', 5) + S('M-27 -41H19l4 5H-27z', '#f0eaff') + S('M-27 -30H17v5.500H-27z', '#8e80b4')),
].join(''));
save('hero-quests', 1000, 240, [
  sky('#22689e', '#2a80bd', '#3a9bd8'),
  moon(905, 50, 27),
  stars([[580, 30, 8], [820, 24, 6], [430, 46, 7], [320, 24, 6], [960, 96, 6], [770, 70, 5], [40, 40, 6]]),
  S('M540 210q30 -70 66 -60q20 -40 60 -20q40 -30 70 20q40 -10 50 60zM80 210q40 -80 100 -66q30 -46 84 -18q50 -10 60 84z', '#1f6fae'),
  lolly(610, 206, 54, 30, 'mint'), lolly(566, 210, 36, 24, 'lime'), lolly(420, 208, 64, 32, 'mint'), bush(480, 210, 1, 'lime'), bush(952, 210, 0.9, 'mint'), tent(300, 210, 150, 126, 'orange', '#fff', 'lime'),
  ground(202, '#8bd92a', '#5fae15'),
  // the ticket booth
  P('M716 212V120H872V212Z', 'wood', 5) + S('M719 196H869V209.500H719Z', C.wood[2]) + L('M719 142H869M719 166H869M719 188H869', C.wood[2], 3) + P('M734 196V138Q734 128 744 128H844Q854 128 854 138V196Z', '#2c1857', 5) + S('M738 140q0 -8 8 -8h92q8 0 8 8v6H738z', INK, 0.5),
  R(706, 190, 176, 18, 5, 'sun', 5) + Rn(709, 192.500, 170, 5, 3, C.sun[1]),
  awning(702, 92, 184, 30, 8, 'red'), R(746, 62, 96, 32, 8, 'sun', 5) + Rn(750, 65, 88, 7, 4, C.sun[1]) + ticketS(794, 79, 40, 'orange', -6, 3.5),
  ticketS(918, 202, 62, 'sun', -14), ticketS(700, 216, 46, 'pink', 10),
].join(''));

// ---------------------------------------------------------------- «Помощь»: the info booth
save('hero-help', 1000, 240, [
  sky('#14726a', '#1a8f80', '#27ad96'),
  stars([[590, 34, 8], [700, 24, 6], [460, 30, 7], [330, 52, 6], [985, 30, 6], [120, 30, 7]]),
  S('M560 214l60 -74 54 74zM360 214l70 -94 74 94zM40 214l60 -60 70 60z', '#15816f'), tent(430, 210, 130, 120, 'sky', '#fff', 'sun'), lolly(620, 208, 48, 28, 'lime'), bush(560, 210, 0.9, 'mint'), lolly(270, 208, 66, 30, 'mint'),
  ground(202, '#8bd92a', '#5fae15'),
  P('M746 212V104H924V212Z', 'sky', 5) + S('M749 190H921V209.500H749Z', C.sky[2]) + P('M764 190V120H906V190Z', '#2c1857', 5) + R(736, 182, 198, 20, 6, 'wood', 5) + Rn(740, 185, 190, 6, 3, C.wood[1]),
  awning(728, 74, 214, 34, 10, 'sun'),
  O(835, 44, 31, 'pink', 5) + S('M812 32q8 -16 24 -14l-4 6q-10 0 -15 12z', '#fff', 0.9) + P('M823 38q0 -13 13 -13q13 0 13 11q0 7 -8 11q-4 3 -4 7', 'none', 11) + L('M823 38q0 -13 13 -13q13 0 13 11q0 7 -8 11q-4 3 -4 7', '#fff', 5) + O(837, 62, 4.500, '#fff', 3.5),
  G('translate(700 176)', P('M-3 40V-36H3V40z', 'wood', 4) + P('M-34 -42H20L36 -28L20 -14H-34Z', 'lime', 4) + P('M34 -8H-20L-36 6L-20 20H34Z', 'orange', 4)), bush(970, 212, 0.8, 'mint'), envelope(958, 168, 0.1, 'sky'),
].join(''));
void r1; void c;
