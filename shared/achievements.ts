/**
 * Achievements (2026-11-07, the owner: «очень много достижений… получают титул, например останови ракетку на 20х —
 * Космонавт, и описание за что получено»). Each one is a title the player earns by playing; no coins, no prizes.
 * Every achievement is «stat ≥ goal» over numbers the server counts from the player's own history
 * (server/achievements.ts#statsOf: real stakes only, never demo), so the page can show progress for free.
 */

export type AchGroup = 'cases' | 'upgrade' | 'crash' | 'dice' | 'mines' | 'fuse' | 'battle' | 'luck' | 'play' | 'life' | 'friends' | 'secret';

export type AchTier = 'common' | 'rare' | 'epic' | 'legend' | 'mythic';

/** What the server counts per player (see server/achievements.ts). */
export type AchStat =
  | 'case_n' | 'case_free' | 'case_ticket' | 'case_x3' | 'case_x5' | 'case_kinds' | 'case_okup' | 'case_x10' | 'case_x50' | 'case_x100' | 'case_gift' | 'mut'
  | 'up_n' | 'up_win' | 'up_win_50' | 'up_win_25' | 'up_win_10' | 'up_win_5' | 'up_win_1' | 'up_win_75' | 'up_mult'
  | 'crash_n' | 'crash_win' | 'crash_max' | 'crash_low'
  | 'dice_n' | 'dice_win' | 'dice_x3'
  | 'mines_n' | 'mines_win' | 'mines_picks' | 'mines_win10' | 'mines_win20' | 'mines_mult' | 'mines_bust1'
  | 'fuse_n' | 'fuse_up' | 'fuse_x15'
  | 'battle_n' | 'battle_win'
  | 'stake' | 'big_stake' | 'best' | 'games' | 'plays'
  | 'days' | 'night' | 'age' | 'quests' | 'pass'
  | 'friends' | 'deposits' | 'deposited' | 'item_dep' | 'withdrawn' | 'giveaway' | 'squid_play' | 'squid_win' | 'sky' | 'nick'
  | 'ach';

export interface Achievement {
  id: string;
  /** The title the player gets. */
  title: string;
  /** What it was earned for (shown on the title card). */
  desc: string;
  group: AchGroup;
  tier: AchTier;
  stat: AchStat;
  goal: number;
  /** A brainrot picture (`/brainrots/<icon>.webp`). */
  icon: string;
  /** Hidden until earned: «???» and no hint. */
  secret?: boolean;
}

export const ACH_GROUPS: { id: AchGroup; label: string }[] = [
  { id: 'cases', label: 'Кейсы' },
  { id: 'upgrade', label: 'Апгрейдер' },
  { id: 'crash', label: 'Краш' },
  { id: 'dice', label: 'Дайсы' },
  { id: 'mines', label: 'Мины' },
  { id: 'fuse', label: 'FUSE' },
  { id: 'battle', label: 'Батлы' },
  { id: 'luck', label: 'Удача и дропы' },
  { id: 'play', label: 'Игрок' },
  { id: 'life', label: 'Жизнь в игре' },
  { id: 'friends', label: 'Друзья и сообщество' },
  { id: 'secret', label: 'Секретные' },
];

export const TIER_COLOR: Record<AchTier, string> = {
  common: '#9fb0c4',
  rare: '#4da3ff',
  epic: '#b36bff',
  legend: '#ffc94d',
  mythic: '#ff4d6d',
};

export const TIER_LABEL: Record<AchTier, string> = {
  common: 'Обычное',
  rare: 'Редкое',
  epic: 'Эпическое',
  legend: 'Легендарное',
  mythic: 'Мифическое',
};

type Row = [id: string, title: string, desc: string, stat: AchStat, goal: number, tier: AchTier, icon: string, secret?: boolean];

const ROWS: Record<AchGroup, Row[]> = {
  cases: [
    ['case-1', 'Первооткрыватель', 'Открыл свой первый кейс', 'case_n', 1, 'common', 'bupin-bani'],
    ['case-10', 'Кейсоман', 'Открыл 10 кейсов', 'case_n', 10, 'common', 'chillin-chili'],
    ['case-50', 'Распаковщик', 'Открыл 50 кейсов', 'case_n', 50, 'rare', 'cooki-and-milki'],
    ['case-100', 'Коллекционер коробок', 'Открыл 100 кейсов', 'case_n', 100, 'rare', 'gym-bros'],
    ['case-500', 'Король кейсов', 'Открыл 500 кейсов', 'case_n', 500, 'epic', 'la-grande-combinasion'],
    ['case-1000', 'Повелитель сундуков', 'Открыл 1 000 кейсов', 'case_n', 1000, 'legend', 'la-supreme-combinasion'],
    ['case-5000', 'Бездонный сундук', 'Открыл 5 000 кейсов', 'case_n', 5000, 'mythic', 'los-secret-combinasionas'],
    ['free-1', 'Халявщик', 'Открыл бесплатный кейс', 'case_free', 1, 'common', 'bunny-and-eggy'],
    ['free-10', 'Подписчик со стажем', 'Открыл 10 бесплатных кейсов', 'case_free', 10, 'rare', 'love-love-bear'],
    ['free-50', 'Мастер халявы', 'Открыл 50 бесплатных кейсов', 'case_free', 50, 'epic', 'rosey-and-teddy'],
    ['ticket-1', 'Билетёр', 'Открыл кейс за билеты', 'case_ticket', 1, 'common', 'tictac-sahur'],
    ['ticket-10', 'Контролёр', 'Открыл 10 кейсов за билеты', 'case_ticket', 10, 'rare', 'los-tictacs'],
    ['x3-1', 'Тройной удар', 'Открыл кейс сразу x3', 'case_x3', 1, 'common', 'los-primos'],
    ['x5-1', 'Пятёрочка', 'Открыл кейс сразу x5', 'case_x5', 1, 'rare', 'los-amigos'],
    ['x5-20', 'Конвейер', 'Открыл кейсы x5 двадцать раз', 'case_x5', 20, 'epic', 'los-combinasionas'],
    ['kinds-5', 'Дегустатор', 'Открыл 5 разных кейсов', 'case_kinds', 5, 'common', 'pizza-and-ranch'],
    ['kinds-15', 'Гурман', 'Открыл 15 разных кейсов', 'case_kinds', 15, 'rare', 'la-food-combinasion'],
    ['kinds-30', 'Знаток витрины', 'Открыл 30 разных кейсов', 'case_kinds', 30, 'epic', 'los-spaghettis'],
    ['okup-1', 'Окупщик', 'Впервые выбил из кейса дороже его цены', 'case_okup', 1, 'common', 'cash-or-card'],
    ['okup-25', 'Везунчик', 'Окупил кейс 25 раз', 'case_okup', 25, 'rare', 'fortunu-and-cashuru'],
    ['okup-100', 'Мистер Окуп', 'Окупил кейс 100 раз', 'case_okup', 100, 'epic', 'money-money-bros'],
    ['x10-1', 'Десятикратный', 'Выбил из кейса в 10 раз дороже его цены', 'case_x10', 1, 'epic', 'gold-gold-gold'],
    ['x50-1', 'Джекпот', 'Выбил из кейса в 50 раз дороже его цены', 'case_x50', 1, 'legend', 'rico-dinero'],
    ['x100-1', 'Легенда барабана', 'Выбил из кейса в 100 раз дороже его цены', 'case_x100', 1, 'mythic', 'dragon-cannelloni'],
    ['gift-1', 'Подарочек', 'Открыл кейс по подарочному открытию', 'case_gift', 1, 'common', 'festive-67'],
    ['mut-1', 'Мутант', 'Выиграл мутационного брейнрота', 'mut', 1, 'rare', 'nuclearo-dinossauro'],
    ['mut-10', 'Генетик', 'Выиграл 10 мутационных брейнротов', 'mut', 10, 'epic', 'hydra-bunny'],
    ['mut-50', 'Безумный учёный', 'Выиграл 50 мутационных брейнротов', 'mut', 50, 'legend', 'hydra-dragon-cannelloni'],
  ],
  upgrade: [
    ['up-1', 'Механик', 'Сделал первый апгрейд', 'up_n', 1, 'common', 'grabatron'],
    ['up-50', 'Инженер', 'Сделал 50 апгрейдов', 'up_n', 50, 'rare', 'digi-narwhal'],
    ['up-250', 'Конструктор', 'Сделал 250 апгрейдов', 'up_n', 250, 'epic', 'los-hackers'],
    ['up-1000', 'Изобретатель', 'Сделал 1 000 апгрейдов', 'up_n', 1000, 'legend', 'kraken'],
    ['upw-1', 'Прокачка', 'Выиграл первый апгрейд', 'up_win', 1, 'common', 'ketupat-bros'],
    ['upw-25', 'Апгрейдер', 'Выиграл 25 апгрейдов', 'up_win', 25, 'rare', 'swaggy-bros'],
    ['upw-100', 'Мастер апгрейда', 'Выиграл 100 апгрейдов', 'up_win', 100, 'epic', 'los-dragons'],
    ['upw-50p', 'Монетка', 'Выиграл апгрейд с шансом 50% или меньше', 'up_win_50', 1, 'common', 'w-or-l'],
    ['upw-25p', 'Смельчак', 'Выиграл апгрейд с шансом 25% или меньше', 'up_win_25', 1, 'rare', 'ventoliero-pavlino'],
    ['upw-10p', 'Снайпер', 'Выиграл апгрейд с шансом 10% или меньше', 'up_win_10', 1, 'epic', 'signore-carapace'],
    ['upw-5p', 'Ювелир', 'Выиграл апгрейд с шансом 5% или меньше', 'up_win_5', 1, 'legend', 'orchidox'],
    ['upw-75p', 'Осторожный', 'Выиграл 10 апгрейдов с шансом 75%', 'up_win_75', 10, 'common', 'elefanto-frigo'],
    ['upm-10', 'Ракетный рост', 'Выиграл апгрейд в 10 раз дороже ставки', 'up_mult', 10, 'epic', 'celestial-pegasus'],
  ],
  crash: [
    ['crash-1', 'Пилот', 'Совершил первый полёт в Краше', 'crash_n', 1, 'common', 'meowl'],
    ['crash-100', 'Лётчик-испытатель', 'Совершил 100 полётов', 'crash_n', 100, 'rare', 'griffin'],
    ['crash-500', 'Ас', 'Совершил 500 полётов', 'crash_n', 500, 'epic', 'arco-dragon'],
    ['crashw-10', 'Штурман', 'Успел выйти из ракеты 10 раз', 'crash_win', 10, 'common', 'moby-bros'],
    ['crashw-100', 'Командир экипажа', 'Успел выйти из ракеты 100 раз', 'crash_win', 100, 'epic', 'capitano-moby'],
    ['crashx-2', 'Взлёт', 'Остановил ракету на x2', 'crash_max', 2, 'common', 'wave-rider'],
    ['crashx-5', 'Стратосфера', 'Остановил ракету на x5', 'crash_max', 5, 'rare', 'cupid-wings'],
    ['crashx-10', 'Орбита', 'Остановил ракету на x10', 'crash_max', 10, 'epic', 'dragon-aquanini'],
    ['crashx-20', 'Космонавт', 'Остановил ракету на x20', 'crash_max', 20, 'legend', 'celestial-pegasus'],
    ['crashx-50', 'Звёздный странник', 'Остановил ракету на x50', 'crash_max', 50, 'mythic', 'eviledon'],
  ],
  dice: [
    ['dice-1', 'Игрок в кости', 'Бросил кости впервые', 'dice_n', 1, 'common', 'rubiko-and-kubiko'],
    ['dice-100', 'Бросающий', 'Сыграл в дайсы 100 раз', 'dice_n', 100, 'rare', 'spooky-and-pumpky'],
    ['dice-500', 'Хозяин стола', 'Сыграл в дайсы 500 раз', 'dice_n', 500, 'epic', 'la-casa-boo'],
    ['dicew-10', 'Тыквенный удачник', 'Выиграл в дайсы 10 раз', 'dice_win', 10, 'common', 'headless-horseman'],
    ['dicew-100', 'Тыквенный король', 'Выиграл в дайсы 100 раз', 'dice_win', 100, 'epic', 'cerberus'],
    ['dicex3-1', 'Тройка', 'Выиграл x3 в дайсах', 'dice_x3', 1, 'rare', 'kalika-bros'],
    ['dicex3-10', 'Счастливые кости', 'Выиграл x3 в дайсах 10 раз', 'dice_x3', 10, 'legend', 'duggy-bros'],
  ],
  mines: [
    ['mines-1', 'Сапёр-новичок', 'Сыграл в мины впервые', 'mines_n', 1, 'common', 'dug-dug-dug'],
    ['mines-100', 'Сапёр', 'Сыграл в мины 100 раз', 'mines_n', 100, 'rare', 'junk-pork'],
    ['mines-500', 'Минёр', 'Сыграл в мины 500 раз', 'mines_n', 500, 'epic', 'john-pork'],
    ['minesw-10', 'Чистое поле', 'Забрал выигрыш в минах 10 раз', 'mines_win', 10, 'common', 'cloverat-clapat'],
    ['minesw-100', 'Разминёр', 'Забрал выигрыш в минах 100 раз', 'mines_win', 100, 'epic', 'signore-carapace'],
    ['minesp-10', 'Десять шагов', 'Открыл 10 клеток за раунд и забрал выигрыш', 'mines_picks', 10, 'rare', 'stekini-fatini'],
    ['minesp-20', 'Тропа смерти', 'Открыл 20 клеток за раунд и забрал выигрыш', 'mines_picks', 20, 'legend', 'sammyni-fatini'],
    ['mines10-1', 'Ходок по краю', 'Забрал выигрыш на поле с 10+ минами', 'mines_win10', 1, 'rare', 'tang-tang-keletang'],
    ['mines20-1', 'Бессмертный', 'Забрал выигрыш на поле с 20+ минами', 'mines_win20', 1, 'legend', 'guest-666'],
    ['minesx-50', 'Миноискатель', 'Забрал x50 в минах', 'mines_mult', 50, 'mythic', 'nuclearo-dinossauro'],
  ],
  fuse: [
    ['fuse-1', 'Кормилец дома', 'Покормил дом FUSE впервые', 'fuse_n', 1, 'common', 'burguro-and-fryuro'],
    ['fuse-50', 'Повар', 'Покормил дом FUSE 50 раз', 'fuse_n', 50, 'rare', 'ketchuru-and-musturu'],
    ['fuse-200', 'Шеф-повар', 'Покормил дом FUSE 200 раз', 'fuse_n', 200, 'epic', 'la-food-combinasion'],
    ['fuseup-1', 'Вкусно', 'Дом FUSE выплюнул брейнрота дороже ставки', 'fuse_up', 1, 'rare', 'popuru-and-fizzuru'],
    ['fusex-15', 'Деликатес', 'Дом FUSE выплюнул x1.5 и больше', 'fuse_x15', 1, 'legend', 'fragola-la-la-la'],
  ],
  battle: [
    ['battle-1', 'Дуэлянт', 'Сыграл первый батл', 'battle_n', 1, 'common', 'tralaledon'],
    ['battle-50', 'Гладиатор', 'Сыграл 50 батлов', 'battle_n', 50, 'rare', 'orcaledon'],
    ['battle-200', 'Полководец', 'Сыграл 200 батлов', 'battle_n', 200, 'epic', 'los-admins'],
    ['battlew-1', 'Первая кровь', 'Выиграл первый батл', 'battle_win', 1, 'common', 'eviledon'],
    ['battlew-25', 'Чемпион арены', 'Выиграл 25 батлов', 'battle_win', 25, 'epic', 'hydra-dragon-cannelloni'],
    ['battlew-100', 'Непобедимый', 'Выиграл 100 батлов', 'battle_win', 100, 'legend', 'los-dragons'],
  ],
  luck: [
    ['best-100', 'Первая сотня', 'Выиграл брейнрота за 100 B и дороже', 'best', 100, 'common', 'lavadorito-spinito'],
    ['best-1000', 'Тысячник', 'Выиграл брейнрота за 1 000 B и дороже', 'best', 1000, 'rare', 'dragon-cannelloni'],
    ['best-10000', 'Богач', 'Выиграл брейнрота за 10 000 B и дороже', 'best', 10000, 'epic', 'strawberry-elephant'],
    ['best-50000', 'Олигарх', 'Выиграл брейнрота за 50 000 B и дороже', 'best', 50000, 'legend', 'money-money-puggy'],
    ['best-200000', 'Шейх', 'Выиграл брейнрота за 200 000 B и дороже', 'best', 200000, 'mythic', 'headless-horseman'],
    ['big-1000', 'Крупная ставка', 'Поставил брейнрота за 1 000 B за раз', 'big_stake', 1000, 'rare', 'gold-gold-gold'],
    ['big-10000', 'Ва-банк', 'Поставил брейнрота за 10 000 B за раз', 'big_stake', 10000, 'legend', 'la-secret-combinasion'],
  ],
  play: [
    ['stake-100', 'Игрок', 'Сыграл на 100 B', 'stake', 100, 'common', 'skibidi-toilet'],
    ['stake-1000', 'Азартный', 'Сыграл на 1 000 B', 'stake', 1000, 'common', 'tirilikalika-tirilikalako'],
    ['stake-10000', 'Хайроллер', 'Сыграл на 10 000 B', 'stake', 10000, 'rare', 'money-money-reindeer'],
    ['stake-100000', 'Кит', 'Сыграл на 100 000 B', 'stake', 100000, 'epic', 'capitano-moby'],
    ['stake-1000000', 'Мегалодон', 'Сыграл на 1 000 000 B', 'stake', 1000000, 'mythic', 'jelly-moby'],
    ['games-3', 'Разносторонний', 'Сыграл в 3 разные игры', 'games', 3, 'common', 'los-tangcitos'],
    ['games-7', 'Мастер на все руки', 'Сыграл во все 7 игр: кейсы, батлы, апгрейдер, краш, дайсы, мины, FUSE', 'games', 7, 'epic', 'los-combinasionas'],
    ['plays-100', 'Сотня партий', 'Сыграл 100 партий', 'plays', 100, 'common', 'ketupat-kepat'],
    ['plays-1000', 'Тысяча партий', 'Сыграл 1 000 партий', 'plays', 1000, 'rare', 'tictac-sahur'],
    ['plays-10000', 'Неутомимый', 'Сыграл 10 000 партий', 'plays', 10000, 'legend', 'globa-stepa'],
  ],
  life: [
    ['days-3', 'Завсегдатай', 'Играл в 3 разных дня', 'days', 3, 'common', 'antonio'],
    ['days-7', 'Неделя в игре', 'Играл в 7 разных дней', 'days', 7, 'common', 'foxini-lanternini'],
    ['days-30', 'Месяц с нами', 'Играл в 30 разных дней', 'days', 30, 'rare', 'reinito-sleighito'],
    ['days-100', 'Ветеран', 'Играл в 100 разных дней', 'days', 100, 'legend', 'santas-sleigh'],
    ['age-30', 'Старожил', 'Аккаунту 30 дней', 'age', 30, 'common', 'ginger-gerat'],
    ['age-180', 'Аксакал', 'Аккаунту полгода', 'age', 180, 'epic', 'dragon-gingerini'],
    ['quests-1', 'Исполнитель', 'Выполнил первое задание', 'quests', 1, 'common', 'los-sekolahs'],
    ['quests-25', 'Охотник за заданиями', 'Выполнил 25 заданий', 'quests', 25, 'rare', 'witch-broom'],
    ['quests-100', 'Мастер заданий', 'Выполнил 100 заданий', 'quests', 100, 'epic', 'los-sekolahs'],
    ['pass-1', 'Пасс-новичок', 'Забрал первую награду батл пасса', 'pass', 1, 'common', 'dragon-cannelloni'],
    ['pass-15', 'Полпути', 'Забрал 15 наград батл пасса', 'pass', 15, 'rare', 'arco-dragon'],
    ['pass-30', 'Финалист сезона', 'Забрал 30 наград батл пасса', 'pass', 30, 'epic', 'griffin'],
    ['sky-1', 'Небесный странник', 'Летал в «Небе Meowl»', 'sky', 1, 'common', 'meowl'],
    ['squid-1', 'Участник Игры', 'Сыграл в «Игру Кальмара»', 'squid_play', 1, 'common', 'kraken'],
    ['squidw-1', 'Последний выживший', 'Первым перешёл стеклянный мост в «Игре Кальмара»', 'squid_win', 1, 'legend', 'kraken'],
    ['giveaway-1', 'Счастливый билет', 'Выиграл розыгрыш', 'giveaway', 1, 'epic', 'fortunu-and-cashuru'],
  ],
  friends: [
    ['friends-1', 'Душа компании', 'Пригласил первого друга', 'friends', 1, 'common', 'los-amigos'],
    ['friends-5', 'Вожак', 'Пригласил 5 друзей', 'friends', 5, 'rare', 'los-primos'],
    ['friends-25', 'Лидер стаи', 'Пригласил 25 друзей', 'friends', 25, 'epic', 'los-tacoritas'],
    ['friends-100', 'Гуру', 'Пригласил 100 друзей', 'friends', 100, 'legend', 'los-combinasionas'],
    ['dep-1', 'Инвестор', 'Сделал первое пополнение', 'deposits', 1, 'common', 'cash-or-card'],
    ['dep-1000', 'Спонсор', 'Пополнил на 1 000 B', 'deposited', 1000, 'rare', 'money-money-bros'],
    ['dep-10000', 'Меценат', 'Пополнил на 10 000 B', 'deposited', 10000, 'epic', 'gold-gold-gold'],
    ['dep-100000', 'Золотой фонд', 'Пополнил на 100 000 B', 'deposited', 100000, 'mythic', 'rico-dinero'],
    ['itemdep-1', 'Торговец', 'Пополнил брейнротами', 'item_dep', 1, 'common', 'bacuru-and-egguru'],
    ['withdraw-1', 'Первый вывод', 'Вывел брейнротов в Roblox', 'withdrawn', 1, 'rare', 'santas-sleigh'],
    ['withdraw-10', 'Курьер', 'Вывел брейнротов 10 раз', 'withdrawn', 10, 'epic', 'reinito-sleighito'],
    ['nick-1', 'Фанат', 'Носит @BrainrotCrash в имени Telegram', 'nick', 1, 'rare', 'tirilikalika-tirilikalako'],
    ['ach-10', 'Охотник за титулами', 'Получил 10 достижений', 'ach', 10, 'rare', 'swaggy-bros'],
    ['ach-25', 'Коллекционер титулов', 'Получил 25 достижений', 'ach', 25, 'epic', 'la-jolly-grande'],
    ['ach-50', 'Легенда BrainrotCrash', 'Получил 50 достижений', 'ach', 50, 'legend', 'la-supreme-combinasion'],
    ['ach-100', 'Абсолют', 'Получил 100 достижений', 'ach', 100, 'mythic', 'los-secret-combinasionas'],
  ],
  secret: [
    ['s-crash100', 'Покоритель галактики', 'Остановил ракету на x100', 'crash_max', 100, 'mythic', 'eviledon', true],
    ['s-crashlow', 'Не взлетел', 'Ракета упала, едва оторвавшись от земли (до x1.05)', 'crash_low', 1, 'rare', 'no-image', true],
    ['s-up1', 'Избранный', 'Выиграл апгрейд с шансом 1% или меньше', 'up_win_1', 1, 'mythic', 'orchidox', true],
    ['s-bust1', 'Первый шаг — последний', 'Подорвался на первой же клетке в минах', 'mines_bust1', 1, 'rare', 'nuclearo-dinossauro', true],
    ['s-night', 'Сова', 'Сыграл 10 партий с 3 до 5 ночи по Москве', 'night', 10, 'rare', 'spooky-and-pumpky', true],
    ['s-mut100', 'Повелитель мутаций', 'Выиграл 100 мутационных брейнротов', 'mut', 100, 'mythic', 'hydra-bunny', true],
    ['s-x5-100', 'Фабрика', 'Открыл кейсы x5 сто раз', 'case_x5', 100, 'legend', 'grabatron', true],
    ['s-dice-x3-50', 'Повелитель тыкв', 'Выиграл x3 в дайсах 50 раз', 'dice_x3', 50, 'mythic', 'headless-horseman', true],
  ],
};

export const ACHIEVEMENTS: Achievement[] = (Object.keys(ROWS) as AchGroup[]).flatMap((group) =>
  ROWS[group].map(([id, title, desc, stat, goal, tier, icon, secret]) => ({ id, title, desc, group, tier, stat, goal, icon, secret })),
);

export const ACH_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

export type AchStats = Partial<Record<AchStat, number>>;

/** The ids earned by these stats (the `ach` count is applied in a second pass). */
export function earnedBy(stats: AchStats): string[] {
  const base = ACHIEVEMENTS.filter((a) => a.stat !== 'ach' && (stats[a.stat] ?? 0) >= a.goal).map((a) => a.id);
  return base;
}

export function achIcon(a: Pick<Achievement, 'icon'>) {
  return `/brainrots/${a.icon}.webp`;
}
