// «Goo Park» art of the profile, the cashbox and the settings (2027-01): our own drawings, one ink outline, flat fills, a white gloss.
// Usage: node scripts/goo/prof.mjs → public/goo/prof/*.svg (Крашик's stills come from src/components/goo/Krash.tsx itself).
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { build } from 'esbuild';
const OUT = 'public/goo/prof';
mkdirSync(OUT, { recursive: true });
const INK = '#1c0d31';
const C = {
  lime: '#a4ee2c', limeHi: '#ddff8c', limeLo: '#68bd17', sun: '#ffd23f', sunHi: '#fff0a3', sunLo: '#ee9f1b', orange: '#ff9a3d', orangeHi: '#ffcf91', orangeLo: '#dd6716',
  pink: '#ff7fb6', pinkHi: '#ffc2dd', pinkLo: '#dc4587', red: '#ff5f63', redHi: '#ffaba6', redLo: '#cc2f42', sky: '#5cc8ff', skyHi: '#b9ebff', skyLo: '#2a8fd8',
  mint: '#4fe3b0', mintHi: '#b0ffdf', mintLo: '#1ba67a', grape: '#b57bff', grapeHi: '#dfc4ff', grapeLo: '#7f43d6', stone: '#c9bfe0', stoneHi: '#f0eaff', stoneLo: '#8e80b4', white: '#fff', well: '#26134b',
};
const col = (c) => C[c] ?? c;
const save = (name, w, h, body, sw = 4.5) =>
  writeFileSync(`${OUT}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g></svg>`);
let last = '';
const p = (d, fill = 'none', extra = '') => ((last = `<path d="${d}" ${extra}/>`), `<path d="${d}" fill="${col(fill)}" ${extra}/>`);
/** A shade of the last shape: flat, then the shape's outline again on top of it. */
const s = (d, fill, o = 1) => `<path d="${d}" fill="${col(fill)}" stroke="none" opacity="${o}"/>${last}`;
const l = (d, c, w = 4) => `<path d="${d}" stroke="${col(c)}" stroke-width="${w}"/>`;
const r = (x, y, w, h, rx, fill, extra = '') => ((last = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" ${extra}/>`), `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col(fill)}" ${extra}/>`);
/** Our coin facing us: a gold disc, a darker rim, a fat «B». */
const coin = (x, y, q = 15, rot = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${q / 15})"><circle r="15" fill="${C.sun}"/><circle r="10.400" fill="${C.sunLo}" stroke="none"/><circle cx="-.8" cy="-.8" r="9.400" fill="${C.sun}" stroke="none"/>` +
  `<path d="M-3.600 -5.400 H.6 C4.600 -5.400 4.800 -.6 1.600 -.2 C5.800 0 5.600 5.400 1 5.400 H-3.600 Z" fill="${C.orangeLo}" stroke="${C.orangeLo}" stroke-width="1.400"/><path d="M-1.300 -2.600 H.5 M-1.300 2.600 H.8" stroke="${C.sunHi}" stroke-width="1.800"/>` +
  `<path d="M-11 -5 Q-8.500 -10.500 -3 -11.600" stroke="#fff" stroke-width="2.600"/></g>`;
/** A coin lying flat. */
const flat = (x, y, w = 17) => `<path d="M${x - w} ${y} v6 a${w} ${w * 0.42} 0 0 0 ${2 * w} 0 v-6" fill="${C.sunLo}"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.42}" fill="${C.sun}"/><path d="M${x - w * 0.55} ${y - 1} q${w * 0.3} -${w * 0.16} ${w * 0.7} -${w * 0.16}" stroke="${C.sunHi}" stroke-width="3"/>`;
const stack = (x, y, n, w = 17) => Array.from({ length: n }, (_, i) => flat(x, y - i * 7.5, w)).join('');
const ground = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="6" fill="${INK}" opacity=".35" stroke="none"/>`;

// --- the stall: six sizes of a coin bag ---
save('bag-1', 120, 104, ground(60, 92, 40) + stack(44, 82, 1, 18) + coin(74, 68, 21, 12));
save('bag-2', 120, 104, ground(60, 93, 48) + stack(38, 84, 4, 18) + stack(78, 84, 2, 18) + coin(80, 52, 17, 14));
save('bag-3', 120, 104, ground(60, 94, 46) + p('M44 34 C26 46 20 64 24 78 C27 91 41 92 58 92 C76 92 90 91 93 78 C97 63 90 46 73 34 Z', 'orange') + s('M80 41 C88 54 87 74 74 90 C84 89 91 86 93 78 C97 63 91 50 80 41 Z', 'orangeLo')
  + p('M44 34 C36 26 34 20 38 15 C45 20 49 14 58 16 C67 14 73 19 80 15 C84 21 81 28 73 34 Z', 'orangeHi') + p('M41 34 H76', 'none') + l('M33 56 Q36 48 42 44', 'orangeHi', 5) + coin(58, 64, 16, -6) + stack(97, 86, 2, 14));
save('bag-4', 120, 104, ground(60, 95, 52) + coin(40, 30, 14, -14) + coin(76, 26, 15, 12) + coin(58, 22, 15, 0) + p('M22 40 C12 56 10 72 14 82 C18 94 36 95 58 95 C82 95 98 94 102 82 C106 70 102 54 94 40 Z', 'grape') + s('M84 42 C94 58 94 80 80 94 C92 93 100 89 102 82 C106 69 102 54 94 40 Z', 'grapeLo')
  + p('M16 36 C30 30 46 42 58 35 C72 42 86 30 100 36 C104 42 100 48 92 47 C80 44 70 52 58 46 C46 52 36 44 24 47 C16 48 12 42 16 36 Z', 'grapeHi') + l('M22 64 Q23 56 28 52', 'grapeHi', 5) + coin(58, 72, 17, 4) + coin(103, 86, 11, 20));
save('bag-5', 120, 104, ground(60, 95, 52) + p('M18 44 C14 20 24 10 36 9 H86 C98 10 106 20 102 44 Z', 'red') + s('M86 9 C98 10 106 20 102 44 H92 C95 26 93 15 86 9 Z', 'redLo') + l('M28 22 Q32 15 40 14', 'redHi', 5)
  + coin(34, 42, 13, -10) + coin(86, 42, 13, 14) + coin(60, 36, 16, 0) + coin(48, 46, 12, 8) + coin(74, 47, 12, -8)
  + p('M12 50 H108 L103 90 C103 93 101 95 98 95 H22 C19 95 17 93 17 90 Z', 'red') + s('M96 52 H108 L103 90 C103 93 101 95 98 95 H88 C93 84 96 68 96 52 Z', 'redLo') + p('M34 50 V95 M86 50 V95', 'none') + r(50, 46, 20, 22, 6, 'sun') + p('M60 54 v5', 'none') + l('M21 60 v12', 'redHi', 5));
save('bag-6', 120, 104, ground(60, 96, 56) + stack(22, 88, 4, 15) + stack(99, 88, 6, 15) + stack(42, 86, 7, 16) + stack(78, 86, 5, 16) + coin(60, 78, 19, 0) + coin(34, 92, 9, -12) + coin(88, 92, 9, 12)
  + p('M44 32 L40 12 L51 20 L60 6 L69 20 L80 12 L76 32 Z', 'lime') + s('M69 20 L80 12 L76 32 H66 Z', 'limeLo') + `<circle cx="60" cy="25" r="3.400" fill="${C.red}" stroke-width="2.500"/>` + p('M104 30 l8 -5 8 6 -7 12 z', 'sky', 'transform="translate(-8 6) scale(.95)"'));

// --- ways to pay ---
save('way-stars', 96, 84, ground(48, 77, 32) + p('M48 6 L59 29 L84 32 L66 49 L71 74 L48 62 L25 74 L30 49 L12 32 L37 29 Z', 'sun') + s('M48 62 L71 74 L66 49 L84 32 L72 30.500 C70 46 62 56 48 62 Z', 'sunLo') + l('M25 36 L41 33.500 L47 20', 'sunHi', 5)
  + p('M84 8 l2.600 5.800 6 2.600 -6 2.600 -2.600 5.800 -2.600 -5.800 -6 -2.600 6 -2.600 z', 'white', 'stroke-width="3"'));
save('way-crypto', 96, 84, ground(48, 77, 32) + p('M48 5 L80 22 V58 L48 75 L16 58 V22 Z', 'sky') + s('M48 75 L80 58 V22 L66 14.500 C70 40 64 60 48 75 Z', 'skyLo') + p('M48 20 L63 40 L48 60 L33 40 Z', 'white') + l('M23 44 V29 L33 23', 'skyHi', 5));
save('way-trade', 96, 84, ground(48, 78, 34) + p('M10 30 H58 V18 L86 38 L58 58 V46 H10 Z', 'lime', 'transform="translate(2 -6)"') + p('M86 48 H38 V36 L10 56 L38 76 V64 H86 Z', 'pink', 'transform="translate(-2 0)"') + l('M20 31 H48', 'limeHi', 4) + l('M42 55 H74', 'pinkHi', 4));

// --- the cashbox awning: one red and one white stripe, 64 px wide, scalloped ---
writeFileSync(`${OUT}/awning.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 30" width="64" height="30"><path d="M0 0 H32 V16 A16 12.500 0 0 1 0 16 Z" fill="${C.red}"/><path d="M32 0 H64 V16 A16 12.500 0 0 1 32 16 Z" fill="#fff"/><path d="M0 0 H32 V5 H0 Z" fill="${C.redHi}"/><path d="M0 15 A16 12.500 0 0 0 32 15 A16 12.500 0 0 0 64 15" fill="none" stroke="${INK}" stroke-width="3"/><path d="M0 0 V16 M32 0 V16 M64 0 V16" stroke="${INK}" stroke-width="2.500"/></svg>`);
// --- a receipt's torn edge (paper above, ink contour) ---
writeFileSync(`${OUT}/torn.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 14" width="24" height="14"><path d="M0 0 H24 V2 L18 10 L12 2 L6 10 L0 2 Z" fill="#f0eaff"/><path d="M0 2 L6 10 L12 2 L18 10 L24 2" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/></svg>`);

// --- locker: cobweb, a padlock seal, a dial ---
save('web', 90, 90, `<g stroke="${C.stone}" stroke-width="2.200" opacity=".55"><path d="M0 0 L82 22 M0 0 L62 62 M0 0 L22 82 M0 0 L88 0 M0 0 V88"/><path d="M22 0 Q20 10 19 19 Q10 20 0 22 M44 0 Q40 20 36 36 Q20 40 0 44 M68 0 Q60 30 52 52 Q30 60 0 68"/></g>`, 2);
save('dial', 60, 60, `<circle cx="30" cy="30" r="26" fill="${C.stone}"/><circle cx="30" cy="30" r="17" fill="${C.stoneHi}" stroke-width="3.500"/><path d="M30 7 v4 M30 49 v4 M7 30 h4 M49 30 h4 M14 14 l2.600 2.600 M43.500 43.500 l2.600 2.600 M46 14 l-2.600 2.600 M14 46 l2.600 -2.600" stroke-width="3"/><path d="M30 30 L37 19" stroke-width="5"/><circle cx="30" cy="30" r="5" fill="${C.red}" stroke-width="3.500"/>`);

// --- what pops out of the wallet ---
save('cash', 150, 96, p('M34 96 L24 30 L74 20 L86 96 Z', 'lime') + s('M62 23 L74 20 L86 96 H72 Z', 'limeLo') + p('M37 82 L31 41 L66 34 L73 82', 'none', 'stroke-width="3"') + `<circle cx="52" cy="62" r="10" fill="${C.limeHi}" stroke-width="3"/>`
  + p('M74 96 L78 26 L126 30 L120 96 Z', 'mint') + s('M112 29 L126 30 L120 96 H106 Z', 'mintLo') + p('M85 88 L88 38 L117 40.500 L113 88', 'none', 'stroke-width="3"') + `<circle cx="101" cy="64" r="9" fill="${C.mintHi}" stroke-width="3"/>` + coin(24, 74, 17, -16) + coin(128, 70, 19, 14) + coin(78, 24, 15, 4));

// --- the rank tower (a high striker): the bell, the puck's pad and the mallet ---
save('bell', 120, 84, r(52, 54, 16, 30, 4, 'stone') + p('M16 58 C16 26 36 12 60 12 C84 12 104 26 104 58 C108 62 108 68 102 68 H18 C12 68 12 62 16 58 Z', 'sun') + s('M84 17.500 C96 26 104 38 104 58 C108 62 108 68 102 68 H84 C92 50 92 32 84 17.500 Z', 'sunLo') + l('M27 48 Q29 30 44 23', 'sunHi', 6) + `<circle cx="60" cy="10" r="7" fill="${C.red}"/>`);
save('mallet', 96, 110, p('M44 40 L54 38 L66 104 C67 110 57 111 56 106 Z', 'orange') + p('M14 12 L74 2 C78 1 81 4 82 8 L86 32 C87 36 84 39 80 40 L20 50 C16 51 13 48 12 44 L8 20 C7 16 10 13 14 12 Z', 'red') + s('M10 32 L85 20 L86 32 C87 36 84 39 80 40 L20 50 C16 51 13 48 12 44 Z', 'redLo') + p('M26 10 L32 48 M64 4 L70 41.500', 'none') + l('M14 20 L21 18.500', 'redHi', 5));

// --- «Честная игра»: a sealed envelope, the number machine, the checking lens ---
save('fair-1', 120, 92, ground(60, 86, 44) + p('M14 22 H106 V78 C106 81 104 83 101 83 H19 C16 83 14 81 14 78 Z', 'stoneHi') + s('M17 80 L44 48 L60 58 L76 48 L103 80 C102 82 101 83 101 83 H19 C18 83 17 81 17 80 Z', 'stone', 0.55) + p('M14 24 L60 56 L106 24', 'none') + `<circle cx="60" cy="54" r="16" fill="${C.red}"/>`
  + r(53, 52, 14, 11, 3, 'sun', 'stroke-width="3"') + p('M56 52 v-3 a4 4 0 0 1 8 0 v3', 'none', 'stroke-width="3"') + p('M38 6 l3 7 M60 2 v8 M82 6 l-3 7', 'none', `stroke="${C.sun}" stroke-width="5"`));
save('fair-2', 120, 92, ground(60, 88, 46) + r(18, 20, 84, 64, 12, 'sky') + s('M90 20 h1 c6 0 11 5 11 12 v40 c0 7 -5 12 -11 12 H80 C90 66 92 40 90 20 Z', 'skyLo') + r(28, 32, 64, 26, 7, 'well') + ['7', '0', '4'].map((t, i) => r(33 + i * 19, 36, 16, 18, 4, 'white', 'stroke-width="2.500"') + `<text x="${41 + i * 19}" y="50.500" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="14" text-anchor="middle" fill="${INK}" stroke="none">${t}</text>`).join('')
  + `<circle cx="38" cy="71" r="5" fill="${C.red}" stroke-width="3"/><circle cx="54" cy="71" r="5" fill="${C.lime}" stroke-width="3"/>` + p('M66 71 H88', 'none') + p('M102 44 h6 v-22', 'none') + `<circle cx="108" cy="17" r="7" fill="${C.red}"/>` + p('M40 20 V10 M80 20 V8', 'none') + `<circle cx="40" cy="8" r="4.500" fill="${C.sun}" stroke-width="3"/><circle cx="80" cy="7" r="4.500" fill="${C.sun}" stroke-width="3"/>`);
save('fair-3', 120, 92, ground(64, 88, 40) + p('M74 60 L84 52 L108 76 C112 80 104 89 99 85 Z', 'orange') + `<circle cx="54" cy="40" r="33" fill="${C.mint}"/><circle cx="54" cy="40" r="24" fill="#fff"/>` + p('M41 41 L51 51 L68 31', 'none', `stroke="${C.limeLo}" stroke-width="9"`) + l('M30 30 Q34 20 44 16', 'mintHi', 5));

// --- the sign of a closed window ---
save('closed', 130, 104, p('M34 34 L65 8 L96 34', 'none') + `<circle cx="65" cy="8" r="5" fill="${C.stone}"/>` + r(10, 32, 110, 54, 12, 'orange') + s('M10 72 h110 v2 c0 8 -4 12 -12 12 H22 c-8 0 -12 -4 -12 -12 z', 'orangeLo') + `<circle cx="42" cy="56" r="13" fill="#fff" stroke-width="4"/>` + p('M42 48 v8 l6 4', 'none', 'stroke-width="4"') + p('M66 50 H106 M66 64 H94', 'none', 'stroke-width="6"'));

// --- Крашик stills ---
const out = await build({
  stdin: { contents: `import { renderToStaticMarkup as r } from 'react-dom/server'; import { createElement as h } from 'react'; import { Krash } from './src/components/goo/Krash'; export const draw = (p) => r(h(Krash, p));`, resolveDir: process.cwd(), loader: 'ts' },
  bundle: true, write: false, format: 'esm', platform: 'node', jsx: 'automatic', external: ['react', 'react-dom', 'react/jsx-runtime', 'react-dom/server'],
});
const tmp = `${process.cwd()}/scripts/goo/.prof-krash.mjs`;
writeFileSync(tmp, out.outputFiles[0].text);
const { draw } = await import(tmp);
rmSync(tmp);
// The Santa hat rises above the stock viewBox: a taller one for every still.
const still = (name, props, [x, y, w, h]) =>
  writeFileSync(`${OUT}/${name}.svg`, draw(props).replace(/^<svg viewBox="[^"]*"[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}">`));
for (const [mood, name] of [['idle', 'peek'], ['sly', 'peek-sly'], ['win', 'peek-win']]) {
  still(name, { pose: 'peek', mood }, [6, -32, 208, 182]);
  still(`${name}-hat`, { pose: 'peek', mood, hat: true }, [6, -32, 208, 182]);
}
still('thumb-on', { pose: 'face', mood: 'win' }, [2, -4, 156, 152]);
still('thumb-off', { pose: 'face', mood: 'sleep' }, [2, -4, 156, 152]);
console.log('ok');
