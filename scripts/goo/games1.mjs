// «Goo Park»: the attractions of the park map (#/games) and the sky of Краш, drawn by hand in the sticker style — ink outline,
// flat fills, a light top and a darker lip, a white gloss blob. Usage: node scripts/goo/games1.mjs → public/goo/games1/*.svg
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = 'public/goo/games1';
mkdirSync(OUT, { recursive: true });
const K = '#1c0d31';
const c = {
  lime: '#a4ee2c', limeH: '#ddff8c', limeL: '#68bd17', sun: '#ffd23f', sunH: '#fff0a3', sunL: '#ee9f1b', orange: '#ff9a3d', orangeH: '#ffcf91', orangeL: '#dd6716',
  pink: '#ff7fb6', pinkH: '#ffc2dd', pinkL: '#dc4587', red: '#ff5f63', redH: '#ffaba6', redL: '#cc2f42', sky: '#5cc8ff', skyH: '#b9ebff', skyL: '#2a8fd8',
  mint: '#4fe3b0', mintH: '#b0ffdf', mintL: '#1ba67a', grape: '#b57bff', grapeH: '#dfc4ff', grapeL: '#7f43d6', stone: '#c9bfe0', stoneH: '#f0eaff', stoneL: '#8e80b4', s1: '#38216a', s2: '#492e85', s3: '#5d3ea4', well: '#26134b', w: '#ffffff',
};
/** p(d, fill, stroke width) — an outlined shape; f(d, fill) — a flat one; l(d, colour, width) — a line */
const p = (d, fill, sw = 5) => `<path d="${d}" fill="${fill}" stroke="${K}" stroke-width="${sw}"/>`;
const f = (d, fill, o = 1) => `<path d="${d}" fill="${fill}"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const l = (d, col = K, sw = 4) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
const ci = (x, y, r, fill, sw = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}"` : ''}/>`;
const el = (x, y, rx, ry, fill, sw = 5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}"` : ''}/>`;
const r = (x, y, w, h, rx, fill, sw = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"${sw ? ` stroke="${K}" stroke-width="${sw}"` : ''}/>`;
const g = (tf, body) => `<g transform="${tf}">${body}</g>`;
const pol = (x, y, rad, a) => [x + Math.cos(a) * rad, y + Math.sin(a) * rad].map((v) => Math.round(v * 10) / 10);
const save = (name, w, h, body) => writeFileSync(`${OUT}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`);

/** The lawn an attraction stands on. */
const lawn = (cx = 120, y = 214, rx = 108) =>
  el(cx, y + 5, rx, 19, K, 0) +
  p(`M${cx - rx} ${y} C${cx - rx} ${y - 14} ${cx - rx * 0.6} ${y - 20} ${cx} ${y - 20} C${cx + rx * 0.6} ${y - 20} ${cx + rx} ${y - 14} ${cx + rx} ${y} C${cx + rx} ${y + 13} ${cx + rx * 0.5} ${y + 18} ${cx} ${y + 18} C${cx - rx * 0.5} ${y + 18} ${cx - rx} ${y + 13} ${cx - rx} ${y} Z`, c.limeL, 4.5) +
  f(`M${cx - rx + 4} ${y - 3} C${cx - rx + 8} ${y - 12} ${cx - rx * 0.6} ${y - 17.500} ${cx} ${y - 17.500} C${cx + rx * 0.6} ${y - 17.500} ${cx + rx - 8} ${y - 12} ${cx + rx - 4} ${y - 3} C${cx + rx * 0.7} ${y + 5} ${cx + rx * 0.4} ${y + 8} ${cx} ${y + 8} C${cx - rx * 0.4} ${y + 8} ${cx - rx * 0.7} ${y + 5} ${cx - rx + 4} ${y - 3} Z`, c.lime) +
  l(`M${cx - rx * 0.8} ${y - 1} l4 -6 l4 6 M${cx + rx * 0.72} ${y + 1} l4 -6 l4 6 M${cx + rx * 0.3} ${y + 4} l3 -5 l3 5`, c.limeL, 3);
/** Крашик's small face: eyes, smile (for windows and far figures). */
const face = (x, y, s, mood = 'idle') => g(`translate(${x} ${y}) scale(${s})`, mood === 'win'
  ? l('M-26 2 Q-16 -14 -6 2 M8 1 Q19 -16 30 1', K, 7) + p('M-16 16 Q3 24 22 15 Q20 40 3 40 Q-14 40 -16 16 Z', '#5b1740', 5) + f('M-7 34 Q3 24 14 33 Q9 38 3 38 Q-3 38 -7 34 Z', c.red)
  : el(-15, -2, 13, 15.500, c.w) + el(18, -3, 14, 17, c.w) + el(-12, 1, 6.500, 8, K, 0) + el(21, 0, 7, 9, K, 0) + ci(-9.500, -2.500, 2.600, c.w, 0) + ci(24, -3.500, 2.800, c.w, 0) + p('M-15 22 Q3 30 21 20 Q19 40 3 40 Q-13 40 -15 22 Z', '#5b1740', 5) + f('M-6 36 Q3 27 13 35 Q8 38 3 38 Q-2 38 -6 36 Z', c.red));
/** Крашик lying on a ring of radius R centred at (x, y) — the `drape` pose of src/components/goo/Krash.tsx. */
const drape = (x, y, R, mood) => { const s = R / 150; return g(`translate(${x - 160 * s} ${y - 262 * s}) scale(${s})`,
  `<path d="M152 12 C146 -2 168 -8 174 3 C179 12 170 16 174 24 C218 29 246 56 250 97 C264 104 280 116 290 132 C300 148 290 158 282 150 C276 144 272 150 274 164 C276 180 258 182 257 166 C256 152 248 146 240 150 C232 154 236 176 226 178 C215 180 219 156 210 148 C196 137 176 134 160 134 C142 134 124 138 112 146 C102 153 107 192 94 193 C81 194 86 160 78 152 C71 145 64 150 64 160 C64 172 49 172 50 158 C51 148 46 146 40 152 C32 160 22 150 30 134 C40 116 58 104 70 97 C74 58 102 30 146 26 C152 24 155 20 152 12 Z" fill="${c.lime}" stroke="${K}" stroke-width="10"/>` +
  f('M243 104 C240 72 226 50 206 38 C222 62 225 88 221 110 C244 117 264 127 279 142 C273 126 258 112 243 104 Z', '#6fc81b') + l('M86 84 Q96 54 124 43', '#e4ff9a', 11) + face(160, 80, 1.55, mood)); };
/** Striped awning with scallops: from x, width w, top y, height h, stripe colours. */
const awning = (x, y, w, h, n, a, b, inset = 14) => {
  const s = w / n, t = (w - inset * 2) / n; let out = '';
  for (let i = 0; i < n; i++) out += f(`M${x + inset + i * t} ${y} h${t} L${x + (i + 1) * s} ${y + h} h${-s} Z`, i % 2 ? b : a);
  out += l(`M${x + inset + 5} ${y + 5} H${x + w - inset - 5}`, '#fff', 4) ;
  out += `<path d="M${x + inset} ${y} H${x + w - inset} L${x + w} ${y + h} H${x} Z" fill="none" stroke="${K}" stroke-width="5"/>`;
  for (let i = 0; i < n; i++) out += p(`M${x + i * s} ${y + h} h${s} v${s * 0.28} a${s / 2} ${s / 2} 0 0 1 ${-s} 0 Z`, i % 2 ? b : a, 4);
  return out;
};
const flag = (x, y, h, col, dir = 1) => l(`M${x} ${y} V${y - h}`, K, 7) + l(`M${x} ${y} V${y - h + 1}`, c.stoneH, 2.500) + p(`M${x} ${y - h} q${10 * dir} -5 ${18 * dir} 1 q${7 * dir} 5 ${15 * dir} 2 l${-5 * dir} 9 l${7 * dir} 8 q${-9 * dir} 4 ${-18 * dir} -1 q${-8 * dir} -4 ${-17 * dir} 0 Z`, col, 4);
const gloss = (x, y, w = 16, a = -14) => `<rect x="${x}" y="${y}" width="${w}" height="${w * 0.36}" rx="${w * 0.18}" fill="#fff" opacity=".85" transform="rotate(${a} ${x} ${y})"/>`;
const bulbs = (x1, y1, x2, y2, n, sag = 0) => { let s = ''; for (let i = 0; i < n; i++) { const t = n === 1 ? 0.5 : i / (n - 1); s += ci(Math.round((x1 + (x2 - x1) * t) * 10) / 10, Math.round((y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag) * 10) / 10, 4.300, i % 2 ? c.w : c.sunH, 3); } return s; };
const die = (x, y, s, a, col, lo, hi, pips) => g(`translate(${x} ${y}) rotate(${a})`, p(`M${-s} ${-s * 0.6} L0 ${-s * 1.1} L${s} ${-s * 0.6} V${s * 0.55} L0 ${s * 1.1} L${-s} ${s * 0.55} Z`, col) + f(`M${-s} ${-s * 0.6} L0 ${-s * 1.1} L${s} ${-s * 0.6} L0 ${-s * 0.1} Z`, hi) + f(`M${s} ${-s * 0.6} V${s * 0.55} L0 ${s * 1.1} V${-s * 0.1} Z`, lo) + `<path d="M${-s} ${-s * 0.6} L0 ${-s * 0.1} L${s} ${-s * 0.6} M0 ${-s * 0.1} V${s * 1.1} M${-s} ${-s * 0.6} L0 ${-s * 1.1} L${s} ${-s * 0.6} V${s * 0.55} L0 ${s * 1.1} L${-s} ${s * 0.55} Z" fill="none" stroke="${K}" stroke-width="5"/>` + pips);

/* ------------------------------------------------------------------ attractions, 240 × 236 */
const A = {};
A.upgrader = () => {
  const x = 120, y = 126, R = 64; let seg = '';
  for (let i = 0; i < 10; i++) { const a0 = (i / 10) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 10) * Math.PI * 2 - Math.PI / 2; const [x0, y0] = pol(x, y, R - 9, a0), [x1, y1] = pol(x, y, R - 9, a1); seg += p(`M${x} ${y} L${x0} ${y0} A${R - 9} ${R - 9} 0 0 1 ${x1} ${y1} Z`, [c.sun, c.grape, c.pink, c.grape, c.sky, c.grape, c.orange, c.grape, c.mint, c.grape][i], 3.500); }
  let bu = ''; for (let i = 0; i < 16; i++) { const [bx, by] = pol(x, y, R - 3.500, (i / 16) * Math.PI * 2 + 0.2); bu += ci(bx, by, 3.600, i % 2 ? c.w : c.sun, 2.500); }
  return lawn() + l(`M${x} ${y} L62 208 M${x} ${y} L178 208`, K, 20) + l(`M${x} ${y} L62 208 M${x} ${y} L178 208`, c.stone, 11) + l(`M${x - 4} ${y} L60 200`, c.stoneH, 3) + l('M76 186 H164', K, 15) + l('M76 186 H164', c.stoneL, 6.500)
    + ci(x, y, R + 7, c.s3) + ci(x, y, R, c.well, 4) + seg + bu + ci(x, y, 21, c.sunH) + ci(x, y, 17, c.sun, 0) + p(`M${x} ${y - 12} l12 12 h-7 v9 h-10 v-9 h-7 Z`, c.lime, 4)
    + p('M48 206 H92 L98 220 H42 Z', c.grape) + p('M148 206 H192 L198 220 H142 Z', c.grape) + drape(x, y, R + 8, 'win');
};
A.crash = () => {
  let lat = ''; for (let i = 0; i < 5; i++) lat += `M168 ${62 + i * 29} L204 ${91 + i * 29} M204 ${62 + i * 29} L168 ${91 + i * 29} M168 ${62 + i * 29} H204 `;
  return lawn() + l('M168 52 V208 M204 52 V208', K, 12) + l(lat, K, 8) + l('M168 54 V206 M204 54 V206', c.red, 5) + l(lat, c.redH, 2.500) + p('M160 40 H212 V54 H160 Z', c.red) + p('M176 40 V26 H196 V40', c.sun, 4) + ci(186, 20, 7, c.sunH, 4)
    + l('M168 92 H136', K, 13) + l('M168 92 H138', c.sun, 6)
    + p('M44 200 L54 184 H150 L160 200 V212 H44 Z', c.stoneL) + f('M56 187 H148 L154 196 H50 Z', c.stone)
    // rocket
    + p('M70 130 C48 140 42 160 44 182 C56 172 66 170 78 170 Z', c.orange) + p('M128 130 C150 140 156 160 154 182 C142 172 132 170 120 170 Z', c.orange) + p('M84 170 H114 L120 186 H78 Z', c.stoneL)
    + p('M99 12 C128 34 140 72 134 112 C132 136 126 156 118 172 H80 C72 156 66 136 64 112 C58 72 70 34 99 12 Z', c.w) + f('M126 60 C134 90 130 132 114 169 H104 C118 132 124 92 116 42 C120 47 123 53 126 60 Z', c.stone)
    + p('M99 12 C112 22 122 35 128 50 Q99 62 70 50 C76 35 86 22 99 12 Z', c.red) + l('M84 34 Q88 27 93 23', c.redH, 5) + ci(99, 96, 27, c.sun) + ci(99, 96, 20, c.skyL, 4) + `<clipPath id="w"><circle cx="99" cy="96" r="18"/></clipPath><g clip-path="url(#w)">` + p('M99 78 C118 80 122 96 122 120 H76 C76 96 80 80 99 78 Z', c.lime, 4) + `</g>` + face(97, 95, 0.5) + p('M76 146 H122 L119 158 H79 Z', c.red, 4)
    // smoke
    + [[40, 200, 15], [62, 207, 17], [150, 204, 16], [132, 210, 14], [90, 211, 16], [112, 212, 14], [172, 208, 11], [24, 208, 10]].map(([x, y, q]) => ci(x, y, q + 2.500, K, 0)).join('') + [[40, 200, 15], [62, 207, 17], [150, 204, 16], [132, 210, 14], [90, 211, 16], [112, 212, 14], [172, 208, 11], [24, 208, 10]].map(([x, y, q]) => ci(x, y, q - 2, c.stoneH, 0)).join('') + l('M32 194 q5 -6 11 -5 M142 198 q4 -6 11 -6 M54 200 q4 -5 9 -5', '#fff', 4);
};
A.machines = () => lawn() + r(54, 86, 132, 124, 10, c.orange) + f('M57 196 H183 V204 Q183 207.500 178 207.500 H62 Q57 207.500 57 204 Z', c.orangeL)
  + r(66, 92, 108, 74, 6, c.well, 4.500) + f('M69 95 H171 V163 H69 Z', '#3b6fb8') + f('M69 95 H110 L84 163 H69 Z', c.skyL)
  + l('M120 92 V112', K, 7) + l('M120 92 V112', c.stone, 3) + p('M110 110 H130 V120 H110 Z', c.sun, 4) + l('M113 121 C100 126 100 136 106 142 M127 121 C140 126 140 136 134 142', K, 9) + l('M113 121 C100 126 100 136 106 142 M127 121 C140 126 140 136 134 142', c.stone, 3.500)
  + `<clipPath id="g"><rect x="68.500" y="94.500" width="103" height="69" rx="4"/></clipPath><g clip-path="url(#g)">` + [[78, 158, c.pink], [98, 160, c.sun], [119, 158, c.lime], [140, 160, c.grape], [161, 157, c.red], [88, 144, c.mint], [109, 145, c.orange], [150, 144, c.sky]].map(([x, y, col]) => ci(x, y, 11, c.w, 3.500) + f(`M${x - 10} ${y} A10 10 0 0 0 ${x + 10} ${y} Z`, col) + l(`M${x - 11} ${y} H${x + 11}`, K, 3)).join('') + `</g>`
  + ci(120, 133, 9, c.sun, 3.500) + l('M76 104 L88 98', '#fff', 5) + l('M74 116 L98 104', '#fff', 4)
  + r(72, 176, 44, 24, 5, c.well, 4) + f('M76 180 H112 V186 H76 Z', K, 0.6) + p('M136 180 h28 v14 h-28 Z', c.sunH, 4) + ci(144, 187, 4, c.red, 2.500) + l('M157 180 V170', K, 6) + ci(157, 168, 6, c.red, 3.500)
  + awning(34, 46, 172, 34, 8, c.orange, c.w, 34) + p('M68 46 C84 20 104 12 120 12 C136 12 156 20 172 46 Z', c.orange) + f('M95 43.500 C100 24 110 15 120 14.500 C130 15 140 24 145 43.500 Z', c.w) + l('M68 46 C84 20 104 12 120 12 C136 12 156 20 172 46 M95 46 C100 24 110 14 120 12 C130 14 140 24 145 46', K, 4.500) + ci(120, 10, 6, c.sun, 4) + gloss(82, 36, 14, -40);
A.mines = () => {
  // a fenced lawn in perspective, one sod lifted by a bomb
  const row = (y, h, x0, x1, X0, X1, skip) => { let s = ''; for (let i = 0; i < 4; i++) { const a = x0 + ((x1 - x0) / 4) * i, b = x0 + ((x1 - x0) / 4) * (i + 1), A0 = X0 + ((X1 - X0) / 4) * i, B0 = X0 + ((X1 - X0) / 4) * (i + 1); s += i === skip ? p(`M${a + 2} ${y} H${b - 2} L${B0 - 2} ${y + h} H${A0 + 2} Z`, c.well, 4) : p(`M${a + 2} ${y} H${b - 2} L${B0 - 2} ${y + h} H${A0 + 2} Z`, c.lime, 4) + f(`M${A0 + 4} ${y + h - 5} H${B0 - 4} L${B0 - 3.500} ${y + h - 2} H${A0 + 3.500} Z`, c.limeL); } return s; };
  const post = (x, y, h) => p(`M${x - 7} ${y} V${y - h} L${x} ${y - h - 9} L${x + 7} ${y - h} V${y} Z`, c.orangeH, 4) + f(`M${x + 1} ${y - 3} V${y - h - 3} L${x + 4.500} ${y - h + 1} V${y - 3} Z`, c.orange);
  return el(120, 219, 112, 16, K, 0) + p('M40 112 H200 L232 214 H8 Z', c.limeL) + l('M44 104 H196', K, 13) + l('M44 104 H196', c.orange, 6) + [48, 84, 120, 156, 192].map((x) => post(x, 120, 24)).join('')
    + row(124, 22, 46, 194, 37, 203, 9) + row(150, 25, 36, 204, 27, 213, 2) + row(179, 29, 25, 215, 14, 226, 0)
    // bomb
    + el(142, 172, 22, 7, K, 0) + l('M149 126 C152 110 166 108 171 117', K, 9) + l('M149 126 C152 110 166 108 171 117', c.orangeH, 3.500) + p('M171 104 l4 7 8 -2 -3 8 7 5 -8 3 1 8 -7 -4 -6 6 -1 -8 -8 -1 5 -7 -5 -6 8 -1 Z', c.sun, 3.500) + p('M138 124 L154 120 L157 132 L141 136 Z', c.grapeL, 4) + ci(140, 150, 24, c.grape) + f('M161 140 A23 23 0 0 1 128 170 C146 170 160 158 161 140 Z', c.grapeL) + gloss(124, 141, 15, -38)
    + l('M128 149 l8 4 M154 147 l-8 5', K, 4) + ci(134, 156, 3, K, 0) + ci(149, 155, 3, K, 0) + l('M136 165 q5 -4 11 -1', K, 3.500)
    // skull sign
    + l('M54 190 V112', K, 13) + l('M54 190 V112', c.orange, 6) + p('M22 74 L54 44 L88 72 L78 118 H32 Z', c.sun) + f('M30 77 L54 53 L79 74 L76 85 L54 63 L32 86 Z', c.sunH) + p('M54 72 c13 0 19 8 18 18 c0 6 -4 8 -6 9 v7 h-24 v-7 c-3 -1 -6 -4 -6 -9 c0 -10 6 -18 18 -18 Z', c.w, 4) + el(47, 90, 4.500, 5.500, K, 0) + el(62, 90, 4.500, 5.500, K, 0) + l('M50 106 v-5 M58 106 v-5', K, 3);
};
A.battle = () => {
  const arch = (x, y, w, h) => p(`M${x} ${y} V${y - h} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y} Z`, c.well, 4);
  return lawn() + flag(46, 110, 62, c.sky) + flag(194, 110, 62, c.pink, -1)
    + p('M24 104 H216 L208 208 H32 Z', c.red) + f('M26.500 104 H213.500 L213 114 H27 Z', c.redH) + f('M30.500 190 H209.500 L208 205.500 H32.500 Z', c.redL)
    + [24, 52, 80, 108, 136, 164, 192].map((x) => p(`M${x} 104 v-16 h20 v16 Z`, c.red, 4.500)).join('') + l('M29 148 H211', K, 4)
    + arch(40, 142, 20, 14) + arch(70, 142, 20, 14) + arch(150, 142, 20, 14) + arch(180, 142, 20, 14)
    + p('M84 208 V168 a36 36 0 0 1 72 0 V208 Z', c.sun) + p('M94 208 V170 a26 26 0 0 1 52 0 V208 Z', c.well, 4) + l('M108 206 V150 M120 206 V146 M132 206 V150 M96 176 H144', c.stoneL, 4)
    + arch(40, 192, 22, 16) + arch(178, 192, 22, 16)
    + g('translate(120 84)', g('rotate(-42)', p('M-9 -66 L0 -82 L9 -66 V22 H-9 Z', c.w) + f('M1 -76 L6 -66 V19 H1 Z', c.stone) + p('M-24 20 H24 V32 H-24 Z', c.sun, 4.500) + p('M-7 32 H7 V52 H-7 Z', c.orange, 4.500) + ci(0, 56, 8, c.sun, 4.500)) + g('rotate(42)', p('M-9 -66 L0 -82 L9 -66 V22 H-9 Z', c.skyH) + f('M1 -76 L6 -66 V19 H1 Z', c.sky) + p('M-24 20 H24 V32 H-24 Z', c.sun, 4.500) + p('M-7 32 H7 V52 H-7 Z', c.orange, 4.500) + ci(0, 56, 8, c.sun, 4.500)));
};
A.dice = () => lawn() + r(46, 138, 148, 70, 6, c.sunL) + f('M49 190 H191 V205 H49 Z', c.orangeL) + r(58, 104, 124, 52, 0, c.well, 4.500) + l('M54 100 V160 M186 100 V160', K, 13) + l('M54 100 V160 M186 100 V160', c.sunH, 6)
  + `<clipPath id="k"><rect x="62" y="104" width="116" height="49"/></clipPath><g clip-path="url(#k)">` + p('M120 109 C150 109 158 133 158 170 H82 C82 133 90 109 120 109 Z', c.lime, 4.500) + l('M94 135 Q98 121 110 117', '#e4ff9a', 5) + face(119, 131, 0.58, 'win') + `</g>`
  + p('M40 152 H200 V168 H40 Z', c.sun) + f('M43 154.500 H197 V159 H43 Z', c.sunH) + [[62, c.red], [86, c.orange], [110, c.sunH], [134, c.lime], [158, c.sky], [182, c.grape]].map(([x, col]) => p(`M${x - 8} 178 h12 v12 h-12 Z`, col, 3.500)).join('')
  + awning(30, 76, 180, 28, 8, c.sun, c.w, 14)
  + die(88, 46, 27, -10, c.sky, c.skyL, c.skyH, el(0, -16, 6, 3.500, K, 0) + el(-14, 2, 3.500, 4.500, K, 0) + el(-14, 18, 3.500, 4.500, K, 0) + el(8, 18, 3.300, 4.300, K, 0) + el(14, 8, 3.300, 4.300, K, 0) + el(19, -2, 3.300, 4.300, K, 0))
  + die(150, 50, 22, 12, c.pink, c.pinkL, c.pinkH, el(0, -13, 5, 3, K, 0) + el(-11, 7, 3.300, 4.300, K, 0) + el(7, 15, 3, 4, K, 0) + el(15, 0, 3, 4, K, 0));
A.button = () => {
  let haz = ''; for (let i = 0; i < 8; i++) haz += f(`M${44 + i * 22} 190 l11 -22 h11 l-11 22 Z`, K);
  return lawn() + p('M34 190 H206 L214 212 H26 Z', c.stoneL) + f('M37 193 H203 L206 199 H34 Z', c.stone) + `<clipPath id="h"><path d="M44 168 H196 V190 H44 Z"/></clipPath>` + p('M44 168 H196 V190 H44 Z', c.sun) + `<g clip-path="url(#h)">${haz}</g><path d="M44 168 H196 V190 H44 Z" fill="none" stroke="${K}" stroke-width="5"/>`
    + el(120, 158, 84, 24, c.stoneL) + el(120, 152, 84, 24, c.stone) + el(120, 149, 66, 18, c.well, 4.500)
    + p('M58 146 C58 92 84 68 120 68 C156 68 182 92 182 146 C182 158 154 166 120 166 C86 166 58 158 58 146 Z', c.red) + f('M179.500 146 C179.500 156 153 163.500 120 163.500 C87 163.500 60.500 156 60.500 146 C62 138 64 138 66 142 C76 150 98 154 120 154 C142 154 164 150 174 142 C177 138 179 140 179.500 146 Z', c.redL) + l('M76 118 C80 98 92 88 108 84', c.redH, 10) + ci(72, 134, 4.500, c.redH, 0)
    + l('M120 46 V16 M76 58 L60 32 M164 58 L180 32 M44 92 L18 78 M196 92 L222 78', K, 12) + l('M120 46 V16 M76 58 L60 32 M164 58 L180 32 M44 92 L18 78 M196 92 L222 78', c.sun, 5.500)
    + g('translate(122 116)', l('M0 -18 V14 M-13 2 L0 16 L13 2', K, 15) + l('M0 -18 V14 M-13 2 L0 16 L13 2', '#fff', 7));
};
A.bottle = () => {
  const cols = [c.red, c.w, c.sun, c.w, c.sky, c.w, c.pink, c.w]; let seg = '';
  for (let i = 0; i < 8; i++) { const a0 = (i / 8) * Math.PI * 2 + 0.2, a1 = ((i + 1) / 8) * Math.PI * 2 + 0.2; const q = (a) => `${(120 + Math.cos(a) * 88).toFixed(1)} ${(164 + Math.sin(a) * 25).toFixed(1)}`; seg += p(`M120 164 L${q(a0)} A88 25 0 0 1 ${q(a1)} Z`, cols[i], 3); }
  return lawn() + p('M24 166 C24 166 30 200 42 206 C80 216 160 216 198 206 C210 200 216 166 216 166 Z', c.mint) + f('M34 192 C37 200 40 203 44 204 C80 213 160 213 196 204 C200 203 203 200 206 192 C160 206 80 206 34 192 Z', c.mintL) + [[62, 206], [100, 211], [140, 211], [178, 206]].map(([x, y]) => l(`M${x} ${y} V${y - 22}`, K, 3)).join('')
    + el(120, 164, 97, 30, c.mintH) + seg + el(120, 164, 88, 25, 'none', 4.500)
    + l('M120 156 V62', K, 15) + l('M120 156 V62', c.stoneH, 7)
    + g('translate(120 142) rotate(-18)', el(4, 20, 62, 7, K, 0) + p('M-66 -22 H10 C26 -22 30 -12 46 -11 H70 V11 H46 C30 12 26 22 10 22 H-66 C-73 22 -73 -22 -66 -22 Z', c.mint) + f('M-66 9 H10 C26 10 32 3 46 4 H68 V8.500 H46 C30 9 26 19.500 10 19.500 H-66 C-69 19 -70 14 -70 9 Z', c.mintL) + p('M-44 -22 H-6 V22 H-44 Z', c.w, 4.500) + p('M-25 -10 l4 7 8 1 -6 6 1 8 -7 -4 -7 4 1 -8 -6 -6 8 -1 Z', c.pink, 3) + p('M68 -14 H84 V14 H68 Z', c.orange, 4.500) + l('M6 -13 Q20 -13 26 -6', '#fff', 5))
    + `<path d="M34 72 C40 32 78 12 120 12 C162 12 200 32 206 72 Z" fill="${c.w}" stroke="${K}" stroke-width="5"/>` + f('M63 69.500 C66 40 88 18 112 14.500 C76 17 42 36 36.500 69.500 Z M100 69.500 C101 40 110 18 120 14.500 C130 18 139 40 140 69.500 Z M177 69.500 C174 40 152 18 128 14.500 C164 17 198 36 203.500 69.500 Z', c.mint) + l('M63 72 C66 40 90 18 120 12 C150 18 174 40 177 72 M100 72 C101 40 110 20 120 12 C130 20 139 40 140 72 M34 72 C40 32 78 12 120 12 C162 12 200 32 206 72', K, 4)
    + [[34, 30, c.mint], [63, 37, c.w], [100, 40, c.mint], [140, 37, c.w], [177, 29, c.mint]].map(([x, w, col]) => p(`M${x} 72 h${w} q${-w / 2} ${w * 0.5} ${-w} 0 Z`, col, 4)).join('') + ci(120, 10, 6, c.pink, 4);
};
A.fuse = () => lawn() + r(50, 158, 140, 50, 8, c.grape) + f('M53 192 H187 V200 Q187 205.500 181 205.500 H59 Q53 205.500 53 200 Z', c.grapeL) + l('M53 176 H94 M146 176 H187 M74 161 V176 M166 161 V176 M64 176 V190 M176 176 V190', c.grapeL, 3.500)
  + p('M98 206 V186 a22 20 0 0 1 44 0 V206 Z', c.well, 4.500) + p('M108 206 C102 194 114 192 114 182 C124 186 122 192 128 194 C134 198 134 204 131 206 Z', c.orange, 3.500) + f('M115 205 C113 199 119 198 120 193 C125 197 127 201 125 205 Z', c.sunH)
  // pipes
  + l('M60 100 V74 C60 58 74 56 84 56 M180 100 V74 C180 58 166 56 156 56', K, 19) + l('M60 100 V74 C60 58 74 56 84 56 M180 100 V74 C180 58 166 56 156 56', c.stone, 10) + p('M44 92 H76 L70 112 H50 Z', c.sun) + p('M164 92 H196 L190 112 H170 Z', c.pink) + ci(60, 84, 10, c.red, 4) + ci(180, 84, 10, c.mint, 4)
  // flask
  + p('M100 24 H140 V72 L178 142 C184 154 176 164 164 164 H76 C64 164 56 154 62 142 L100 72 Z', c.skyH) + f('M84 106 H156 L175 143 C180 153 174 161.500 164 161.500 H76 C66 161.500 60 153 65 143 Z', c.sky) + f('M166 126 L175 143 C180 153 174 161.500 164 161.500 H76 C70 161.500 65 158 64 153 C100 158 150 156 166 126 Z', c.skyL) + l('M82 108 q10 7 19 0 t19 0 t19 0 t18 0', K, 4) + ci(100, 132, 8, c.w, 3.500) + ci(128, 142, 11, c.skyH, 3.500) + ci(146, 124, 6, c.w, 3.500) + ci(114, 118, 5, c.w, 3) + l('M108 76 L88 112', '#fff', 6) + p('M92 18 H148 V32 H92 Z', c.orange)
  + [[112, 12, 7], [130, 9, 5]].map(([x, y, q]) => ci(x, y, q, c.mintH, 3.500)).join('')
  + g('translate(198 140)', l('M0 18 V58', K, 9) + ci(0, 4, 20, c.w) + l('M0 -8 V16 M-10.500 -2 L10.500 10 M10.500 -2 L-10.500 10', c.skyL, 4.500) + ci(0, 4, 3, c.sky, 0));
A.home = () => lawn() + p('M30 110 H210 V196 Q210 208 198 208 H42 Q30 208 30 196 Z', c.orange) + f('M32.500 190 H207.500 V196 Q207.500 205.500 198 205.500 H42 Q32.500 205.500 32.500 196 Z', c.orangeL) + l('M33 134 H207 M33 160 H207 M78 112 V134 M150 134 V160 M96 160 V188 M52 134 V160 M182 160 V188 M170 112 V134', c.orangeL, 4)
  // glow and goods in the open chest
  + p('M36 112 C36 60 70 46 120 46 C170 46 204 60 204 112 Z', c.well) + f('M52 110 C56 80 80 66 120 66 C160 66 184 80 188 110 Z', c.sunL) + f('M66 110 C72 90 92 80 120 80 C148 80 168 90 174 110 Z', c.sun)
  + [[74, 104], [98, 98], [124, 94], [150, 99], [168, 105], [86, 110], [112, 106], [138, 108]].map(([x, y]) => ci(x, y, 12, c.sun, 4) + l(`M${x - 5} ${y - 4} q4 -4 9 -3`, c.sunH, 3)).join('') + p('M120 62 l16 12 -6 22 h-20 l-6 -22 Z', c.sky, 4) + f('M120 65 l12 10 -12 18 Z', c.skyH) + p('M84 78 l10 8 -4 14 h-13 l-4 -14 Z', c.pink, 3.500)
  + p('M26 60 C30 24 70 8 120 8 C170 8 210 24 214 60 L204 76 C196 48 160 38 120 38 C80 38 44 48 36 76 Z', c.orange) + f('M31 58 C36 30 74 14 120 14 C160 14 192 25 204 46 C186 32 156 24 120 24 C80 24 48 36 35 64 Z', c.orangeH) + l('M78 42 C76 30 78 20 84 13 M162 42 C164 30 162 20 156 13', K, 4)
  + p('M26 108 H214 V124 H26 Z', c.sun) + f('M29 110.500 H211 V115 H29 Z', c.sunH) + p('M62 108 H78 V208 H62 Z', c.sun, 4.500) + p('M162 108 H178 V208 H162 Z', c.sun, 4.500)
  + p('M100 206 V168 a20 20 0 0 1 40 0 V206 Z', c.well) + f('M103 205 V186 H137 V205 Z', c.sunL, 0.5) + p('M102 104 H138 V134 Q138 146 120 148 Q102 146 102 134 Z', c.stoneH) + ci(120, 122, 6.500, K, 0) + l('M120 124 V134', K, 6);

for (const [n, fn] of Object.entries(A)) save(n, 240, 236, fn());

/* ------------------------------------------------------------------ park bits */
save('pine', 80, 110, el(40, 101, 26, 7, K, 0) + p('M33 78 H47 V100 H33 Z', c.orangeL, 4.500) + p('M40 6 L60 34 H52 L68 58 H58 L74 82 H6 L22 58 H12 L28 34 H20 Z', c.mintL, 4.500) + f('M40 11 L48 22 L36 34 H28 L40 50 L28 58 H22 L34 80 H12 L26 56 H17 L33 31 H26 Z', c.mint));
save('tree', 90, 104, el(45, 96, 26, 6, K, 0) + p('M38 66 H52 L56 95 H34 Z', c.orangeL, 4.500) + p('M45 6 C60 2 72 12 72 24 C84 28 86 46 76 54 C74 68 58 74 46 68 C32 76 16 68 15 55 C3 48 6 30 18 25 C18 12 30 3 45 6 Z', c.limeL, 4.500) + f('M45 10 C56 8 66 14 67 24 C60 20 50 22 48 30 C40 26 30 30 30 40 C22 38 14 44 14 48 C8 42 11 32 21 28 C20 16 32 7 45 10 Z', c.lime) + ci(34, 50, 4, c.red, 3) + ci(58, 44, 4, c.red, 3) + ci(50, 60, 4, c.red, 3));
save('bush', 84, 46, el(42, 41, 36, 5, K, 0) + p('M8 40 C0 30 8 18 18 20 C20 8 36 4 42 14 C50 6 64 10 64 22 C76 20 84 32 76 40 Z', c.mintL, 4.500) + f('M11 34 C8 28 12 22 20 24 C22 12 36 9 41 19 C34 20 32 26 34 30 C26 26 18 28 11 34 Z', c.mint));
save('lamp', 50, 130, el(25, 122, 16, 5, K, 0) + l('M25 120 V46', K, 11) + l('M25 118 V46', c.stoneL, 5) + p('M14 122 L18 108 H32 L36 122 Z', c.stoneL, 4) + p('M9 40 H41 L36 50 H14 Z', c.stone, 4) + ci(25, 24, 17, c.sunH, 4.500) + f('M25 9.500 A14.500 14.500 0 0 1 32 36.500 C39 28 36 14 25 9.500 Z', c.sun) + gloss(14, 20, 10, -50));
save('podium', 200, 130, el(100, 122, 92, 8, K, 0) + p('M8 78 H68 V120 H8 Z', c.stone) + f('M10.500 80.500 H65.500 V88 H10.500 Z', c.stoneH) + p('M132 88 H192 V120 H132 Z', c.orange) + f('M134.500 90.500 H189.500 V97 H134.500 Z', c.orangeH) + p('M66 52 H134 V120 H66 Z', c.sun) + f('M68.500 54.500 H131.500 V63 H68.500 Z', c.sunH) + f('M68.500 110 H131.500 V117.500 H68.500 Z', c.sunL)
  + l('M93 78 L102 72 V104', K, 9) + l('M30 98 q8 -9 14 -2 q4 7 -14 15 h17', K, 7) + l('M156 100 h12 l-7 6 q10 0 8 7 q-3 5 -13 2', K, 6)
  + p('M76 44 L70 14 L87 27 L100 6 L113 27 L130 14 L124 44 Z', c.sun) + f('M76 32 L74 21 L87 31 L100 12 L113 31 L126 21 L124 32 Z', c.sunH) + ci(100, 34, 5.500, c.red, 3.500) + ci(83, 37, 3.500, c.sky, 3) + ci(117, 37, 3.500, c.sky, 3));


/* the ride itself: the rocket (its porthole is a hole for <Krash>), the pad, the chute, the bang */
save('rocket', 180, 210,
  p('M44 118 C12 130 0 158 4 192 C22 176 38 172 56 172 Z', c.orange) + f('M9 184 C9 160 20 142 42 130 L50 166 C34 166 22 172 9 184 Z', c.orangeH) + p('M136 118 C168 130 180 158 176 192 C158 176 142 172 124 172 Z', c.orange) + f('M171 184 C171 164 162 148 144 136 L134 168 C148 168 160 174 171 184 Z', c.orangeL)
  + p('M66 170 H114 L124 196 H56 Z', c.stoneL) + f('M69 172.500 H111 L113 179 H66 Z', c.stone)
  + `<path fill-rule="evenodd" d="M90 6 C132 36 148 82 142 128 C140 148 134 164 126 176 H54 C46 164 40 148 38 128 C32 82 48 36 90 6 Z M90 74 a37 37 0 1 0 .01 0 Z" fill="${c.w}" stroke="${K}" stroke-width="5"/>`
  + f('M128 62 C140 88 142 112 139.500 128 C137.500 146 132 162 124.500 173.500 H110 C126 156 130 138 130 120 C130 100 128 80 122 66 Z', c.stone)
  + p('M90 6 C108 19 122 35 131 54 Q90 76 49 54 C58 35 72 19 90 6 Z', c.red) + f('M110 24 C117 32 124 42 128 53 Q112 61 96 63 C112 54 114 38 110 24 Z', c.redL) + l('M68 34 Q75 25 83 19', c.redH, 6)
  + `<circle cx="90" cy="111" r="41" fill="none" stroke="${K}" stroke-width="15"/><circle cx="90" cy="111" r="41" fill="none" stroke="${c.sun}" stroke-width="7"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const [x, y] = pol(90, 111, 41, (i / 8) * Math.PI * 2 + 0.39); return ci(x, y, 2, K, 0); }).join('')
  + l('M60 110 A31 31 0 0 1 76 84', '#fff', 6) + l('M64 121 l.1 .1', '#fff', 6)
  + p('M44 156 C72 166 108 166 136 156 L131 169 C108 177 72 177 49 169 Z', c.red, 4) + p('M90 158 l3.500 6 6.500 .8 -5 4.600 1.300 6.600 -6.300 -3.200 -6.300 3.200 1.300 -6.600 -5 -4.600 6.500 -.8 Z', c.sun, 3) );
{
  let lat = ''; for (let i = 0; i < 6; i++) lat += `M300 ${34 + i * 34} L340 ${68 + i * 34} M340 ${34 + i * 34} L300 ${68 + i * 34} M300 ${34 + i * 34} H340 `;
  const tuft = (x, y) => l(`M${x} ${y} l5 -8 l5 8`, c.limeL, 3.500);
  save('pad', 1100, 290, g('translate(335 0)',
    // far fence and trees
    p('M-345 230 C-250 200 -120 232 -10 226 C60 204 130 222 210 214 S380 204 470 222 S680 206 780 226 V300 H-345 Z', c.mintL) + [[-60, 138, 0.9], [-190, 146, 0.8], [-290, 130, 1], [490, 140, 0.9], [610, 128, 1], [700, 146, 0.8]].map(([x, y, q]) => g(`translate(${x} ${y}) scale(${q})`, p('M33 78 H47 V100 H33 Z', c.orangeL, 4.500) + p('M40 6 L60 34 H52 L68 58 H58 L74 82 H6 L22 58 H12 L28 34 H20 Z', c.mintL, 4.500) + f('M40 11 L48 22 L36 34 H28 L40 50 L28 58 H22 L34 80 H12 L26 56 H17 L33 31 H26 Z', c.mint))).join('') + g('translate(6 142) scale(.82)', p('M33 78 H47 V100 H33 Z', c.orangeL, 4.500) + p('M40 6 L60 34 H52 L68 58 H58 L74 82 H6 L22 58 H12 L28 34 H20 Z', c.mintL, 4.500) + f('M40 11 L48 22 L36 34 H28 L40 50 L28 58 H22 L34 80 H12 L26 56 H17 L33 31 H26 Z', c.mint)) + g('translate(398 128)', p('M33 78 H47 V100 H33 Z', c.orangeL, 4.500) + p('M40 6 L60 34 H52 L68 58 H58 L74 82 H6 L22 58 H12 L28 34 H20 Z', c.mintL, 4.500) + f('M40 11 L48 22 L36 34 H28 L40 50 L28 58 H22 L34 80 H12 L26 56 H17 L33 31 H26 Z', c.mint))
    + p('M-345 242 C-240 226 -120 250 -10 246 C80 226 160 238 230 236 S380 230 470 244 S660 232 780 246 V300 H-345 Z', c.lime) + f('M-345 260 C-240 246 -120 266 -10 262 C80 246 160 256 230 254 S380 250 470 262 S660 250 780 264 V300 H-345 Z', c.limeL, 0.55) + tuft(-60, 268) + tuft(-150, 260) + tuft(-240, 276) + tuft(520, 268) + tuft(600, 260) + tuft(690, 276) + tuft(30, 256) + tuft(70, 272) + tuft(404, 258) + tuft(436, 274) + tuft(118, 282) + tuft(356, 284)
    // tower with the arm
    + l('M300 26 V252 M340 26 V252', K, 14) + l(lat, K, 9) + l('M300 28 V250 M340 28 V250', c.red, 6) + l(lat, c.redH, 3) + p('M290 14 H350 V30 H290 Z', c.red) + f('M292.500 16.500 H347.500 V21 H292.500 Z', c.redH) + p('M310 14 V0 H330 V14', c.sun, 4.500)
    + l('M300 118 H266', K, 17) + l('M300 118 H268', c.sun, 9) + p('M258 106 H270 V130 H258 Z', c.stone, 4)
    // fuel tank with a goo drop
    + l('M108 190 H168', K, 15) + l('M108 190 H170', c.stone, 7) + p('M62 170 C62 156 112 156 112 170 V244 C112 256 62 256 62 244 Z', c.grape) + f('M100 162 C106 164 109.500 167 109.500 170 V244 C109.500 249 104 251 96 252 C102 236 104 190 100 162 Z', c.grapeL) + p('M62 170 C62 182 112 182 112 170 C112 156 62 156 62 170 Z', c.grapeH, 4.500) + p('M87 194 C95 206 100 212 100 220 A13 13 0 0 1 74 220 C74 212 79 206 87 194 Z', c.lime, 4) + gloss(70, 190, 12, 90)
    // platform
    + el(215, 258, 92, 17, K, 0) + p('M138 232 H292 L306 262 H124 Z', c.stoneL) + f('M141 234.500 H289 L293 243 H137 Z', c.stone) + p('M160 222 H270 L280 236 H150 Z', c.sun) + `<clipPath id="pz"><path d="M160 222 H270 L280 236 H150 Z"/></clipPath><g clip-path="url(#pz)">${[0, 1, 2, 3, 4, 5].map((i) => f(`M${152 + i * 24} 238 l10 -18 h11 l-10 18 Z`, K)).join('')}</g><path d="M160 222 H270 L280 236 H150 Z" fill="none" stroke="${K}" stroke-width="5"/>`));
}
save('chute', 150, 120, l('M14 62 L66 116 M44 66 L70 116 M106 66 L80 116 M136 62 L84 116', K, 3.500) + p('M8 62 C10 26 40 6 75 6 C110 6 140 26 142 62 C132 52 120 52 109 62 C99 52 86 52 75 62 C64 52 51 52 41 62 C30 52 18 52 8 62 Z', c.w) + f('M41 58 C46 34 58 16 75 9 C92 16 104 34 109 58 C99 50 86 50 75 58 C64 50 51 50 41 58 Z', c.pink) + f('M11 55 C15 30 38 12 64 9 C46 20 37 38 35 54 C28 50 18 50 11 55 Z', c.pinkH) + l('M41 62 C46 36 58 16 75 7 C92 16 104 36 109 62 M75 62 V8', K, 3.500) + gloss(24, 36, 14, -50));
{
  const star = (n, R1, R2, cx, cy, k) => { let d = ''; for (let i = 0; i < n * 2; i++) { const [x, y] = pol(cx, cy, (i % 2 ? R2 : R1) * (1 + (((i * 7919) % 13) - 6) * k), (i / (n * 2)) * Math.PI * 2 - 1.5); d += `${i ? 'L' : 'M'}${x} ${y} `; } return d + 'Z'; };
  const puffs = [[44, 92, 26], [66, 54, 24], [112, 38, 24], [162, 46, 26], [200, 84, 28], [206, 128, 24], [172, 168, 26], [122, 180, 26], [72, 164, 26], [40, 130, 22]];
  save('bang', 250, 216, puffs.map(([x, y, q]) => ci(x, y, q + 4, K, 0)).join('') + puffs.map(([x, y, q]) => ci(x, y, q - 1, c.stoneH, 0)).join('') + puffs.map(([x, y, q]) => l(`M${x - q * 0.55} ${y - q * 0.2} q${q * 0.1} -${q * 0.4} ${q * 0.5} -${q * 0.45}`, '#fff', 5)).join('') + p(star(12, 96, 62, 124, 108, 0.018), c.red) + p(star(12, 76, 50, 124, 108, 0.018), c.sun, 4) + f(star(12, 56, 42, 124, 108, 0.014), c.sunH));
}

/* ------------------------------------------------------------------ Краш: one sprite sheet for the sky canvas (src/components/CrashStage.tsx reads these boxes) */
const sp = [];
const put = (id, w, h, body) => sp.push({ id, w, h, body });
const cloud = (w, h, fill, lo) => p(`M${w * 0.1} ${h * 0.86} C${-w * 0.02} ${h * 0.8} ${w * 0.02} ${h * 0.5} ${w * 0.16} ${h * 0.52} C${w * 0.16} ${h * 0.2} ${w * 0.4} ${h * 0.06} ${w * 0.5} ${h * 0.3} C${w * 0.62} ${h * 0.1} ${w * 0.84} ${h * 0.24} ${w * 0.82} ${h * 0.5} C${w * 0.98} ${h * 0.48} ${w * 1.02} ${h * 0.8} ${w * 0.9} ${h * 0.86} Z`, fill, 5) + f(`M${w * 0.1} ${h * 0.82} C${w * 0.05} ${h * 0.78} ${w * 0.05} ${h * 0.72} ${w * 0.08} ${h * 0.68} C${w * 0.3} ${h * 0.78} ${w * 0.7} ${h * 0.78} ${w * 0.93} ${h * 0.66} C${w * 0.96} ${h * 0.74} ${w * 0.94} ${h * 0.8} ${w * 0.9} ${h * 0.82} Z`, lo);
put('cloudA', 190, 92, cloud(190, 92, c.grapeH, c.grape) + gloss(64, 34, 22, -24));
put('cloudB', 130, 66, cloud(130, 66, c.stoneH, c.stone) + gloss(44, 25, 16, -24));
put('balloon', 110, 140, p('M55 6 C84 6 102 28 102 54 C102 78 78 94 68 104 H42 C32 94 8 78 8 54 C8 28 26 6 55 6 Z', c.pink) + f('M55 8.500 C66 8.500 76 30 76 54 C76 76 68 92 62 101.500 H48 C42 92 34 76 34 54 C34 30 44 8.500 55 8.500 Z', c.sun) + l('M55 6 C66 8 76 30 76 54 C76 76 68 94 62 104 M55 6 C44 8 34 30 34 54 C34 76 42 94 48 104 M44 104 L46 116 M66 104 L64 116', K, 3.500) + p('M40 114 H70 L66 134 H44 Z', c.orange, 4.500) + gloss(20, 40, 16, -60));
put('bird', 84, 52, p('M30 30 C22 12 10 8 4 10 C10 18 12 26 22 34 C32 46 52 46 60 34 L78 30 L62 24 C56 18 44 18 40 28 Z', c.sky, 4.500) + p('M38 32 C40 16 52 6 64 4 C62 16 58 28 48 36 Z', c.skyH, 4) + ci(60, 30, 2.800, K, 0));
put('moon', 150, 150, ci(75, 75, 68, c.sunH) + `<clipPath id="mo"><circle cx="75" cy="75" r="65.500"/></clipPath><g clip-path="url(#mo)">` + f('M120 10 C150 60 130 130 60 142 C110 170 170 130 160 60 Z', c.sun) + ci(50, 54, 14, c.sun, 4) + ci(92, 42, 8, c.sun, 4) + ci(58, 102, 9, c.sun, 4) + ci(102, 92, 15, c.sunL, 4) + `</g>`);
put('ring', 210, 130, l('M30 92 C-8 112 20 124 104 92 C190 60 214 22 176 36', K, 22) + l('M30 92 C-8 112 20 124 104 92 C190 60 214 22 176 36', c.sun, 12) + ci(104, 64, 46, c.orange) + `<clipPath id="ri"><circle cx="104" cy="64" r="43.500"/></clipPath><g clip-path="url(#ri)">` + f('M50 50 Q104 74 160 40 V58 Q104 92 50 68 Z', c.orangeH) + f('M50 84 Q104 108 160 76 V120 H50 Z', c.orangeL) + `</g>` + l('M34 94 C60 112 150 84 178 46', K, 22) + l('M34 94 C60 112 150 84 178 46', c.sun, 12) + gloss(74, 42, 18, -40));
put('planet', 116, 116, ci(58, 58, 51, c.mint) + `<clipPath id="pl"><circle cx="58" cy="58" r="48.500"/></clipPath><g clip-path="url(#pl)">` + f('M96 10 C116 50 96 104 40 108 C80 130 130 100 120 40 Z', c.mintL) + p('M4 46 C20 36 34 44 30 56 C26 68 40 70 36 82 C28 90 6 80 0 70 Z', c.lime, 4) + p('M60 4 C64 18 78 20 88 16 C96 12 90 0 80 -4 Z', c.lime, 4) + ci(76, 60, 8, c.mintL, 3.500) + ci(60, 86, 5, c.mintL, 3.500) + `</g>` + gloss(24, 32, 16, -45));
put('donut', 120, 100, el(60, 54, 54, 40, c.orangeH) + p('M8 46 C10 22 34 10 60 10 C86 10 110 22 112 46 C112 58 102 54 98 62 C94 70 84 60 76 68 C68 76 58 62 48 68 C38 76 32 60 24 62 C16 62 8 60 8 46 Z', c.pink, 4.500) + el(60, 44, 16, 10, c.well, 4.500) + l('M26 36 l7 -4 M44 22 l8 1 M78 22 l7 4 M94 42 l-2 7 M34 52 l6 3 M78 54 l7 -3', c.sun, 5) + l('M36 26 l5 -3 M90 32 l5 4', '#fff', 5));
put('ufo', 130, 96, p('M36 46 C36 18 52 8 66 8 C80 8 96 18 96 46 Z', c.skyH) + p('M66 20 C78 20 82 32 82 46 H50 C50 32 54 20 66 20 Z', c.lime, 4) + ci(60, 35, 3, K, 0) + ci(72, 35, 3, K, 0) + p('M6 58 C10 42 40 40 66 40 C92 40 120 42 124 58 C120 74 92 78 66 78 C40 78 10 74 6 58 Z', c.grape) + f('M9 60 C16 74 42 75.500 66 75.500 C90 75.500 114 74 121 60 C100 68 32 68 9 60 Z', c.grapeL) + [26, 46, 66, 86, 106].map((x, i) => ci(x, 58, 5, i % 2 ? c.sun : c.pink, 3)).join('') + gloss(46, 22, 12, -50));
put('sat', 130, 84, p('M4 20 H44 V54 H4 Z', c.sky, 4.500) + p('M86 20 H126 V54 H86 Z', c.sky, 4.500) + l('M17 20 V54 M31 20 V54 M4 37 H44 M99 20 V54 M113 20 V54 M86 37 H126', K, 3) + l('M44 37 H86', K, 9) + p('M50 16 H80 V60 H50 Z', c.stone, 5) + f('M52.500 18.500 H77.500 V26 H52.500 Z', c.stoneH) + l('M65 16 V4', K, 5) + ci(65, 5, 4, c.red, 3) + p('M56 60 H74 L80 74 H50 Z', c.sun, 4));
put('rock', 90, 76, p('M20 10 L50 4 L78 18 L86 44 L66 68 L32 72 L8 54 L4 28 Z', c.stoneL) + f('M22 13 L49 7 L74 20 L60 34 L30 32 L10 46 L7 29 Z', c.stone) + ci(40, 44, 9, c.s3, 4) + ci(62, 50, 5, c.s3, 3.500) + ci(28, 24, 4.500, c.stoneL, 3));
put('comet', 150, 96, f('M44 62 L146 4 L92 78 Z', c.sun) + f('M44 70 L120 34 L84 80 Z', c.sunH) + l('M60 46 L146 4 M72 84 L112 62', K, 4.500) + ci(40, 64, 26, c.sky) + f('M62 56 A24 24 0 0 1 24 82 C44 84 60 74 62 56 Z', c.skyL) + gloss(24, 54, 14, -40));
put('galaxy', 180, 130, g('rotate(-18 90 65)', el(90, 65, 84, 34, c.grapeL) + el(90, 65, 62, 24, c.grape, 0) + l('M24 72 C40 92 104 96 124 72 C136 56 112 46 92 50 C72 54 74 76 94 74 M156 58 C140 38 76 34 56 58', c.pinkH, 6) + ci(90, 63, 10, c.sunH, 4)) + [[22, 24], [150, 104], [160, 28], [40, 112]].map(([x, y]) => p(`M${x} ${y - 9} l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3 Z`, c.sunH, 2.500)).join(''));
put('sign', 120, 78, l('M30 58 C22 74 40 78 48 70 C58 82 76 78 82 70 C96 76 104 64 92 56', K, 0.1) + p('M10 12 L110 6 L114 52 L12 58 Z', c.sun) + f('M13 15 L107.500 9 L108 17 L13 23 Z', c.sunH) + ci(20, 20, 2.500, K, 0) + ci(102, 15, 2.500, K, 0) + ci(21, 49, 2.500, K, 0) + ci(104, 44, 2.500, K, 0));
put('star', 34, 34, f('M17 2 L21 13 L32 17 L21 21 L17 32 L13 21 L2 17 L13 13 Z', '#fff'));
let x = 4, y = 4, rowH = 0; const boxes = {}; let body = '';
for (const s of sp) { if (x + s.w > 620) { x = 4; y += rowH + 8; rowH = 0; } boxes[s.id] = [x, y, s.w, s.h]; body += g(`translate(${x} ${y})`, s.body); x += s.w + 8; rowH = Math.max(rowH, s.h); }
save('sky', 624, y + rowH + 4, body);
writeFileSync('src/lib/crash-sky.json', JSON.stringify({ w: 624, h: y + rowH + 4, boxes }));
console.log(Object.keys(A).length, 'attractions; sky', JSON.stringify(boxes));

/* ------------------------------------------------------------------ Мины: sods, soil, the bomb, the fence */
const blade = (x, y, s = 1, col = c.limeL) => l(`M${x - 6 * s} ${y} l${3 * s} ${-10 * s} l${3 * s} ${9 * s} l${4 * s} ${-12 * s} l${3 * s} ${12 * s}`, col, 4);
const sod = (extra) => r(4, 10, 92, 87, 20, K, 0) + r(4, 4, 92, 86, 20, c.limeL, 5) + r(6.5, 6.5, 87, 72, 17, c.lime, 0) + f('M16 22 C18 13 26 10.5 36 10.5 H64 C70 10.5 74 11.5 78 13 C60 14 34 13 16 22 Z', c.limeH) + extra + gloss(18, 20, 15, -24);
save('sod-0', 100, 100, sod(blade(34, 60) + blade(68, 46)));
save('sod-1', 100, 100, sod(blade(28, 68) + [0, 1, 2, 3, 4].map((i) => { const [x, y] = pol(62, 44, 9, (i / 5) * Math.PI * 2 - 1.57); return ci(x, y, 7, c.w, 3.5); }).join('') + ci(62, 44, 6, c.sun, 3)));
save('sod-2', 100, 100, sod(blade(66, 66) + p('M34 52 h12 v12 q-6 5 -12 0 Z', c.w, 3.5) + p('M24 53 C24 36 32 31 40 31 C48 31 56 36 56 53 Q40 59 24 53 Z', c.pink, 4) + ci(34, 43, 3.2, c.w, 0) + ci(46, 45, 3.8, c.w, 0)));
save('sod-3', 100, 100, sod(blade(32, 44) + p('M50 66 C48 56 56 50 64 52 C74 50 80 58 76 66 Q62 72 50 66 Z', c.stone, 4) + l('M56 60 q3 -4 8 -4', c.stoneH, 3.5)));
save('soil', 100, 100, r(4, 4, 92, 90, 20, '#3a1c66', 5) + f('M9 24 C9 13 15 8 26 8 H74 C85 8 91 13 91 24 C86 16 80 17 74 18 H26 C18 17 13 17 9 24 Z', '#26104a') + [[22, 74, 5], [78, 68, 4], [66, 82, 3.5], [30, 86, 3], [84, 42, 3]].map(([x, y, q]) => ci(x, y, q, '#54308c', 0)).join(''));
save('soil-mine', 100, 100, r(4, 4, 92, 90, 20, '#a3313f', 5) + f('M9 24 C9 13 15 8 26 8 H74 C85 8 91 13 91 24 C86 16 80 17 74 18 H26 C18 17 13 17 9 24 Z', '#6f1c35'));
save('soil-bust', 100, 100, r(4, 4, 92, 90, 20, c.sun, 5) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const [x1, y1] = pol(50, 49, 38, i * 0.785), [x2, y2] = pol(50, 49, 38, i * 0.785 + 0.36); return f(`M50 49 L${x1} ${y1} L${x2} ${y2} Z`, c.orange); }).join(''));
save('boom', 120, 120, l('M78 30 C84 16 96 14 104 22', K, 12) + l('M78 30 C84 16 96 14 104 22', c.sunL, 5.5)
  + p('M104 6 l4 10 l10 2 l-8 7 l3 11 l-9 -6 l-9 6 l3 -11 l-8 -7 l10 -2 Z', c.sun, 4) + r(58, 24, 30, 20, 6, c.stoneL, 5) + ci(56, 72, 41, '#5b3aa0', 5.5)
  + f('M92 60 C95 90 76 110 50 110.5 C34 110 24 102 19 92 C32 102 52 104 68 95 C82 87 90 74 92 60 Z', '#3b2176') + l('M26 64 Q29 46 46 40', c.grapeH, 7)
  + l('M34 60 L50 68 M84 58 L66 68', K, 7) + el(44, 75, 8, 9, c.w, 3.5) + el(70, 75, 8, 9, c.w, 3.5) + ci(46, 76, 4, K, 0) + ci(68, 76, 4, K, 0) + p('M42 97 Q57 84 72 97 Z', c.red, 4.5));
{ // the fence the field stands in: a top rail with pickets, tiled by 40px
  let f1 = ''; for (let i = 0; i < 9; i++) f1 += p(`M${i * 44 + 8} 54 V18 L${i * 44 + 22} 5 L${i * 44 + 36} 18 V54 Z`, i % 2 ? c.stoneH : c.w, 4.5) + l(`M${i * 44 + 30} 20 V52`, c.stone, 4);
  save('fence', 396, 56, f1 + p('M2 30 H394 V41 H2 Z', c.stoneH, 4.5) + l('M6 38 H390', c.stone, 3));
}
save('shovel', 60, 130, l('M30 22 V82', K, 15) + l('M30 22 V82', c.orange, 7) + p('M16 8 H44 V22 H16 Z', c.orange, 5) + p('M12 78 H48 V100 Q48 120 30 126 Q12 120 12 100 Z', c.stone, 5) + f('M41 81 H45.5 V100 Q45 114 34 120 Q41 108 41 81 Z', c.stoneL) + l('M20 86 V100', c.w, 5));

/* ------------------------------------------------------------------ Дайсы: the booth's awning and its stripes, a symbol per colour */
{ const n = 9, w = 396, s = w / n; let o = '';
  for (let i = 0; i < n; i++) o += f(`M${14 + i * (w - 28) / n} 3 h${(w - 28) / n} L${(i + 1) * s} 44 h${-s} Z`, i % 2 ? c.w : c.sun);
  o += l('M20 8 H376', '#fff', 4) + `<path d="M14 3 H382 L394 44 H2 Z" fill="none" stroke="${K}" stroke-width="5"/>`;
  for (let i = 0; i < n; i++) o += p(`M${i * s + (i ? 0 : 2)} 44 H${(i + 1) * s - (i === n - 1 ? 2 : 0)} v10 a${s / 2 - 1} ${s / 2 - 2} 0 0 1 ${-s + (i === 0 || i === n - 1 ? 2 : 0)} 0 Z`, i % 2 ? c.w : c.sun, 4.5);
  save('awning', w, 84, o); }
