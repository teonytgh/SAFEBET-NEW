import { cx } from '../lib/format';
import { AvatarFrame } from './goo/AvatarFrame';

interface AvatarUser {
  photoUrl: string | null;
  name: string;
  username?: string | null;
  /** The worn frame (shared/frames.ts): `me.user` and public profiles carry it, so it shows wherever they are drawn. */
  frame?: string | null;
}

/** A round photo or initial. `frame` overrides the user's own one (null = draw without it). */
export function Avatar({ user, size = 48, className, frame = user.frame }: { user: AvatarUser; size?: number; className?: string; frame?: string | null }) {
  const letter = (user.username ?? user.name ?? '?').slice(0, 1).toUpperCase() || '?';
  const face = user.photoUrl ? (
    <img className={cx('avatar', className)} src={user.photoUrl} alt="" width={size} height={size} style={{ width: size, height: size }} />
  ) : (
    <span className={cx('avatar avatar--initial', className)} aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {letter}
    </span>
  );
  if (!frame) return face;
  return (
    <span style={{ position: 'relative', display: 'inline-grid', flex: 'none', width: size, height: size }}>
      {face}
      <AvatarFrame id={frame} size={size} />
    </span>
  );
}
