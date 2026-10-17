export type BrainrotStatus = 'active' | 'hidden' | 'disabled' | 'deleted';

export interface Brainrot {
  id: string;
  name: string;
  price: number;
  image: string;
  status: BrainrotStatus;
}

export interface CaseItem {
  brainrotId: string;
  weight: number;
}

export interface CaseDef {
  id: string;
  name: string;
  price: number;
  image: string;
  kind: 'paid' | 'free';
  status: 'active' | 'hidden';
  sort: number;
  /** Mystery cases hide the reel until the drop lands. */
  mystery: boolean;
  /** weight = drop probability, derived from current prices. */
  items: CaseItem[];
}

export type MediaPlatform = 'tiktok' | 'youtube' | 'twitch';

export const MEDIA_PLATFORMS: readonly MediaPlatform[] = ['tiktok', 'youtube', 'twitch'];

export const FREE_CASE_COOLDOWN_MS = 12 * 60 * 60 * 1000;
