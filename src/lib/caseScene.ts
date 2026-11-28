/**
 * «Сцена» of a case (2026-11-28, the owner's BrainWorld screenshot: «фон кейсов вот так — палитра, градиент»): every case
 * card, the case page and the opening stand on a gradient scene of their theme. Picked from the case's (and its
 * section's) name, so a new case gets a fitting scene with no admin work; unknown ones cycle through calm scenes.
 */
export type CaseScene = 'royal' | 'ghost' | 'moon' | 'ocean' | 'winter' | 'meme' | 'free' | 'fire' | 'candy' | 'sky' | 'violet' | 'jungle';

const RULES: [RegExp, CaseScene][] = [
  [/импер|корол|royal|золот|gold|vip|элит|богат|миллион/i, 'royal'],
  [/призрач|ghost|хэллоу|halloween|тыкв|страш|ведьм/i, 'ghost'],
  [/лун|moon|ноч|звёзд|звезд|космос|galax|eclipse|затмен/i, 'moon'],
  [/подвод|ocean|море|аква|water|рыб|акул/i, 'ocean'],
  [/зим|нов(ый|ого)д|снег|winter|xmas|рожд|ёлк|елк|лёд|лед/i, 'winter'],
  [/мем|meme|вась|птичк|медвед|котост|кот/i, 'meme'],
  [/бесплат|free|бонус|тикет|ticket|старт/i, 'free'],
  [/огн|fire|лав|lava|вулкан|дракон|dragon|краш/i, 'fire'],
  [/канд|candy|слад|конфет|кенди|пасх/i, 'candy'],
  [/школ|school|небо|sky|облак/i, 'sky'],
  [/джунгл|jungle|лес|тропи|скибид|порк|меовл|слон/i, 'jungle'],
];

const CYCLE: CaseScene[] = ['violet', 'sky', 'ocean', 'candy', 'jungle', 'moon'];

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h);
}

export function caseScene(kase: { id: string; name: string; kind?: string | null }, section?: string | null): CaseScene {
  if (kase.kind === 'tickets' || kase.kind === 'bonus') return 'free';
  for (const text of [kase.name, section ?? '']) {
    for (const [re, scene] of RULES) if (re.test(text)) return scene;
  }
  return CYCLE[hash(kase.id) % CYCLE.length]!;
}
