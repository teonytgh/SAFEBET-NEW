import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { FRAMES } from '../../../shared/frames';
import { errorMessage } from '../../api/client';
import { act, setMe, useMe } from '../../api/queries';
import { cx, plural } from '../../lib/format';
import { sfx } from '../../lib/sound';
import { toast } from '../../store/toast';
import { Avatar } from '../Avatar';
import { Sheet } from '../Sheet';
import '../../styles/goo/streak.css';

export { AvatarFrame, frameName } from './AvatarFrame';

/** The avatar frames' picker: try any on, wear the ones the day streak has opened. Cosmetic only. */
export function FrameSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Рамки аватара" className="frames-sheet">
      <Picker onClose={onClose} />
    </Sheet>
  );
}

function Picker({ onClose }: { onClose: () => void }) {
  const me = useMe();
  const best = me.streak.best;
  const [pick, setPick] = useState<string | null>(me.frame);
  const chosen = FRAMES.find((f) => f.id === pick) ?? null;
  const locked = !!chosen && chosen.days > best;
  const worn = pick === me.frame;
  const wear = useMutation({
    mutationFn: (id: string | null) => act<{ frame: string | null }>('/api/frame', { id }),
    onSuccess: (r) => {
      setMe(r.me);
      sfx.cashout();
      toast(r.result.frame ? 'Рамка надета' : 'Рамка снята', 'success');
      onClose();
    },
    onError: (e) => toast(errorMessage(e), 'error'),
  });
  const days = (n: number) => `${n}${' '}${plural(n, 'день', 'дня', 'дней')}`;
  return (
    <div className="frames">
      <div className="frames__stage" aria-live="polite">
        <span key={pick ?? 'none'} className="frames__me g-pop">
          <Avatar user={me.user} size={88} frame={pick} />
        </span>
        <p className="frames__name">{chosen ? chosen.name : 'Без рамки'}</p>
        <p className="frames__state">
          {!chosen ? 'Просто ты' : locked ? <>Откроется за {days(chosen.days)} подряд</> : worn ? 'Сейчас на тебе' : 'Открыта навсегда'}
        </p>
      </div>
      <ul className="frames__grid" aria-label="Все рамки">
        {FRAMES.map((f) => {
          const shut = f.days > best;
          return (
            <li key={f.id}>
              <button type="button" className={cx('frames__cell', shut && 'is-shut')} aria-pressed={pick === f.id} aria-label={`${f.name}. ${shut ? `Откроется за ${days(f.days)} подряд` : 'Открыта'}`} onClick={() => setPick(pick === f.id ? null : f.id)}>
                <Avatar user={me.user} size={42} frame={f.id} />
                <span className="frames__label">{f.name}</span>
                <span className="g-tag frames__tag" data-tone={me.frame === f.id ? 'lime' : shut ? undefined : 'sun'}>
                  {shut && <img src="/goo/i/lock.svg" alt="" width={14} height={14} />}
                  {me.frame === f.id ? 'Надета' : shut ? days(f.days) : 'Открыта'}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="frames__foot">
        {locked ? (
          <p className="frames__note">Ещё {days(Math.max(1, chosen.days - me.streak.days))} подряд — и она твоя.</p>
        ) : worn && !pick ? (
          <p className="frames__note">Нажми на рамку, чтобы примерить.</p>
        ) : (
          <button type="button" className={cx('btn btn--block btn--lg', worn ? 'btn--ghost' : 'btn--primary')} disabled={wear.isPending} onClick={() => wear.mutate(worn ? null : pick)}>
            {worn || !pick ? 'Снять рамку' : 'Надеть'}
          </button>
        )}
      </div>
    </div>
  );
}
