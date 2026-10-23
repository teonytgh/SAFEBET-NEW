import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';
import { api, errorMessage } from '../api/client';
import { queryClient } from '../api/queries';
import { cx } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic, onAppReturn, openTelegramLink, share, shareMessage } from '../lib/telegram';
import { toast } from '../store/toast';

export interface FreeGateState {
  channel: { username: string; url: string; status: 'ok' | 'missing' | 'unverifiable' } | null;
  share: { done: boolean } | null;
  ready: boolean;
}

const VISITED_KEY = 'brainrotcrash:channelVisited';
const GATE_KEY = ['freeGate'] as const;

/** Remembered for this session too: some WebViews refuse localStorage, and the step must still count. */
const visitedNow = new Set<string>();

function visited(channel: string, mark = false): boolean {
  if (mark) visitedNow.add(channel);
  try {
    if (mark) localStorage.setItem(VISITED_KEY, channel);
    return localStorage.getItem(VISITED_KEY) === channel || visitedNow.has(channel);
  } catch {
    return visitedNow.has(channel);
  }
}

/** Server state of the free case conditions; re-checked whenever the player comes back to the app. */
export function useFreeGate(enabled: boolean) {
  const q = useQuery({ queryKey: GATE_KEY, queryFn: () => api<FreeGateState>('/api/free-case/gate'), enabled, staleTime: 0 });
  useEffect(() => (enabled ? onAppReturn(() => void q.refetch()) : undefined), [enabled, q.refetch]);
  return q;
}

export const refreshFreeGate = () => queryClient.invalidateQueries({ queryKey: GATE_KEY });

/** True when the player may press «Открыть бесплатно». */
export function freeGateReady(gate: FreeGateState | undefined): boolean {
  if (!gate) return false;
  // When the bot cannot see the channel members, the step counts once the player went to the channel.
  const channelDone = !gate.channel || gate.channel.status === 'ok' || (gate.channel.status === 'unverifiable' && visited(gate.channel.username));
  return gate.ready && channelDone;
}

/** «Условия бесплатного кейса»: subscribe to the channel (once, unless they leave) and share before every opening. */
export function FreeGate({ gate }: { gate: FreeGateState }) {
  const [checking, setChecking] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [, rerender] = useState(0);
  const ch = gate.channel;
  const channelDone = !ch || ch.status === 'ok' || (ch.status === 'unverifiable' && visited(ch.username));
  const wentToChannel = !!ch && visited(ch.username);
  const shareDone = !gate.share || gate.share.done;

  function subscribe() {
    if (!ch) return;
    visited(ch.username, true);
    rerender((n) => n + 1);
    haptic('tap');
    openTelegramLink(ch.url);
  }

  async function check() {
    setChecking(true);
    try {
      const r = await queryClient.fetchQuery({ queryKey: GATE_KEY, queryFn: () => api<FreeGateState>('/api/free-case/gate'), staleTime: 0 });
      if (r.channel?.status === 'missing') {
        sfx.error();
        toast('Пока не видим подписку — подпишись и нажми «Проверить» ещё раз');
      } else {
        sfx.coin();
        haptic('success');
      }
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setChecking(false);
    }
  }

  async function shareWithFriend() {
    setSharing(true);
    try {
      const prepared = await api<{ shareId: number; preparedId: string | null; text: string; url: string }>('/api/free-case/share', { body: {} });
      let sent = prepared.preparedId ? await shareMessage(prepared.preparedId) : null;
      if (sent === null) {
        // Older Telegram (or a browser): the classic share sheet; it cannot tell us whether a message went out.
        share(prepared.text, prepared.url);
        sent = true;
      }
      if (!sent) {
        toast('Отправь сообщение другу — без этого бесплатный кейс не откроется');
        return;
      }
      queryClient.setQueryData(GATE_KEY, await api<FreeGateState>('/api/free-case/share/confirm', { body: { shareId: prepared.shareId } }));
      sfx.coin();
      haptic('success');
      toast('Спасибо! Бесплатный кейс открыт для тебя', 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="free-gate" aria-label="Условия бесплатного кейса" data-tour="free-gate">
      <p className="free-gate__title">
        <Icon name="gift" size={18} /> Чтобы открыть бесплатно
      </p>
      <ol className="free-gate__steps">
        {ch && (
          <li className={cx('free-step', channelDone && 'is-done')}>
            <span className="free-step__n" aria-hidden="true">
              {channelDone ? <Icon name="check" size={16} /> : 1}
            </span>
            <span className="free-step__text">
              <b>Подпишись на {ch.username}</b>
              <small>{channelDone ? 'Подписка есть — спасибо!' : 'Новости, раздачи и промокоды — подписаться нужно один раз'}</small>
            </span>
            {!channelDone &&
              (wentToChannel && ch.status === 'missing' ? (
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => void check()} disabled={checking}>
                  {checking ? '…' : 'Проверить'}
                </button>
              ) : (
                <button type="button" className="btn btn--primary btn--sm" onClick={subscribe}>
                  Подписаться
                </button>
              ))}
          </li>
        )}
        {gate.share && (
          <li className={cx('free-step', shareDone && 'is-done')}>
            <span className="free-step__n" aria-hidden="true">
              {shareDone ? <Icon name="check" size={16} /> : ch ? 2 : 1}
            </span>
            <span className="free-step__text">
              <b>Поделись с другом</b>
              <small>{shareDone ? 'Готово — можно открывать' : 'Отправь BrainrotCrash в любой чат — перед каждым открытием'}</small>
            </span>
            {!shareDone && (
              <button type="button" className="btn btn--primary btn--sm" onClick={() => void shareWithFriend()} disabled={sharing || !channelDone}>
                {sharing ? '…' : 'Поделиться'}
              </button>
            )}
          </li>
        )}
      </ol>
    </div>
  );
}
