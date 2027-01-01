import { useState } from 'react';
import { api, errorMessage } from '../api/client';
import { cx } from '../lib/format';
import { sfx } from '../lib/sound';
import { canShareStory, haptic, share, shareMessage, shareStory } from '../lib/telegram';
import { toast } from '../store/toast';

/**
 * «Поделиться» after a win: the server prepares a message with the brainrot's card and a «Играть» button on the
 * player's referral link (POST /api/share/win: the latest win of the last 15 minutes), Telegram's chat picker sends it.
 * `round` = two picture buttons (the case machine's window), else buttons with words.
 */
export function ShareWinButton({ className, round }: { className?: string; round?: boolean }) {
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    try {
      const prepared = await api<{ preparedId: string | null; text: string; url: string }>('/api/share/win', { body: {} });
      let sent = prepared.preparedId ? await shareMessage(prepared.preparedId) : null;
      if (sent === null) {
        // Older Telegram (or a browser): the classic share sheet with the text and the link.
        share(prepared.text, prepared.url);
        sent = true;
      }
      if (sent) {
        haptic('success');
        toast('Отправлено! Друг по твоей ссылке получит бесплатный кейс', 'success');
      }
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  /** The same card as a Telegram story with the player's link (2026-11-12): friends see the win without being sent it. */
  async function story() {
    setBusy(true);
    try {
      const prepared = await api<{ text: string; url: string; photo: string }>('/api/share/win', { body: {} });
      if (shareStory(prepared.photo, prepared.text, prepared.url)) haptic('success');
      else share(prepared.text, prepared.url);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const icon = (name: string, size: number) => <img src={`/goo/i/${name}.svg`} width={size} height={size} alt="" aria-hidden="true" draggable={false} />;

  if (round) {
    return (
      <span className={cx('gshare', className)}>
        <button type="button" className="gshare__btn" onClick={() => void go()} disabled={busy} aria-busy={busy} aria-label="Поделиться" title="Поделиться">
          {icon('share', 27)}
        </button>
        {canShareStory() && (
          <button type="button" className="gshare__btn" onClick={() => void story()} disabled={busy} aria-label="В историю" title="В историю">
            {icon('story', 27)}
          </button>
        )}
      </span>
    );
  }

  return (
    <span className={cx('share-win-row', className)}>
      <button type="button" className="btn btn--ghost share-win" onClick={() => void go()} disabled={busy} aria-busy={busy}>
        {icon('share', 22)} {busy ? 'Готовим…' : 'Поделиться'}
      </button>
      {canShareStory() && (
        <button type="button" className="btn btn--ghost share-win share-win--story" onClick={() => void story()} disabled={busy}>
          {icon('story', 22)} В историю
        </button>
      )}
    </span>
  );
}
