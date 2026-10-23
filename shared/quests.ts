/**
 * «Задания»: daily (an MSK day) and weekly (an MSK week from Monday) quests, all about playing — progress is read from
 * the game history, nothing to track. Rewards are coins, once per quest and period.
 *
 * Never in the red: every reward is a small share of the turnover it asks for (≤ 3 % on the house's games, which keep
 * 12 %); the friend quest pays 5 % of a friend's turnover; there is nothing for logging in or depositing (free coins for
 * a login or a deposit would be farmed with second accounts).
 */
export type QuestKind = 'daily' | 'weekly';
/** case / upgrade / battle: paid stakes in that game; friend: friends who played FRIEND_QUEST_TURNOVER; days: days of the week with a daily quest done. */
export type QuestMetric = 'case' | 'upgrade' | 'battle' | 'friend' | 'days';

export interface Quest {
  id: string;
  kind: QuestKind;
  metric: QuestMetric;
  target: number;
  reward: number;
  name: string;
  text: string;
  /** The brainrot on the quest card. */
  mascot: string;
}

export const FRIEND_QUEST_TURNOVER = 300;

export const QUESTS: readonly Quest[] = [
  { id: 'd-cases', kind: 'daily', metric: 'case', target: 100, reward: 3, name: 'Разминка Гарамы', text: 'Открой платные кейсы на 100 B', mascot: 'garama-and-madundung' },
  { id: 'd-upgrade', kind: 'daily', metric: 'upgrade', target: 100, reward: 3, name: 'Апгрейд Тралаледона', text: 'Сыграй в апгрейдере на 100 B', mascot: 'tralaledon' },
  { id: 'd-battle', kind: 'daily', metric: 'battle', target: 100, reward: 3, name: 'Батл Лос Хакерс', text: 'Сыграй в батлах на 100 B', mascot: 'los-hackers' },
  { id: 'w-cases', kind: 'weekly', metric: 'case', target: 1_500, reward: 40, name: 'Комбинасион недели', text: 'Открой платные кейсы на 1 500 B', mascot: 'la-supreme-combinasion' },
  { id: 'w-upgrade', kind: 'weekly', metric: 'upgrade', target: 1_500, reward: 40, name: 'Ядерный апгрейд', text: 'Сыграй в апгрейдере на 1 500 B', mascot: 'nuclearo-dinossauro' },
  {
    id: 'w-friend',
    kind: 'weekly',
    metric: 'friend',
    target: 1,
    reward: 15,
    name: 'Лос Амигос',
    text: `Позови друга — он сыграет в кейсах и батлах на ${FRIEND_QUEST_TURNOVER} B за неделю`,
    mascot: 'los-amigos',
  },
  { id: 'w-days', kind: 'weekly', metric: 'days', target: 7, reward: 25, name: 'Мани-мани неделя', text: 'Выполняй ежедневные задания все 7 дней недели', mascot: 'money-money-bros' },
];

const DAY = 86_400_000;
const MSK = 3 * 3_600_000;

/** MSK day number and its start (UTC ms). */
export const dayIndex = (ms: number) => Math.floor((ms + MSK) / DAY);
export const dayStart = (d: number) => d * DAY - MSK;

export interface QuestView extends Quest {
  progress: number;
  claimed: boolean;
  /** When the period (and the quest) resets. */
  endsAt: number;
}
