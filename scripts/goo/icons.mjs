// «Goo Park» icons (2027-01): the cartoon outlined set the owner picked («мультяшные», №5) — Streamline «Plump Color»
// (CC BY 4.0, streamlinehq.com; credited on the «Правила» page), recoloured: our ink outline, one fill colour per icon,
// white accents. What the pack lacks is drawn here on the same 48 px grid with the same 3 px round stroke.
// Usage: PACK=<dir with @iconify-json/streamline-plump-color> node scripts/goo/icons.mjs → public/goo/i/<name>.svg
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const INK = '#1c0d31';
const C = { lime: '#a4ee2c', mint: '#4fe3b0', sky: '#5cc8ff', blue: '#6f9bff', grape: '#b57bff', pink: '#ff7fb6', red: '#ff5f63', orange: '#ff9a3d', sun: '#ffd23f', stone: '#c9bfe0', white: '#ffffff' };
const OUT = 'public/goo/i';
mkdirSync(OUT, { recursive: true });
const pack = JSON.parse(readFileSync(`${process.env.PACK}/@iconify-json/streamline-plump-color/icons.json`, 'utf8'));
const save = (name, body) => writeFileSync(`${OUT}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 50 50" width="48" height="48">${body}</svg>`);

const FROM = {
  cases: ['treasure-chest', 'orange'], chest: ['treasure-chest', 'sun'], mines: ['bomb', 'grape'], dice: ['dices-entertainment-gaming-dices', 'sky'],
  bonus: ['gift', 'pink'], quests: ['task-list-edit', 'mint'], medal: ['star-medal', 'sun'], pass: ['ticket-1', 'orange'], ticket: ['ticket-1', 'sun'],
  faq: ['help-chat-1', 'sky'], friends: ['user-multiple-accounts', 'mint'], profile: ['user-face-male', 'sky'], more: ['dashboard-1', 'grape'],
  sliders: ['horizontal-slider-square', 'stone'], support: ['chat-two-bubbles-oval', 'mint'], bolt: ['flash-1', 'sun'], live: ['wifi', 'red'],
  shield: ['shield-1', 'mint'], media: ['camera-video', 'pink'], wallet: ['wallet', 'lime'], tag: ['tag-alt', 'orange'], star: ['star-circle', 'sun'],
  sparkle: ['multiple-stars', 'sun'], send: ['mail-send', 'sky'], robot: ['ai-science-robot', 'sky'], gear: ['cog', 'stone'], mail: ['mail-send-email-message', 'pink'],
  key: ['padlock-key', 'sun'], lock: ['padlock-square-2', 'stone'], home: ['home-1', 'lime'], fuse: ['erlenmeyer-flask', 'mint'], button: ['one-finger-tap', 'red'],
  search: ['search-visual', 'sky'], hourglass: ['hourglass', 'sun'], clock: ['circle-clock', 'sky'], stopwatch: ['stopwatch-half', 'orange'], calendar: ['calendar-check', 'pink'],
  gem: ['diamond-1', 'sky'], target: ['target-3', 'red'], megaphone: ['announcement-megaphone', 'orange'], music: ['music-note-2', 'pink'], sound: ['volume-level-high', 'mint'],
  info: ['information-circle', 'sky'], palette: ['paint-palette', 'pink'], bag: ['bag', 'orange'], store: ['store-2', 'mint'], skull: ['skull-2', 'stone'], bell: ['bell', 'sun'],
  pig: ['piggy-bank', 'pink'], coinpay: ['dollar-coin', 'sun'], wine: ['wine', 'red'], eye: ['visual-blind', 'grape'], leaf: ['leaf-protect', 'lime'], log: ['receipt-cross', 'stone'],
  swap: ['arrow-transfer-horizontal-square', 'mint'], cash: ['money-cash-bill-1', 'lime'], phone: ['phone', 'stone'], recycle: ['recycle-1', 'lime'], mask: ['theater-mask', 'grape'], world: ['world', 'sky'],
};
for (const [name, [from, col]] of Object.entries(FROM)) {
  const i = pack.icons[from];
  if (!i) { console.error('missing in the pack', from); continue; }
  save(name, i.body.replaceAll('#8fbffa', C[col]).replaceAll('#2859c5', INK));
}

const g = (body) => `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">${body}</g>`;
const f = (d, c) => `<path d="${d}" fill="${C[c] ?? c}"/>`;
const DRAWN = {
  crash: f('M15 27 C9 27 4 33 3 41 C8 38 12 38 17 38 Z', 'orange') + f('M21 33 C21 39 15 44 7 45 C10 40 10 36 10 31 Z', 'sun') + f('M27 14 C20 14 12 19 9 28 L20 39 C29 36 34 28 34 21 Z', 'red')
    + f('M44 4 C32 3 22 8 15 24 L24 33 C40 26 45 16 44 4 Z', 'white') + f('M44 4 C39 3.600 34.500 4.400 30.500 6.500 L41.500 17.500 C43.600 13.500 44.400 9 44 4 Z', 'red') + `<circle cx="28.500" cy="19.500" r="4.700" fill="${C.sky}"/>`,
  battle: f('M4 4 L13 5 L34 29 L29 34 L5 13 Z', 'white') + f('M44 4 L35 5 L14 29 L19 34 L43 13 Z', 'sky') + f('M6 28 L20 42 L16 45 L12 41 L7 45 L3 41 L7 36 L3 32 Z', 'sun') + f('M42 28 L28 42 L32 45 L36 41 L41 45 L45 41 L41 36 L45 32 Z', 'sun'),
  trophy: f('M12 9 H5 C4 18 7 24 15 25', 'none') + f('M36 9 H43 C44 18 41 24 33 25', 'none') + f('M11 4 H37 C38 20 34 30 24 31 C14 30 10 20 11 4 Z', 'sun') + f('M20 30 H28 V37 H20 Z', 'orange') + f('M13 37 H35 C36 41 36 43 35 45 H13 C12 43 12 41 13 37 Z', 'orange') + f('M24 10 l2.200 4.400 4.800 .7 -3.500 3.400 .8 4.800 -4.300 -2.300 -4.300 2.300 .8 -4.800 -3.500 -3.400 4.800 -.7 Z', 'white'),
  crown: f('M4 13 L14 22 L24 6 L34 22 L44 13 L40 37 H8 Z', 'sun') + f('M8 37 H40 V43 H8 Z', 'orange') + `<circle cx="24" cy="30" r="3.400" fill="${C.red}"/>` + `<circle cx="4.500" cy="11.500" r="2.800" fill="${C.sun}"/><circle cx="43.500" cy="11.500" r="2.800" fill="${C.sun}"/><circle cx="24" cy="5" r="2.800" fill="${C.sun}"/>`,
  flame: f('M25 3 C27 12 40 17 40 30 C40 39 33 45 24 45 C15 45 8 39 8 30 C8 23 12 20 14 14 C17 16 19 18 19 21 C23 17 25 10 25 3 Z', 'orange') + f('M25 24 C26 29 31 31 31 36 C31 41 28 44 24 44 C20 44 17 41 17 37 C17 32 23 30 25 24 Z', 'sun'),
  upgrade: f('M24 4 L43 23 C44 25 43 27 41 27 H33 V30 H15 V27 H7 C5 27 4 25 5 23 Z', 'lime') + f('M15 35 H33 V43 C33 44 32 45 31 45 H17 C16 45 15 44 15 43 Z', 'mint') + `<path d="M14 21 L23 12"  stroke="#fff"/>`,
  claw: f('M19 3 H29 V13 H19 Z', 'stone') + f('M15 13 H33 C35 13 36 15 35.500 17 L34 22 H14 L12.500 17 C12 15 13 13 15 13 Z', 'sun') + f('M14 22 C6 25 4 33 8 42 L14 38 C12 33 13 30 19 27 Z', 'grape') + f('M34 22 C42 25 44 33 40 42 L34 38 C36 33 35 30 29 27 Z', 'grape') + `<circle cx="24" cy="38" r="7" fill="${C.pink}"/><path d="M20.500 36 q1.500 -2.500 4 -2.500" stroke="#fff" stroke-width="2.500"/>`,
  bottle: f('M19 3 H29 V13 C35 16 37 20 37 26 V41 C37 44 35 45 33 45 H15 C13 45 11 44 11 41 V26 C11 20 13 16 19 13 Z', 'mint') + f('M11 27 H37 V38 H11 Z', 'white') + f('M17 3 H31 V8 H17 Z', 'orange') + `<path d="M17 24 q0 -4 3 -6" stroke="#fff"/>`,
  limit: f('M25 3 C27 12 40 17 40 30 C40 39 33 45 24 45 C15 45 8 39 8 30 C8 23 12 20 14 14 C17 16 19 18 19 21 C23 17 25 10 25 3 Z', 'grape') + f('M25 24 C26 29 31 31 31 36 C31 41 28 44 24 44 C20 44 17 41 17 37 C17 32 23 30 25 24 Z', 'pink'),
  snow: `<g stroke-width="9"><path d="M24 5 V43 M7.500 14.500 L40.500 33.500 M40.500 14.500 L7.500 33.500"/></g><g stroke="${C.sky}" stroke-width="4"><path d="M24 5 V43 M7.500 14.500 L40.500 33.500 M40.500 14.500 L7.500 33.500"/></g><circle cx="24" cy="24" r="5" fill="#fff"/>`,
  plus: `<path d="M24 9 V39 M9 24 H39" stroke-width="13"/><path d="M24 9 V39 M9 24 H39" stroke="#fff" stroke-width="7"/>`,
  sell: `<ellipse cx="18" cy="14" rx="13" ry="8" fill="${C.sun}"/>` + f('M5 14 V22 C5 26 11 30 18 30 C25 30 31 26 31 22 V14 C31 18 25 22 18 22 C11 22 5 18 5 14 Z', 'orange') + f('M34 24 L44 34 H38 V44 H30 V34 H24 Z', 'lime'),
};
for (const [name, body] of Object.entries(DRAWN)) save(name, g(body.replaceAll('fill="none"', 'fill="none"')));
console.log(Object.keys(FROM).length + Object.keys(DRAWN).length, 'icons');
