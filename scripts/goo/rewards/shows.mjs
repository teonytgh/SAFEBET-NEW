// The pass (a coaster), giveaways (a big top), friends, mail, the leaders' stage.
import { ball, C, G, INK, L, O, On, P, R, Rn, S, bush, c, coin, envelope, garland, gift, ground, lolly, moon, r1, save, sky, spark, star, stars, tent, ticketS } from './lib.mjs';

/** the coaster's rail along fn(x): posts, sleepers, two lit tubes */
const rail = (fn, x1, x2, { posts = 0, floor = 240, sleepers = 22, top = '#ffd23f', hi = '#fff0a3', k = 1, post = '#8a4fd8' } = {}) => {
  const pts = (dy) => { let d = ''; for (let x = x1; x <= x2; x += 5) d += `${d ? 'L' : 'M'}${r1(x)} ${r1(fn(x) + dy)}`; return d; };
  let o = '';
  if (posts) for (let x = x1 + posts / 2; x < x2; x += posts) o += L(`M${x} ${r1(fn(x))}V${floor}`, INK, 13) + L(`M${x} ${r1(fn(x))}V${floor}`, post, 6) + (x + posts < x2 ? L(`M${x} ${floor}L${x + posts} ${r1(fn(x + posts) + 24)}`, INK, 8) + L(`M${x} ${floor}L${x + posts} ${r1(fn(x + posts) + 24)}`, post, 3) : '');
  o += L(pts(9 * k), INK, 11 * k) + L(pts(9 * k), C.stone[2], 5 * k);
  for (let x = x1 + sleepers / 2; x < x2; x += sleepers) o += L(`M${r1(x)} ${r1(fn(x) - 2 * k)}v${13 * k}`, INK, 8 * k) + L(`M${r1(x)} ${r1(fn(x) - 1 * k)}v${11 * k}`, '#c9813f', 3.5 * k);
  return o + L(pts(-2 * k), INK, 13 * k) + L(pts(-2 * k), top, 7 * k) + L(pts(-3.6 * k), hi, 2 * k);
};
const hill = (x) => 128 - 10 * Math.exp(-(((x - 850) / 92) ** 2)) - 60 * Math.exp(-(((x - 420) / 90) ** 2)) + 34 * Math.exp(-(((x - 640) / 80) ** 2)) - 40 * Math.exp(-(((x - 90) / 110) ** 2));
save('hero-pass', 1000, 240, [
  sky('#a8336f', '#d24d6c', '#f4795a'), moon(950, 40, 22),
  stars([[590, 30, 8], [720, 24, 6], [980, 92, 5], [250, 40, 7], [60, 26, 6], [520, 60, 6]], '#ffe9c9'),
  S('M0 214q60 -90 130 -70q50 -60 130 0q60 -40 120 70zM560 214q50 -86 110 -60q50 -50 110 0q60 -50 120 0q60 -10 100 60z', '#b93f63'),
  ground(206, '#8bd92a', '#5fae15'), tent(250, 208, 100, 84, 'grape', '#fff', 'lime'),
  rail(hill, -10, 1010, { posts: 76, floor: 214 }), bush(600, 216, 0.8, 'mint'), bush(960, 220, 0.8, 'lime'), lolly(560, 220, 26, 20, 'mint'),
].join(''));
/** the cart's front: Крашик sits behind it */
save('cart', 150, 92, [
  O(38, 74, 14, 'stone', 5) + O(112, 74, 14, 'stone', 5) + On(38, 74, 4, INK) + On(112, 74, 4, INK),
  P('M10 16Q34 26 75 26T140 12Q146 40 130 62Q126 70 116 70H34Q24 70 20 62Q6 40 10 16Z', 'red', 5), S('M12 46q62 16 128 -6q-4 12 -12 21q-4 6 -12 6H34q-8 0 -12 -6q-6 -8 -10 -15z', C.red[2]), L('M19 27Q46 36 76 36T130 25', C.red[1], 5),
  star(75, 50, 15, 'sun', 4.5), P('M4 14Q36 26 75 26T146 10', 'none', 5),
].join(''));
/** two level columns of rail: a crest and a dip, ridden (gold) and still ahead (stone) */
const wave = (x) => 40 - 15 * Math.cos((Math.PI * (x - 52)) / 104);
save('rail-on', 208, 84, rail(wave, -10, 218, { posts: 52, floor: 90, sleepers: 26, k: 0.85, post: '#8a4fd8' }));
save('rail-off', 208, 84, rail(wave, -10, 218, { posts: 52, floor: 90, sleepers: 26, k: 0.85, top: '#8e80b4', hi: '#c9bfe0', post: '#5d3ea4' }));

/** a jelly pal of Крашик: same jelly, other shape and colour */
const pal = (x, y, s, col, tall = 1, mood = 0) => {
  const h = 92 * tall;
  return G(`translate(${x} ${y}) scale(${s})`, P(`M-38 0Q-48 ${-h * 0.5} -32 ${-h * 0.82}Q-18 ${-h} 2 ${-h}Q28 ${-h} 36 ${-h * 0.76}Q48 ${-h * 0.4} 40 0q-8 8 -15 0q-9 9 -17 0q-8 9 -17 0q-8 8 -14 0q-7 7 -15 0z`, col, 5)
    + S(`M37 ${-h * 0.66}q7 ${h * 0.34} 1 ${h * 0.64}q-6 5 -11 -1q9 ${-h * 0.3} 10 ${-h * 0.63}z`, c(col, 2)) + L(`M-27 ${-h * 0.72}q7 ${-h * 0.14} 18 ${-h * 0.16}`, c(col, 1), 7)
    + O(-12, -h * 0.58, 12, '#fff', 4.5) + O(15, -h * 0.58, 12, '#fff', 4.5) + On(-9, -h * 0.57, 5.5, INK) + On(18, -h * 0.57, 5.5, INK) + On(-7, -h * 0.6, 2, '#fff') + On(20, -h * 0.6, 2, '#fff')
    + (mood ? P(`M-8 ${-h * 0.36}H12q0 15 -10 15t-10 -15z`, '#6d1638', 4) : L(`M-8 ${-h * 0.34}q10 10 20 0`, INK, 4.5)));
};
const puff = (x, y, s, col = '#fff') => G(`translate(${x} ${y}) scale(${s})`, S('M-44 12a16 16 0 0 1 6 -30a24 24 0 0 1 44 -8a19 19 0 0 1 32 16a12 12 0 0 1 2 22z', col, 0.9));
save('hero-friends', 1000, 240, [
  sky('#2b78d6', '#479bec', '#7cc3f7'), puff(600, 44, 0.9), puff(960, 34, 0.7), puff(300, 50, 1.1), puff(90, 76, 0.7),
  S('M0 214q90 -80 200 -40q80 -50 170 0q90 -60 190 -10q90 -60 190 -16q100 -50 250 20v60H0z', '#2f8fce'), tent(210, 206, 130, 112, 'red', '#fff', 'lime'), lolly(330, 206, 56, 28, 'mint'), bush(430, 208, 1, 'mint'),
  ground(200, '#8bd92a', '#5fae15'), garland(560, 2, 1010, 6, 24, 13, ['#ffd23f', '#ff7fb6', '#a4ee2c', '#b57bff']), garland(0, 6, 560, 2, 26, 15, ['#ffd23f', '#ff7fb6', '#a4ee2c', '#b57bff']),
  pal(760, 206, 0.72, 'pink', 1.25), pal(946, 210, 0.86, 'sun', 0.86, 1), pal(700, 226, 0.5, 'grape', 0.9, 1), coin(806, 222, 9), bush(984, 226, 0.6, 'lime'),
].join(''));

save('hero-mail', 1000, 240, [
  sky('#8a3fb4', '#b456c4', '#e27ab9'), moon(600, 48, 24), stars([[700, 30, 8], [520, 60, 6], [360, 30, 8], [985, 40, 6], [120, 50, 7]]),
  S('M0 214q100 -90 220 -40q120 -60 240 10q100 -70 210 0q140 -70 330 30z', '#a748b4'), tent(300, 210, 120, 104, 'sky', '#fff', 'sun'), lolly(420, 208, 50, 26, 'mint'), bush(180, 210, 1, 'mint'),
  ground(202, '#8bd92a', '#5fae15'), bush(660, 212, 0.8, 'mint'),
  // the mailbox
  P('M900 212V146H924V212Z', 'wood', 5), P('M836 148V104Q836 66 874 66H944Q976 66 976 104V148Z', 'red', 5), S('M910 69h34q29 0 29 35v41h-63z', C.red[2], 0.55), P('M836 148V104Q836 66 870 66Q904 66 904 104V148Z', '#3a1030', 5),
  S('M846 100q2 -24 22 -26', C.red[1], 0), L('M918 78h28q14 2 16 14', C.red[1], 6), P('M836 148L822 178H888L904 148Z', 'red', 5) + S('M835 152L825 175H886L898 152Z', C.red[1]), envelope(868, 124, 54, '#fff', -8, 4, 'sun'),
  P('M952 104V46H984L976 57L984 68H958V104Z', 'sun', 4.5), O(955, 106, 6, 'stone', 4),
  envelope(716, 92, 52, 'sun', -16, 4, 'red'), envelope(654, 146, 40, 'sky', 12, 4, 'pink'), L('M744 108q22 14 38 10M676 156q20 6 34 0', '#fff', 4, ' stroke-dasharray="3 9" opacity="0.8"'), envelope(806, 212, 46, 'pink', 8, 4, 'sun'),
].join(''));
save('letter', 64, 52, envelope(32, 26, 54, 'pink', 0, 4.5, 'red'));
save('flap', 92, 100, P('M0 2L74 42Q84 50 74 58L0 98Z', 'pink', 5) + S('M0 88L72 54l6 2L0 98z', C.pink[2], 0.8), ' preserveAspectRatio="none"');
save('flap-open', 92, 100, P('M0 2L74 42Q84 50 74 58L0 98Z', 'stone', 5) + S('M0 88L72 54l6 2L0 98z', C.stone[2], 0.8), ' preserveAspectRatio="none"');
save('wax', 64, 64, P('M32 4Q40 4 44 9Q52 8 55 16Q62 21 59 30Q63 39 56 45Q55 55 45 56Q39 63 31 59Q22 63 17 56Q7 55 8 46Q1 40 5 32Q2 22 10 17Q12 8 21 9Q26 3 32 4Z', 'red', 4.5) + S('M57 31q3 8 -4 13q-1 9 -10 10q-5 6 -12 3q-8 3 -13 -3q26 8 39 -23z', C.red[2]) + L('M12 22q2 -7 9 -8', C.red[1], 4.5));

// ---------------------------------------------------------------- giveaways
/** the glass drum with tickets */
const drum = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P('M-44 62L-30 -4H-18L-30 62ZM44 62L30 -4H18L30 62Z', 'sun', 5) + O(0, -10, 50, '#d7f0ff', 5) + ticketS(-14, 10, 40, 'pink', -24, 3.5) + ticketS(16, 14, 40, 'lime', 18, 3.5) + ticketS(2, -10, 40, 'sun', 6, 3.5) + ticketS(-22, -22, 34, 'sky', 40, 3.5) + L('M-34 -28q8 -20 28 -24', '#fff', 7) + L('M-50 -10H50', INK, 4) + O(0, -10, 0.1, 'sun', 0) + P('M50 -10H66V6', 'none', 9) + L('M50 -10H66V6', '#c9bfe0', 3.5) + O(66, 11, 8, 'red', 4) + P('M-52 62H52V74H-52Z', 'wood', 5));
save('drum', 170, 160, drum(78, 76, 1.05));
save('show-deposit', 170, 160, [coin(40, 128, 22) + coin(128, 130, 22) + coin(66, 116, 24) + coin(104, 118, 24) + coin(86, 92, 24), P('M84 74V12H92V74Z', 'wood', 4), P('M92 14Q112 4 126 14T156 16V48Q140 56 126 46T92 48Z', '#fff', 5), S('M95 17q8 -4 15 -4v15h-15zM110 28h16v17q-8 -4 -16 -3zM126 13q8 5 14 4v14h-14z', INK), spark(28, 78, 11, '#fff'), spark(146, 88, 9, '#fff')].join(''));
save('show-referral', 170, 160, [pal(48, 146, 0.78, 'sky', 1.1), pal(124, 146, 0.78, 'pink', 1, 1), pal(86, 150, 0.92, 'sun', 1.18, 1)].join(''));
save('hero-giveaways', 1000, 240, [
  sky('#31205f', '#42297d', '#5a36a0'), stars([[570, 30, 9], [690, 22, 6], [350, 50, 8], [480, 20, 6], [985, 24, 7], [70, 40, 7], [220, 24, 6]]),
  S('M560 0L690 214H800L620 0z', '#ffe9a8', 0.16), S('M1000 0L900 214H990L1000 190z', '#ffe9a8', 0.16), S('M300 0L150 214H290L350 0z', '#ffe9a8', 0.12),
  tent(300, 208, 190, 150, 'sky', '#fff', 'pink'), lolly(440, 208, 46, 26, 'mint'), lolly(160, 208, 60, 28, 'lime'), ground(200, '#8bd92a', '#5fae15'),
  tent(870, 212, 300, 176, 'red', '#fff', 'sun', 5, 0.46), garland(600, -2, 866, 36, 16, 8, ['#ffd23f', '#5cc8ff', '#a4ee2c'], true), garland(874, 36, 1010, 10, 12, 4, ['#ffd23f', '#5cc8ff', '#a4ee2c'], true),
  gift(958, 226, 52, 42, 'sky', 'sun', 4), gift(752, 226, 44, 34, 'lime', 'grape', -4), coin(790, 222, 10), star(918, 222, 12, 'sun', 4, 10), drum(700, 176, 0.66),
].join(''));

// ---------------------------------------------------------------- friends: jar, press; leaders: the drape
save('jar', 130, 150, [S('M14 142a51 7 0 0 0 102 0a51 7 0 0 0 -102 0z', INK, 0.35), P('M26 40H104Q120 54 118 78V122Q118 142 98 142H32Q12 142 12 122V78Q10 54 26 40Z', '#bfe9ff', 5), S('M15 92H115V122Q115 139 98 139H32Q15 139 15 122Z', C.sun[2]), coin(34, 122, 15) + coin(64, 126, 15) + coin(95, 121, 15) + coin(48, 100, 15) + coin(80, 102, 15) + coin(64, 84, 13), L('M24 62q2 -8 8 -12M22 78v18', '#fff', 6), P('M22 22H108V42H22Z', 'pink', 5), S('M25 24.500H105V29H25z', C.pink[1]), coin(65, 12, 0.1, 0)].join(''));
save('press', 180, 120, [S('M12 112a78 7 0 0 0 156 0a78 7 0 0 0 -156 0z', INK, 0.35), P('M18 48H162V108H18Z', 'sky', 5) + S('M20.500 92H159.500V105.500H20.500Z', C.sky[2]), R(30, 20, 120, 32, 10, 'sun', 5) + Rn(34, 23, 112, 7, 4, C.sun[1]), P('M44 20V4H136V20Z', '#fffaf0', 4), P('M36 62H144V76H36Z', INK, 3), ticketS(70, 86, 58, 'lime', -5, 4) + ticketS(118, 88, 50, 'pink', 6, 4), O(168, 66, 13, 'red', 4.5) + L('M168 66l8 -16', INK, 5) + O(177, 48, 5, 'stone', 3.5)].join(''));
save('drape', 110, 300, P('M0 0H110Q112 120 40 176Q52 240 44 300H0Z', 'red', 5) + S('M26 4Q24 100 4 168v-80Q12 40 10 4zM62 4Q58 104 20 172l10 2Q78 120 82 4zM6 190q8 50 4 106h12q6 -60 -2 -112z', C.red[2]) + P('M-4 164Q28 160 46 172L42 188Q26 178 -4 182Z', 'sun', 5), ' preserveAspectRatio="none"');
save('beam', 220, 300, S('M84 0H136L220 300H0Z', '#fff0a3', 0.2), ' preserveAspectRatio="none"');
void ball;
