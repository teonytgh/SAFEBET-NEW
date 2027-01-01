// «Goo Park» backdrop: a night amusement park in flat cartoon layers (ferris wheel, coaster, tents, goo drips, snow).
// Usage: node scripts/goo/scene.mjs  → public/goo/bg-phone.webp, public/goo/bg-pc.webp (Chromium + ffmpeg).
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright');
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const L = { sky0: '#1d0f3a', sky1: '#341a66', sky2: '#4b2482', far: '#3a1f6f', mid: '#2f185c', near: '#241148', front: '#1a0b35', snow: '#cdbcf3', lamp: '#ffc94d', goo: '#7fd420' };
const wheel = (x, y, r, c, w) => {
  let s = `<g stroke="${c}" stroke-width="${w}" fill="none"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * 0.72}" stroke-width="${w * 0.6}"/>`;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += `<path d="M${x} ${y} L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}" stroke-width="${w * 0.5}"/>`; }
  s += `<path d="M${x} ${y} L${x - r * 0.55} ${y + r * 1.45} M${x} ${y} L${x + r * 0.55} ${y + r * 1.45}" stroke-width="${w * 1.5}"/></g>`;
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r; s += `<path d="M${cx - r * 0.1} ${cy} h${r * 0.2} v${r * 0.1} q0 ${r * 0.08} -${r * 0.1} ${r * 0.08} q-${r * 0.1} 0 -${r * 0.1} -${r * 0.08} z" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${w * 0.75}" fill="${L.lamp}" opacity="${0.35 + 0.4 * rnd()}"/>`; }
  return s;
};
const tent = (x, y, w, h, c, d, snow = true) => {
  const n = 6, s = w / n; let o = '';
  for (let i = 0; i < n; i++) o += `<path d="M${x + w / 2} ${y} L${x + i * s} ${y + h * 0.45} h${s} z" fill="${i % 2 ? c : d}"/><path d="M${x + i * s} ${y + h * 0.45} q${s / 2} ${h * 0.14} ${s} 0 v${h * 0.55} h-${s} z" fill="${i % 2 ? d : c}"/>`;
  o += `<path d="M${x + w / 2} ${y - h * 0.16} v${h * 0.18}" stroke="${d}" stroke-width="5"/><path d="M${x + w / 2} ${y - h * 0.16} l${w * 0.13} ${h * 0.05} l-${w * 0.13} ${h * 0.05} z" fill="${L.goo}" opacity=".6"/>`;
  if (snow) o += `<path d="M${x + w / 2 - w * 0.2} ${y + h * 0.18} Q${x + w / 2 - w * 0.04} ${y - h * 0.02} ${x + w / 2} ${y - 4} Q${x + w / 2 + w * 0.04} ${y - h * 0.02} ${x + w / 2 + w * 0.2} ${y + h * 0.18} q-${w * 0.05} ${h * 0.05} -${w * 0.09} -${h * 0.01} q-${w * 0.05} ${h * 0.07} -${w * 0.11} 0 q-${w * 0.06} ${h * 0.06} -${w * 0.1} 0 q-${w * 0.05} ${h * 0.05} -${w * 0.1} ${h * 0.01} z" fill="${L.snow}" opacity=".5"/>`;
  return o;
};
const garland = (x1, y1, x2, y2, sag) => {
  let s = `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}" fill="none" stroke="${L.front}" stroke-width="3"/>`;
  const col = ['#ffc94d', '#ff7fb6', '#7fd420', '#5cc8ff'];
  for (let i = 1; i < 9; i++) { const t = i / 9, m = 1 - t; const x = m * m * x1 + 2 * m * t * ((x1 + x2) / 2) + t * t * x2, y = m * m * y1 + 2 * m * t * (Math.max(y1, y2) + sag) + t * t * y2; s += `<circle cx="${x}" cy="${y + 6}" r="5" fill="${col[i % 4]}" opacity=".55"/>`; }
  return s;
};
const hills = (W, y, amp, c, snow) => { let d = `M0 ${y}`; const n = 6; for (let i = 0; i < n; i++) d += ` q${W / n / 2} ${-amp * (0.5 + rnd())} ${W / n} 0`; const top = d; return `<path d="${d} V4000 H0 Z" fill="${c}"/>` + (snow ? `<path d="${top}" fill="none" stroke="${L.snow}" stroke-width="7" opacity=".28"/>` : ''); };
const stars = (W, H, n) => { let s = ''; for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * H, r = 1.4 + rnd() * 2.4; s += rnd() > 0.8 ? `<path d="M${x} ${y - r * 3.4} L${x + r} ${y - r} L${x + r * 3.4} ${y} L${x + r} ${y + r} L${x} ${y + r * 3.4} L${x - r} ${y + r} L${x - r * 3.4} ${y} L${x - r} ${y - r} Z" fill="#fff" opacity=".4"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.15 + rnd() * 0.3}"/>`; } return s; };
const coaster = (W, y, c) => { const d = `M-20 ${y} C${W * 0.12} ${y - 260} ${W * 0.22} ${y - 260} ${W * 0.3} ${y - 40} S${W * 0.45} ${y - 190} ${W * 0.55} ${y - 170} S${W * 0.72} ${y + 20} ${W * 0.8} ${y - 90} S${W * 0.95} ${y - 220} ${W + 30} ${y - 210}`; let s = ''; for (let x = 0; x < W; x += 34) s += `<path d="M${x} ${y + 300} V${y - 260}" stroke="${c}" stroke-width="5"/>`; return `<clipPath id="u"><path d="${d} V4000 H-20 Z"/></clipPath><g clip-path="url(#u)" opacity=".75">${s}</g><path d="${d}" fill="none" stroke="${c}" stroke-width="13"/><path d="${d}" fill="none" stroke="${L.snow}" stroke-width="3" opacity=".3" transform="translate(0 -8)"/>`; };
function scene(W, H) {
  const pc = W > H, y = pc ? H * 0.72 : H * 0.66;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.sky0}"/><stop offset=".5" stop-color="${L.sky1}"/><stop offset=".8" stop-color="${L.sky2}"/></linearGradient></defs>
  <rect width="${W}" height="${H}" fill="url(#s)"/>
  ${stars(W, y, pc ? 130 : 80)}
  <circle cx="${W * 0.8}" cy="${H * (pc ? 0.2 : 0.17)}" r="${pc ? 92 : 76}" fill="#5f35a4"/><circle cx="${W * 0.8 - 20}" cy="${H * (pc ? 0.2 : 0.17) - 16}" r="${pc ? 70 : 58}" fill="#6f42b8"/><circle cx="${W * 0.8 + 22}" cy="${H * (pc ? 0.2 : 0.17) + 20}" r="12" fill="#5f35a4"/><circle cx="${W * 0.8 - 30}" cy="${H * (pc ? 0.2 : 0.17) + 8}" r="8" fill="#5f35a4"/>
  ${hills(W, y + 30, 150, L.far, true)}
  ${wheel(pc ? W * 0.16 : W * 0.2, y - (pc ? 200 : 190), pc ? 210 : 190, '#5a35a0', 9)}
  ${coaster(W, y + 120, L.mid)}
  ${tent(pc ? W * 0.72 : W * 0.56, y - 20, pc ? 330 : 330, 330, '#3d2175', '#2c1557')}
  ${hills(W, y + 250, 90, L.near, true)}
  ${tent(pc ? W * 0.05 : -70, y + 150, 300, 300, '#38206d', '#27124f')}
  ${garland(-20, y + 60, W * 0.5, y + 130, 120)}${garland(W * 0.5, y + 130, W + 20, y + 40, 130)}
  ${hills(W, y + 430, 60, L.front, true)}
  </svg>`;
}
const b = await chromium.launch();
for (const [name, W, H, q] of [['bg-phone', 860, 1860, 74], ['bg-pc', 1920, 1200, 74]]) {
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<style>body{margin:0}</style>${scene(W, H)}`);
  const png = `${tmpdir()}/${name}.png`;
  await p.screenshot({ path: png });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libwebp', '-quality', String(q), `public/goo/${name}.webp`]);
  await p.close();
}
await b.close();
