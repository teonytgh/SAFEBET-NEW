// «Goo Park» upgrader art (2027-01): Крашик's goo wheel and the machine around it, drawn by code → public/goo/upg/*.svg.
// The scene is 390 units wide, the wheel's own box 300 (its rim is the circle Krash's `drape` pose was drawn for: r 150).
// Usage: node scripts/goo/upgrader.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
const OUT = 'public/goo/upg';
mkdirSync(OUT, { recursive: true });
const INK = '#1c0d31';
const C = { lime: '#a4ee2c', limeHi: '#ddff8c', limeLo: '#68bd17', sun: '#ffd23f', sunHi: '#fff0a3', sunLo: '#ee9f1b', orange: '#ff9a3d', orangeHi: '#ffcf91', orangeLo: '#dd6716',
  pink: '#ff7fb6', pinkHi: '#ffc2dd', pinkLo: '#dc4587', red: '#ff5f63', redHi: '#ffaba6', redLo: '#cc2f42', grape: '#b57bff', grapeHi: '#dfc4ff', grapeLo: '#7f43d6', s1: '#38216a', s2: '#492e85', s3: '#5d3ea4', well: '#26134b', deep: '#1a0b35' };
const r2 = (n) => Math.round(n * 100) / 100;
/** A point of a circle: angle in degrees from the top, clockwise. */
const at = (cx, cy, r, a) => [r2(cx + r * Math.sin((a * Math.PI) / 180)), r2(cy - r * Math.cos((a * Math.PI) / 180))];
const arc = (cx, cy, r, a, b) => { const [x1, y1] = at(cx, cy, r, a); const [x2, y2] = at(cx, cy, r, b); return `M${x1} ${y1} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const save = (name, w, h, body) => { writeFileSync(`${OUT}/${name}.svg`, svg(w, h, body)); console.log(name, body.length); };
const ol = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const line = (d, c, w, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/* ---------- the wheel: rim with lamps, a round glass tube (r 92…126), the inner rim, the face */
{
  const c = 150;
  let b = `<circle cx="${c}" cy="${c}" r="148" fill="${INK}"/><circle cx="${c}" cy="${c}" r="144.500" fill="${C.grape}"/>`;
  // light from above left, shade below
  b += line(arc(c, c, 142, 200, 340 - 360 + 360), C.grapeHi, 4).replace(/<path[^>]*>/, '');
  b += line(arc(c, c, 141, -70, 62), C.grapeHi, 5) + line(arc(c, c, 140.5, 104, 256), C.grapeLo, 7);
  // segments of the rim
  for (let i = 0; i < 12; i++) { const a = i * 30 + 15; const [x1, y1] = at(c, c, 144, a); const [x2, y2] = at(c, c, 130, a); b += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${INK}" stroke-width="3"/>`; }
  for (let i = 0; i < 24; i++) { const [x, y] = at(c, c, 137, i * 15 + 7.5); b += `<circle cx="${x}" cy="${y}" r="6.200" fill="${i % 2 ? C.sun : '#fff'}" stroke="${INK}" stroke-width="2.400"/>`; }
  b += `<circle cx="${c}" cy="${c}" r="130" fill="${INK}"/><circle cx="${c}" cy="${c}" r="126.500" fill="#2c1857"/>`;
  // the tube's depth: darker above, a lighter floor
  b += line(arc(c, c, 120, -150, 150), '#1f0f40', 13) + line(arc(c, c, 96, 120, 240), '#1f0f40', 7) + line(arc(c, c, 97, -60, 60), '#3c2472', 8);
  // the scale: a notch every 5 %, a bigger one every 25 % — measured from the bottom, where the goo gathers
  for (let i = 0; i < 20; i++) { const a = 180 + i * 18; const big = i % 5 === 0; const [x1, y1] = at(c, c, 125, a); const [x2, y2] = at(c, c, big ? 110 : 117, a); b += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#6a4bb2" stroke-width="${big ? 4 : 3}" stroke-linecap="round"/>`; }
  b += `<circle cx="${c}" cy="${c}" r="92.500" fill="${INK}"/><circle cx="${c}" cy="${c}" r="89" fill="${C.grapeLo}"/>` + line(arc(c, c, 86.500, -80, 50), C.grape, 4) + `<circle cx="${c}" cy="${c}" r="84" fill="${INK}"/>`;
  save('wheel', 300, 300, b);
  // glass over the goo: long reflections of the tube
  let g = line(arc(c, c, 119, -64, -18), 'rgba(255,255,255,.55)', 5) + line(arc(c, c, 119, -12, -7), 'rgba(255,255,255,.55)', 5) + line(arc(c, c, 119.500, 66, 84), 'rgba(255,255,255,.35)', 4)
    + line(arc(c, c, 99, 152, 208), 'rgba(255,255,255,.3)', 3.5) + line(arc(c, c, 121, 196, 232), 'rgba(255,255,255,.42)', 4);
  g += `<circle cx="${c}" cy="${c}" r="126.500" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="${c}" cy="${c}" r="92.500" fill="none" stroke="${INK}" stroke-width="3"/>`;
  save('glass', 300, 300, g);
  // lamps that flash on a win / run while it turns: every other one, two layers
  for (const k of [0, 1]) {
    let l = '';
    for (let i = k; i < 24; i += 2) { const [x, y] = at(c, c, 137, i * 15 + 7.5); l += `<circle cx="${x}" cy="${y}" r="9.500" fill="#fff6c2" opacity=".55"/><circle cx="${x}" cy="${y}" r="5.800" fill="#fffbe0"/>`; }
    save(`lamps-${k}`, 300, 300, l);
  }
  // three cartoon speed lines behind the pointer (it points up at 0°)
  save('trail', 300, 300, line(arc(c, c, 109, -34, -11), '#fff', 20, 'opacity=".34"').replace('stroke-linecap="round"', 'stroke-linecap="butt"') + line(arc(c, c, 109, -54, -34), '#fff', 20, 'opacity=".18"').replace('stroke-linecap="round"', 'stroke-linecap="butt"') + line(arc(c, c, 109, -72, -54), '#fff', 20, 'opacity=".08"').replace('stroke-linecap="round"', 'stroke-linecap="butt"')
    + line(arc(c, c, 117, -40, -14), '#fff', 3.5) + line(arc(c, c, 109, -62, -18), '#fff', 3) + line(arc(c, c, 101, -46, -14), '#fff', 3.5));
}

/* ---------- the machine behind the wheel: rays, bunting, glass pipes from the crate up and down to the podium, legs, the stage floor */
const pipe = (d, glass) => line(d, INK, 27) + line(d, glass, 21) ;
const L = 'M42 404 V214 Q42 186 70 186 H104';
const R = 'M286 186 H320 Q348 186 348 214 V282';
{
  const [w, h, cx, cy] = [390, 476, 195, 246];
  let b = '';
  for (let i = 0; i < 14; i++) { const a = i * (360 / 14) + 6; const [x1, y1] = at(cx, cy, 193, a); const [x2, y2] = at(cx, cy, 193, a + 180 / 14); b += `<path d="M${cx} ${cy} L${x1} ${y1} A193 193 0 0 1 ${x2} ${y2} Z" fill="#5a3aa6" opacity=".34"/>`; }
  b += `<circle cx="${cx}" cy="${cy}" r="162" fill="#6a48bd" opacity=".3"/>`;
  // stars and confetti of the park night
  const star = (x, y, s, c) => `<path d="M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28} Z" fill="${c}"/>`;
  b += star(22, 128, 8, C.sunHi) + star(368, 142, 9, C.sunHi) + star(16, 262, 5, C.pinkHi) + star(376, 322, 5, C.pinkHi) + star(54, 150, 4, '#fff') + star(338, 120, 4, '#fff');
  // bunting: two strings from the corners to the mast behind Крашик
  const flags = (x0, y0, x1, y1, sag, n, cols) => { const q = (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * ((x0 + x1) / 2) + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * ((y0 + y1) / 2 + sag) + t * t * y1]; let s = '';
    for (let i = 0; i < n; i++) { const [ax, ay] = q((i + 0.12) / n); const [bx, by] = q((i + 0.88) / n); const [mx, my] = [(ax + bx) / 2 + (by - ay) * -0.9, (ay + by) / 2 + Math.hypot(bx - ax, by - ay) * 1.02]; s += `<path d="M${r2(ax)} ${r2(ay)} L${r2(bx)} ${r2(by)} L${r2(mx)} ${r2(my)} Z" fill="${cols[i % cols.length]}" ${ol(3.5)}/>`; }
    return `<path d="M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}" fill="none" ${ol(3.5)}/>` + s; };
  b += flags(-6, 62, 132, 74, 34, 6, [C.red, C.sun, C.pink, C.orange]) + flags(396, 62, 258, 74, 34, 6, [C.orange, C.pink, C.sun, C.red]);
  // legs
  const leg = (d) => line(d, INK, 25) + line(d, C.sunLo, 18) + line(d, C.sun, 12, 'transform="translate(-2 0)"');
  b += leg('M176 330 L134 462') + leg('M214 330 L256 462') + line('M150 440 H240', INK, 19) + line('M150 440 H240', C.sunLo, 12) + line('M150 438 H240', C.sun, 7);
  // glass pipes
  b += pipe(L, '#2c1857') + pipe(R, '#2c1857');
  save('stage', w, h, b);
  // goo inside the pipes (one layer per side, faded in by CSS)
  const goo = (d) => line(d, C.lime, 21) + line(d, C.limeLo, 6, 'transform="translate(6 5)" opacity=".75"') ;
  save('pipe-in', w, h, goo(L) + `<circle cx="40" cy="300" r="4" fill="${C.limeHi}"/><circle cx="46" cy="262" r="2.600" fill="${C.limeHi}"/><circle cx="74" cy="188" r="3" fill="${C.limeHi}"/>`);
  save('pipe-out', w, h, goo(R) + `<circle cx="346" cy="240" r="4" fill="${C.limeHi}"/><circle cx="322" cy="188" r="3" fill="${C.limeHi}"/>`);
  // glass shine, flanges and the nozzle on top of the goo
  const ring = (x, y, ww, hh, c, hi, lo) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="5" fill="${c}" ${ol(3.5)}/>` + (ww > hh ? `<path d="M${x + 5} ${y + 4.5} H${x + ww - 5}" stroke="${hi}" stroke-width="3" stroke-linecap="round"/><path d="M${x + 5} ${y + hh - 3.5} H${x + ww - 5}" stroke="${lo}" stroke-width="3" stroke-linecap="round"/>` : `<path d="M${x + 4.5} ${y + 5} V${y + hh - 5}" stroke="${hi}" stroke-width="3" stroke-linecap="round"/><path d="M${x + ww - 3.5} ${y + 5} V${y + hh - 5}" stroke="${lo}" stroke-width="3" stroke-linecap="round"/>`);
  let t = line('M35 330 V222', 'rgba(255,255,255,.5)', 4) + line('M35.500 212 Q37 190 60 180', 'rgba(255,255,255,.5)', 4) + line('M341 272 V222', 'rgba(255,255,255,.5)', 4) + line('M312 179 Q334 180 341 200', 'rgba(255,255,255,.5)', 4);
  t += ring(25, 288, 34, 13, C.pink, C.pinkHi, C.pinkLo) + ring(25, 222, 34, 13, C.pink, C.pinkHi, C.pinkLo) + ring(331, 222, 34, 13, C.pink, C.pinkHi, C.pinkLo);
  t += `<path d="M332 276 H364 L370 298 Q370 303 365 303 H331 Q326 303 326 298 Z" fill="${C.pink}" ${ol(3.5)}/><path d="M336 281 L332 296" stroke="${C.pinkHi}" stroke-width="4" stroke-linecap="round"/><path d="M334 299 H362" stroke="${C.pinkLo}" stroke-width="3.500" stroke-linecap="round"/>`;
  save('pipes', w, h, t);
}

/* ---------- the crate (stake): back with its dark inside, then the front the brainrots stick out from */
{
  save('crate-back', 124, 96, `<path d="M9 12 H115 L110 40 H14 Z" fill="#5b2a12" ${ol(4)}/><path d="M16 18 H108 L105 38 H19 Z" fill="#2b1020"/>`);
  let b = `<path d="M5 20 H119 L112 90 Q111.500 94 107 94 H17 Q12.500 94 12 90 Z" fill="${C.orange}" ${ol(4)}/>`;
  b += `<path d="M9 42 L115 42 M11.500 66 L112.500 66" stroke="${INK}" stroke-width="3"/>`;
  b += `<path d="M13 91 H111" stroke="${C.orangeLo}" stroke-width="5" stroke-linecap="round"/><path d="M10 46 L114 46 M12.500 70 L111.500 70" stroke="${C.orangeHi}" stroke-width="2.500" opacity=".8"/>`;
  b += `<path d="M4 17 Q4 13 8 13 H116 Q120 13 120 17 V27 Q120 31 116 31 H8 Q4 31 4 27 Z" fill="${C.orangeHi}" ${ol(4)}/><path d="M8 28 H116" stroke="${C.orange}" stroke-width="4" stroke-linecap="round"/><path d="M12 18 H40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  b += `<path d="M14 36 l7 0 l-4 46 l-3 0 z M110 36 l-7 0 l4 46 l3 0 z" fill="${C.orangeLo}"/>`;
  for (const [x, y] of [[13, 22], [111, 22], [18, 80], [106, 80]]) b += `<circle cx="${x}" cy="${y}" r="2.800" fill="${INK}"/>`;
  b += `<path d="M30 52 q8 -4 14 0 M82 78 q8 4 14 0" stroke="${C.orangeLo}" stroke-width="2.500" fill="none" stroke-linecap="round"/>`;
  save('crate', 124, 96, b);
}
/* ---------- the podium (target): a round prize stand with a star band */
{
  let b = `<path d="M10 40 L16 88 Q18 94 24 94 H104 Q110 94 112 88 L118 40 Z" fill="${C.grapeLo}" ${ol(4)}/>`;
  b += `<path d="M26 46 L30 92 M46 48 L48 93 M82 48 L80 93 M102 46 L98 92" stroke="#6a30bf" stroke-width="5"/><path d="M16 46 L21 84" stroke="${C.grape}" stroke-width="5" stroke-linecap="round"/>`;
  b += `<ellipse cx="64" cy="34" rx="60" ry="16" fill="${C.sunLo}" ${ol(4)}/><ellipse cx="64" cy="29" rx="60" ry="16" fill="${C.sun}" ${ol(4)}/><ellipse cx="64" cy="28" rx="44" ry="10" fill="${C.red}" stroke="${INK}" stroke-width="3"/><path d="M26 27 Q32 20 50 20" stroke="${C.redHi}" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M12 24 Q16 19 24 17" stroke="${C.sunHi}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  save('podium', 128, 98, b);
}
/* ---------- the sign between them: an arrow board */
save('arrow', 104, 62, `<path d="M6 16 Q6 12 10 12 H62 V5 Q62 1.500 65.500 3.500 L99 27 Q102.500 30 99 33 L65.500 57 Q62 59 62 55 V48 H10 Q6 48 6 44 Z" fill="${C.sun}" ${ol(4)}/><path d="M11 17 H65 V10" stroke="${C.sunHi}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 43.500 H66 V51 L95 31" stroke="${C.sunLo}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);

/* ---------- the win splash: a goo star with drops (one shot behind the face) */
{
  const c = 200; const n = 13; let d = ''; const rnd = (i) => { const x = Math.sin(i * 91.7) * 43758.5; return x - Math.floor(x); };
  const pts = [];
  for (let i = 0; i < n; i++) { const a = (i * 360) / n; pts.push([a, 150 + rnd(i) * 40, 9 + rnd(i + 30) * 3]); }
  // fat fingers: each a round end on a neck, valleys between them
  pts.forEach(([a, r, s], i) => { const [x1, y1] = at(c, c, 112, a - 360 / n / 2); const [nx, ny] = at(c, c, r - 24, a - s * 0.55); const [ex, ey] = at(c, c, r, a - s * 0.8); const [tx, ty] = at(c, c, r + 16, a); const [ex2, ey2] = at(c, c, r, a + s * 0.8); const [nx2, ny2] = at(c, c, r - 24, a + s * 0.55); const [x2, y2] = at(c, c, 112, a + 360 / n / 2);
    d += `${i ? '' : `M${x1} ${y1}`} Q${nx} ${ny} ${ex} ${ey} Q${tx} ${ty} ${ex2} ${ey2} Q${nx2} ${ny2} ${x2} ${y2}`; });
  let b = `<path d="${d} Z" fill="${C.lime}" ${ol(7)}/>`;
  b += pts.map(([a, r], i) => { const [x, y] = at(c, c, r - 2, a - 2.5); return i % 2 ? '' : `<circle cx="${x}" cy="${y}" r="4.500" fill="${C.limeHi}"/>`; }).join('');
  save('splash', 400, 400, b);
}
/* ---------- the counter's valance: pink and white scallops, tiled by 72 */
save('valance', 72, 27, [0, 1, 2].map((i) => { const x = i * 36 - (i === 2 ? 0 : 0); return i === 2 ? '' : `<path d="M${x} -4 V8 Q${x} 25 ${x + 18} 25 Q${x + 36} 25 ${x + 36} 8 V-4 Z" fill="${i ? '#fff' : C.pink}" ${ol(3)}/><path d="M${x + 7} 15 Q${x + 11} 20 ${x + 18} 20" fill="none" stroke="${i ? '#d9ccf2' : C.pinkLo}" stroke-width="3" stroke-linecap="round"/>`; }).join('') + `<path d="M0 1.500 H72" stroke="${INK}" stroke-width="3"/>`);
