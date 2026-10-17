export interface Brainrot {
  id: string;
  name: string;
  price: number;
}

export type Tier = 'common' | 'rare' | 'epic' | 'legendary' | 'secret';

// Prices are draft values; Garama and Madundung = 50 and Capitano Moby = 100 come from the product brief.
const LIST: Brainrot[] = [
  { id: 'love-love-bear', name: 'Love Love Bear', price: 12 },
  { id: 'spooky-and-pumpky', name: 'Spooky and Pumpky', price: 15 },
  { id: 'los-sekolahs', name: 'Los Sekolahs', price: 18 },
  { id: 'burguro-and-fryuro', name: 'Burguro and Fryuro', price: 22 },
  { id: 'fishino-clownino', name: 'Fishino Clownino', price: 26 },
  { id: 'dug-dug-dug', name: 'Dug Dug Dug', price: 30 },
  { id: 'john-pork', name: 'John Pork', price: 35 },
  { id: 'jelly-moby', name: 'Jelly Moby', price: 40 },
  { id: 'pizza-and-ranch', name: 'Pizza and Ranch', price: 45 },
  { id: 'garama-and-madundung', name: 'Garama and Madundung', price: 50 },
  { id: 'la-casa-boo', name: 'La Casa Boo', price: 60 },
  { id: 'cooki-and-milki', name: 'Cooki and Milki', price: 70 },
  { id: 'fragrama', name: 'Fragrama', price: 85 },
  { id: 'capitano-moby', name: 'Capitano Moby', price: 100 },
  { id: 'bunny-and-eggy', name: 'Bunny and Eggy', price: 120 },
  { id: 'foxini-lanternini', name: 'Foxini Lanternini', price: 140 },
  { id: 'popuru-and-fizzuru', name: 'Popuru and Fizzuru', price: 165 },
  { id: 'cash-or-card', name: 'Cash or Card', price: 190 },
  { id: 'rubiko-and-kubiko', name: 'Rubiko and Kubiko', price: 220 },
  { id: 'reinito-sleighito', name: 'Reinito Sleighito', price: 260 },
  { id: 'fortunu-and-cashuru', name: 'Fortunu and Cashuru', price: 300 },
  { id: 'moby-bros', name: 'Moby Bros', price: 350 },
  { id: 'antonio', name: 'Antonio', price: 420 },
  { id: 'los-dragons', name: 'Los Dragons', price: 500 },
  { id: 'venuspino', name: 'Venuspino', price: 600 },
  { id: 'orchidox', name: 'Orchidox', price: 720 },
  { id: 'fragola-la-la-la', name: 'Fragola La La La', price: 850 },
  { id: 'digi-narwhal', name: 'Digi Narwhal', price: 1000 },
  { id: 'kalika-bros', name: 'Kalika Bros', price: 1200 },
  { id: 'los-hackers', name: 'Los Hackers', price: 1450 },
  { id: 'hydra-bunny', name: 'Hydra Bunny', price: 1750 },
  { id: 'kraken', name: 'Kraken', price: 2100 },
  { id: 'grabatron', name: 'Grabatron', price: 2500 },
  { id: 'celestial-pegasus', name: 'Celestial Pegasus', price: 3000 },
  { id: 'cerberus', name: 'Cerberus', price: 3600 },
  { id: 'dragon-aquanini', name: 'Dragon Aquanini', price: 4300 },
  { id: 'dragon-gingerini', name: 'Dragon Gingerini', price: 5200 },
  { id: 'los-admins', name: 'Los Admins', price: 6200 },
  { id: 'la-secret-combinasion', name: 'La Secret Combinasion', price: 7500 },
  { id: 'los-secret-combinasionas', name: 'Los Secret Combinasionas', price: 9000 },
  { id: 'la-supreme-combinasion', name: 'La Supreme Combinasion', price: 11000 },
  { id: 'skibidi-toilet', name: 'Skibidi Toilet', price: 14000 },
  { id: 'hydra-dragon-cannelloni', name: 'Hydra Dragon Cannelloni', price: 18000 },
  { id: 'dragon-cannelloni', name: 'Dragon Cannelloni', price: 24000 },
  { id: 'meowl', name: 'Meowl', price: 35000 },
  { id: 'strawberry-elephant', name: 'Strawberry Elephant', price: 50000 },
];

export const BRAINROTS: readonly Brainrot[] = [...LIST].sort((a, b) => a.price - b.price);

const BY_ID = new Map(BRAINROTS.map((b) => [b.id, b]));

export function findBrainrot(id: string): Brainrot | undefined {
  return BY_ID.get(id);
}

export function getBrainrot(id: string): Brainrot {
  const brainrot = BY_ID.get(id);
  if (!brainrot) throw new Error(`Unknown brainrot: ${id}`);
  return brainrot;
}

export function brainrotImage(id: string): string {
  return `${import.meta.env.BASE_URL}brainrots/${id}.webp`;
}

export function tierOf(price: number): Tier {
  if (price < 50) return 'common';
  if (price < 300) return 'rare';
  if (price < 2000) return 'epic';
  if (price < 10000) return 'legendary';
  return 'secret';
}

export const TIER_LABEL: Record<Tier, string> = {
  common: 'Обычный',
  rare: 'Редкий',
  epic: 'Эпический',
  legendary: 'Легендарный',
  secret: 'Секретный',
};
