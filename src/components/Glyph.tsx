import type { ComponentType } from 'react';
import {
  Envelope, Lightning, Vault, Martini, House, Package, Gauge, RocketLaunch, Bomb, DiceFive, Atom, Sword, Gift,
  ListChecks, Medal, Ticket, Trophy, Question, UsersThree, User, SquaresFour, SlidersHorizontal, ChatCircleDots,
  Fire, Broadcast, ShieldCheck, VideoCamera, Wallet, CaretRight, HandTap, Tag, Star, Sparkle, PaperPlaneTilt, Crown, Robot, type IconProps,
} from '@phosphor-icons/react';

/**
 * Icons (2026-11-17, the owner: «стандартные иконки поменяй на более норм… в стиле голубого»): Phosphor Duotone
 * (MIT, phosphoricons.com) — a soft filled layer under crisp strokes, coloured by currentColor. Same names as the old
 * hand-drawn set, so every caller stays as it was.
 */
const ICONS = {
  mail: Envelope,
  button: HandTap,
  chest: Vault,
  bottle: Martini,
  home: House,
  cases: Package,
  upgrade: Gauge,
  crash: RocketLaunch,
  mines: Bomb,
  dice: DiceFive,
  fuse: Atom,
  battle: Sword,
  bonus: Gift,
  quests: ListChecks,
  medal: Medal,
  pass: Ticket,
  trophy: Trophy,
  faq: Question,
  friends: UsersThree,
  profile: User,
  more: SquaresFour,
  sliders: SlidersHorizontal,
  support: ChatCircleDots,
  bolt: Lightning,
  flame: Fire,
  live: Broadcast,
  ticket: Ticket,
  shield: ShieldCheck,
  media: VideoCamera,
  wallet: Wallet,
  chevron: CaretRight,
  tag: Tag,
  star: Star,
  sparkle: Sparkle,
  send: PaperPlaneTilt,
  crown: Crown,
  robot: Robot,
} satisfies Record<string, ComponentType<IconProps>>;

export type GlyphName = keyof typeof ICONS;

/**
 * 3D icons (2026-11-17, the owner: «цветные реальные 3D иконки как у них, везде»): Microsoft Fluent Emoji 3D (MIT,
 * github.com/microsoft/fluentui-emoji), recoloured to our sky-blue ramp (luminance → navy…sky…white) and saved as
 * 128 px WebP in public/icons3d. `flat` keeps the Phosphor line icon (small controls, chevrons).
 */
const HAS_3D = new Set<GlyphName>(Object.keys(ICONS).filter((k) => k !== 'chevron') as GlyphName[]);

export function Glyph({ name, size = 24, className, flat }: { name: GlyphName; size?: number; className?: string; flat?: boolean }) {
  if (!flat && HAS_3D.has(name))
    return <img className={className ? `glyph glyph--3d ${className}` : 'glyph glyph--3d'} src={`/icons3d/${name}.webp`} width={size} height={size} alt="" aria-hidden="true" decoding="async" draggable={false} />;
  const I = ICONS[name];
  return <I className={className ? `glyph ${className}` : 'glyph'} size={size} weight={name === 'chevron' ? 'bold' : 'duotone'} aria-hidden="true" focusable="false" />;
}
