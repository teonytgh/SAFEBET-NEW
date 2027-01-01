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

/** «Goo Park» names without a Phosphor twin (always drawn). */
export type GooIcon = GlyphName | 'claw' | 'limit' | 'snow' | 'plus' | 'sell' | 'mask' | 'world' | 'gear' | 'key' | 'lock' | 'search' | 'hourglass' | 'clock' | 'stopwatch'
  | 'calendar' | 'gem' | 'target' | 'megaphone' | 'music' | 'sound' | 'info' | 'palette' | 'bag' | 'store' | 'skull' | 'bell' | 'pig' | 'coinpay' | 'eye' | 'leaf' | 'log' | 'swap' | 'cash' | 'phone' | 'recycle' | 'wine';

/**
 * Icons (2027-01, the owner: «выбери мультяшный 5»): the cartoon outlined set in public/goo/i/<name>.svg — Streamline «Plump»
 * (CC BY 4.0) recoloured plus our own drawings, scripts/goo/icons.mjs. Only the thin chevron stays a line icon.
 */
export function Glyph({ name, size = 24, className }: { name: GooIcon; size?: number; className?: string; flat?: boolean }) {
  if (name === 'chevron') {
    const I = ICONS.chevron;
    return <I className={className ? `glyph ${className}` : 'glyph'} size={size} weight="bold" aria-hidden="true" focusable="false" />;
  }
  return <img className={className ? `glyph glyph--goo ${className}` : 'glyph glyph--goo'} src={`/goo/i/${name}.svg`} width={size} height={size} style={{ width: size, height: size, flex: 'none' }} alt="" aria-hidden="true" decoding="async" draggable={false} />;
}
