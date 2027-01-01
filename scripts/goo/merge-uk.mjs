// Folds docs/uk/*.json ({ "ru": "uk" } per area) into src/lib/i18n-uk.json; existing entries win.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const file = 'src/lib/i18n-uk.json';
const dict = JSON.parse(readFileSync(file, 'utf8'));
const before = Object.keys(dict).length;
for (const f of readdirSync('docs/uk')) for (const [k, v] of Object.entries(JSON.parse(readFileSync(`docs/uk/${f}`, 'utf8')))) if (typeof v === 'string' && !(k in dict)) dict[k] = v;
writeFileSync(file, `${JSON.stringify(dict, null, 2)}\n`);
console.log(before, '→', Object.keys(dict).length);
