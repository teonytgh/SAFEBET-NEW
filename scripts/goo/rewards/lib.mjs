// Helpers for the «Goo Park» art of the gift alley (bonuses, quests, pass, giveaways, friends, mail, leaders, winter, help): our own drawings,
// one ink outline, flat fills in the tokens' colours, a light edge and a darker shade. See ../rewards-art.mjs. Wide scenes are 1000×240: a phone shows the right 450 units, a PC all of it.
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = 'public/goo/rewards';
mkdirSync(OUT, { recursive: true });
const INK = '#1c0d31';
/** name: [base, light, shade] — the same hexes as src/styles/goo/tokens.css */
const C = {
  lime: ['#a4ee2c', '#ddff8c', '#68bd17'], sun: ['#ffd23f', '#fff0a3', '#ee9f1b'], orange: ['#ff9a3d', '#ffcf91', '#dd6716'], pink: ['#ff7fb6', '#ffc2dd', '#dc4587'],
  red: ['#ff5f63', '#ffaba6', '#cc2f42'], sky: ['#5cc8ff', '#b9ebff', '#2a8fd8'], mint: ['#4fe3b0', '#b0ffdf', '#1ba67a'], grape: ['#b57bff', '#dfc4ff', '#7f43d6'],
  stone: ['#c9bfe0', '#f0eaff', '#8e80b4'], wood: ['#c9813f', '#eeb071', '#8c4f22'], night: ['#4a2f8a', '#6b4ab8', '#2c1857'], white: ['#ffffff', '#ffffff', '#cfd9f2'],
};
const c = (x, i = 0) => C[x]?.[i] ?? x;
const r1 = (n) => Math.round(n * 10) / 10;

const P = (d, fill = 'none', sw = 4, more = '') => `<path d="${d}" fill="${c(fill)}" stroke="${INK}" stroke-width="${sw}"${more}/>`;
/** a shape without the outline (shades, glosses) */
const S = (d, fill, op) => `<path d="${d}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
/** a coloured line */
const L = (d, stroke, sw = 4, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${more}/>`;
const R = (x, y, w, h, rx, fill, sw = 4) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${c(fill)}" stroke="${INK}" stroke-width="${sw}"/>`;
const Rn = (x, y, w, h, rx, fill, op) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
const O = (x, y, r, fill, sw = 4) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${c(fill)}" stroke="${INK}" stroke-width="${sw}"/>`;
const On = (x, y, r, fill, op) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;
const G = (t, body) => `<g transform="${t}">${body}</g>`;

const save = (name, w, h, body, more = '') =>
  writeFileSync(`${OUT}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${more}><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`.replace(/\n\s*/g, ''));

// ---------------------------------------------------------------------------------------------- things to put in scenes
const star = (x, y, r, fill = 'sun', sw = 4, rot = 0) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = ((i * 36 - 90 + rot) * Math.PI) / 180;
    const q = i % 2 ? r * 0.5 : r;
    return `${r1(x + Math.cos(a) * q)} ${r1(y + Math.sin(a) * q)}`;
  });
  return P(`M${pts.join('L')}Z`, fill, sw);
};
const spark = (x, y, r, fill = '#fff', op) => S(`M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`, fill, op);
const coin = (x, y, r, sw = 4) => O(x, y, r, 'sun', sw) + `<circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="${C.sun[2]}" stroke-width="${sw * 0.8}"/>` + S(`M${x - r * 0.62} ${y - r * 0.25}A${r * 0.68} ${r * 0.68} 0 0 1 ${x - r * 0.05} ${y - r * 0.68}L${x + r * 0.05} ${y - r * 0.45}A${r * 0.5} ${r * 0.5} 0 0 0 ${x - r * 0.4} ${y - r * 0.15}Z`, '#fff', 0.9);
/** a present: (x, y) = the middle of its floor */
const gift = (x, y, w, h, col, rib, rot = 0, sw = 4) => {
  const l = -w / 2;
  const lid = h * 0.28;
  return G(`translate(${x} ${y}) rotate(${rot})`,
    R(l, -h, w, h, 5, col, sw) + Rn(l + sw / 2, -h * 0.34, w - sw, h * 0.34 - sw / 2, 3, c(col, 2)) + Rn(-w * 0.1, -h, w * 0.2, h - sw / 2, 0, c(rib)) + L(`M${-w * 0.1} ${-h}V${-sw / 2}M${w * 0.1} ${-h}V${-sw / 2}`, INK, sw * 0.7)
    + R(l - w * 0.07, -h - lid * 0.6, w * 1.14, lid, 5, col, sw) + Rn(l - w * 0.07 + sw / 2, -h - lid * 0.6 + sw / 2, w * 1.14 - sw, lid * 0.3, 3, c(col, 1)) + Rn(-w * 0.11, -h - lid * 0.6 + sw / 2, w * 0.22, lid - sw, 0, c(rib)) + L(`M${-w * 0.11} ${-h - lid * 0.5}v${lid * 0.84}M${w * 0.11} ${-h - lid * 0.5}v${lid * 0.84}`, INK, sw * 0.7)
    + P(`M0 ${-h - lid * 0.6}C${-w * 0.42} ${-h - lid * 2.4} ${-w * 0.5} ${-h - lid * 0.5} 0 ${-h - lid * 0.6}C${w * 0.42} ${-h - lid * 2.4} ${w * 0.5} ${-h - lid * 0.5} 0 ${-h - lid * 0.6}Z`, rib, sw) + O(0, -h - lid * 0.75, w * 0.075, rib, sw * 0.9));
};
/** striped awning with scallops; n stripes */
const awning = (x, y, w, h, n, a, b = '#fff', sw = 4) => {
  const s = w / n;
  let o = '';
  for (let i = 0; i < n; i++) {
    const X = r1(x + i * s);
    const col = i % 2 ? b : c(a);
    o += P(`M${X} ${y}h${r1(s)}v${h}a${r1(s / 2)} ${r1(s / 2)} 0 0 1 ${r1(-s)} 0z`, col, sw);
    o += S(`M${X + sw / 2} ${y + h * 0.72}h${r1(s - sw)}v${h * 0.28}a${r1(s / 2 - sw / 2)} ${r1(s / 2 - sw / 2)} 0 0 1 ${r1(-s + sw)} 0z`, INK, 0.16);
  }
  return o + S(`M${x + sw} ${y + sw / 2}h${w - sw * 2}v5h${-(w - sw * 2)}z`, '#fff', 0.55);
};
/** big top: (x, y) = the middle of its floor */
const tent = (x, y, w, h, a, b, flag = 'sun', sw = 4, wall = 0.42) => {
  const hw = w / 2, wh = h * wall, top = -h, eave = -wh;
  let o = '';
  // walls
  const n = 6;
  for (let i = 0; i < n; i++) o += P(`M${r1(-hw * 0.88 + (i * hw * 1.76) / n)} ${r1(eave)}h${r1((hw * 1.76) / n)}V0h${r1((-hw * 1.76) / n)}z`, i % 2 ? c(b) : c(a), sw);
  o += S(`M${-hw * 0.88} ${eave}H${hw * 0.88}V${eave + wh * 0.3}H${-hw * 0.88}z`, INK, 0.28);
  // door
  o += P(`M${-hw * 0.2} 0C${-hw * 0.18} ${eave * 0.6} ${-hw * 0.06} ${eave * 0.86} 0 ${eave * 0.9}C${hw * 0.06} ${eave * 0.86} ${hw * 0.18} ${eave * 0.6} ${hw * 0.2} 0Z`, '#3a1c5e', sw);
  // roof: gores
  const g = 6;
  for (let i = 0; i < g; i++) {
    const x1 = -hw + (i * w) / g, x2 = -hw + ((i + 1) * w) / g;
    o += P(`M0 ${top}Q${r1(x1 * 0.3)} ${r1(eave * 1.35)} ${r1(x1)} ${eave}a${r1(w / g / 2)} ${r1(w / g / 3)} 0 0 0 ${r1(w / g)} 0Q${r1(x2 * 0.3)} ${r1(eave * 1.35)} 0 ${top}Z`, i % 2 ? c(a) : c(b), sw);
  }
  o += P(`M0 ${top - h * 0.24}V${top}`, 'none', sw) + P(`M0 ${top - h * 0.24}q${h * 0.1} ${-h * 0.04} ${h * 0.2} ${h * 0.02}l${-h * 0.05} ${h * 0.05}l${h * 0.05} ${h * 0.06}q${-h * 0.1} ${-h * 0.05} ${-h * 0.2} 0z`, flag, sw) + O(0, top, h * 0.035, flag, sw);
  return G(`translate(${x} ${y})`, o);
};
/** a garland of pennants or bulbs along a sagging line */
const garland = (x1, y1, x2, y2, sag, n, cols, bulbs = false, k = 1) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2;
  let o = L(`M${x1} ${y1}Q${r1(mx)} ${r1(my)} ${x2} ${y2}`, INK, 3.5);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2;
    const col = cols[i % cols.length];
    o += bulbs ? R(x - 2.5 * k, y - 1, 5 * k, 5 * k, 1, 'stone', 2.5) + O(x, y + 9 * k, 6 * k, col, 3) + On(x - 2 * k, y + 7 * k, 1.8 * k, '#fff', 0.9) : P(`M${r1(x - 8 * k)} ${r1(y)}h${16 * k}l${-8 * k} ${17 * k}z`, col, 3);
  }
  return o;
};
const bush = (x, y, s, col = 'mint') => G(`translate(${x} ${y}) scale(${s})`, P('M-46 0C-56 -14 -46 -32 -30 -30C-28 -48 -4 -52 4 -38C18 -50 40 -40 36 -24C50 -24 56 -8 46 0Z', col) + S('M-44 -2C-40 -12 -20 -12 -10 -8C6 -16 26 -14 44 -4L44 -2Z', c(col, 2)) + L('M-32 -22q4 -4 9 -3M2 -34q6 -4 10 1', c(col, 1), 4));
/** a shaded ball: crescent on the right, gloss on the left */
const ball = (x, y, r, fill, shade, light, sw = 4) => {
  const k = r - sw / 2 + 0.4;
  return O(x, y, r, fill, sw) + S(`M${r1(x + k * 0.3)} ${r1(y - k * 0.954)}A${r1(k)} ${r1(k)} 0 0 1 ${r1(x + k * 0.3)} ${r1(y + k * 0.954)}A${r1(k * 1.02)} ${r1(k * 1.02)} 0 0 0 ${r1(x + k * 0.3)} ${r1(y - k * 0.954)}Z`, shade) + L(`M${r1(x - r * 0.58)} ${r1(y - r * 0.05)}Q${r1(x - r * 0.55)} ${r1(y - r * 0.5)} ${r1(x - r * 0.1)} ${r1(y - r * 0.62)}`, light, Math.max(3, r * 0.17));
};
const moon = (x, y, r) => ball(x, y, r, '#ffe9a8', '#f2c155', '#fff8e0');
const lolly = (x, y, h, r, col) => P(`M${x - 4} ${y}V${y - h}h8V${y}z`, 'wood') + ball(x, y - h - r + 6, r, col, c(col, 2), c(col, 1));
const ticketS = (x, y, w, col, rot = 0, sw = 4) => {
  const h = w * 0.52, n = h * 0.16;
  return G(`translate(${x} ${y}) rotate(${rot})`, P(`M${-w / 2} ${-h / 2}H${w / 2}V${-n}a${n} ${n} 0 0 0 0 ${2 * n}V${h / 2}H${-w / 2}V${n}a${n} ${n} 0 0 0 0 ${-2 * n}Z`, col, sw) + L(`M${w * 0.22} ${-h / 2 + sw}V${h / 2 - sw}`, INK, sw * 0.7, ` stroke-dasharray="${sw} ${sw * 1.3}"`) + star(-w * 0.13, 1, h * 0.28, '#fff', sw * 0.75));
};
const envelope = (x, y, w, col, rot = 0, sw = 4, seal = 'red') => {
  const h = w * 0.66;
  return G(`translate(${x} ${y}) rotate(${rot})`, R(-w / 2, -h / 2, w, h, 6, col, sw) + Rn(-w / 2 + sw / 2, h * 0.28, w - sw, h * 0.22 - sw / 2, 3, c(col, 2)) + P(`M${-w / 2 + 3} ${-h / 2 + 4}L0 ${h * 0.12}L${w / 2 - 3} ${-h / 2 + 4}`, c(col, 1), sw) + (seal ? O(0, h * 0.08, w * 0.11, seal, sw * 0.9) : ''));
};
const ground = (y, col, lo, w = 1000, h = 240) => P(`M-10 ${y}C${w * 0.2} ${y - 10} ${w * 0.35} ${y + 6} ${w * 0.55} ${y}S${w * 0.85} ${y - 8} ${w + 10} ${y + 2}V${h + 10}H-10Z`, col) + S(`M0 ${y + 16}C${w * 0.2} ${y + 6} ${w * 0.35} ${y + 22} ${w * 0.55} ${y + 16}S${w * 0.85} ${y + 8} ${w} ${y + 18}V${h}H0Z`, lo);
const sky = (top, mid, low, w = 1000, h = 240) => Rn(0, 0, w, h, 0, top) + S(`M0 ${h * 0.36}Q${w * 0.15} ${h * 0.26} ${w * 0.3} ${h * 0.36}T${w * 0.6} ${h * 0.34}T${w} ${h * 0.36}V${h}H0Z`, mid) + S(`M0 ${h * 0.62}Q${w * 0.12} ${h * 0.52} ${w * 0.27} ${h * 0.6}T${w * 0.55} ${h * 0.6}T${w * 0.8} ${h * 0.58}T${w} ${h * 0.62}V${h}H0Z`, low);
const stars = (list, col = '#fff') => list.map(([x, y, r]) => spark(x, y, r, col, 0.9)).join('');
const wheel = (x, y, r, a = '#8a5be0', sw = 5) => {
  let o = '';
  for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; o += L(`M${x} ${y}L${r1(x + Math.cos(t) * r)} ${r1(y + Math.sin(t) * r)}`, a, sw * 0.8); }
  o += `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${a}" stroke-width="${sw * 1.5}"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="none" stroke="${a}" stroke-width="${sw * 0.7}"/>`;
  const cols = ['#ff7fb6', '#ffd23f', '#5cc8ff', '#4fe3b0'];
  for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4 + 0.2; const X = x + Math.cos(t) * r, Y = y + Math.sin(t) * r; o += P(`M${r1(X - 9)} ${r1(Y)}h18c0 8 -4 12 -9 12s-9 -4 -9 -12z`, cols[i % 4], 3) + L(`M${r1(X - 8)} ${r1(Y)}q8 -14 16 0`, INK, 3); }
  return o;
};
export { ball, moon, P, S, L, R, Rn, O, On, G, C, c, INK, save, star, spark, coin, gift, awning, tent, garland, bush, lolly, ticketS, envelope, ground, sky, stars, wheel, r1 };
