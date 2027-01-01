/**
 * Українська (2026-11-17, the owner: «добавь украинский язык»). No ready translation of our app exists, so this is our
 * own dictionary (src/lib/i18n-uk.json, keyed by the Russian text) applied to the rendered page: a MutationObserver
 * swaps every text node, placeholder, title and aria-label that matches a key (exact, after trimming) or one of the
 * prefixes below. The main screens are covered (menu, header, bottom bar, home, cases, upgrader, profile, bonuses,
 * settings, quests, battles, dice); what isn't in the dictionary stays Russian. Server and bot texts stay Russian.
 * Device-local choice `brainrotcrash:lang` (ru | uk); switching reloads the app.
 */
export type Lang = 'ru' | 'uk';
const KEY = 'brainrotcrash:lang';

export function getLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'uk' ? 'uk' : 'ru';
  } catch {
    return 'ru';
  }
}

export function setLang(lang: Lang) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* private mode */
  }
  location.reload();
}

const DICT = new Map<string, string>();
/** «Осталось 5 из 60» is found as «Осталось # из #»: a key with numbers stands for the same words with any numbers. */
const SHAPES = new Map<string, string>();
const NUM = /\d+(?:[\s.,:]\d+)*/g;

function fill(dict: Record<string, string>) {
  for (const [ru, uk] of Object.entries(dict)) {
    DICT.set(ru, uk);
    const a = ru.match(NUM);
    // Only when the numbers stand in the same order in both languages.
    if (a && a.join('|') === (uk.match(NUM) ?? []).join('|')) SHAPES.set(ru.replace(NUM, '#'), uk.replace(NUM, '#'));
  }
}
const PREFIXES: [string, string][] = [
  ['Открыть за ', 'Відкрити за '],
  ['Пополнить — не хватает ', 'Поповнити — бракує '],
  ['Сброс через ', 'Скидання через '],
  ['Задания ', 'Завдання '],
  ['Ранг: ', 'Ранг: '],
  ['Крутить ещё ', 'Крутити ще '],
  ['Продать ', 'Продати '],
  ['Создать батл ', 'Створити батл '],
  ['Не хватает ', 'Бракує '],
  ['до «', 'до «'],
];

function tr(raw: string): string | null {
  const t = raw.trim();
  if (!t || !/[А-Яа-яЁё]/.test(t)) return null;
  const hit = DICT.get(t);
  if (hit != null) return raw.replace(t, hit);
  const nums = t.match(NUM);
  const shape = nums && SHAPES.get(t.replace(NUM, '#'));
  if (shape) {
    let i = 0;
    return raw.replace(t, () => shape.replace(/#/g, () => nums[i++] ?? ''));
  }
  for (const [ru, uk] of PREFIXES) if (t.startsWith(ru)) return raw.replace(ru, uk);
  return null;
}

const ATTRS = ['placeholder', 'title', 'aria-label'];

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    const n = tr(root.nodeValue ?? '');
    if (n != null && n !== root.nodeValue) root.nodeValue = n;
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.closest('[data-no-i18n]')) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v) {
      const n = tr(v);
      if (n != null && n !== v) el.setAttribute(a, n);
    }
  }
  for (let c = el.firstChild; c; c = c.nextSibling) walk(c);
}

export function installI18n() {
  if (getLang() !== 'uk' || typeof MutationObserver === 'undefined') return;
  document.documentElement.lang = 'uk';
  // A chunk of its own: players who read Russian never download it.
  void import('./i18n-uk.json').then(({ default: dict }) => {
    fill(dict as Record<string, string>);
    watch();
  });
}

function watch() {
  walk(document.body);
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') walk(m.target);
      else if (m.type === 'attributes') walk(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
