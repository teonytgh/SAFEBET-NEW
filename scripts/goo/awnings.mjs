/** The stalls' awnings on the home page: one seamless tile per tone (72×46, drawn with `background-repeat: round`). */
import { mkdirSync, writeFileSync } from 'node:fs';

const INK = '#1c0d31';
const TONES = {
  lime: ['#a4ee2c', '#68bd17'], sun: ['#ffd23f', '#ee9f1b'], orange: ['#ff9a3d', '#dd6716'], pink: ['#ff7fb6', '#dc4587'], red: ['#ff5f63', '#cc2f42'],
  sky: ['#5cc8ff', '#2a8fd8'], mint: ['#4fe3b0', '#1ba67a'], grape: ['#b57bff', '#7f43d6'], stone: ['#6a5a92', '#453769'],
};
const flap = (x, fill, lo) =>
  `<path d="M${x} 0h36v26a18 16 0 0 1-36 0z" fill="${fill}"/><path d="M${x} 22v4a18 16 0 0 0 36 0v-4a18 15 0 0 1-36 0z" fill="${lo}"/>`;
mkdirSync('public/goo/home', { recursive: true });
for (const [name, [base, lo]] of Object.entries(TONES)) {
  writeFileSync(
    `public/goo/home/awning-${name}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 46" width="72" height="46">${flap(0, base, lo)}${flap(36, '#fff', '#d9ccf5')}<path d="M0 3h72v5H0z" fill="#fff" opacity=".45"/><path d="M0 1.5h72M0 0v26M36 0v26M72 0v26M0 26a18 16 0 0 0 36 0a18 16 0 0 0 36 0" fill="none" stroke="${INK}" stroke-width="3"/></svg>\n`,
  );
}
