import { Icon } from './Icon';
import { SUPPORT_URL } from '../../shared/links';
import { openTelegramLink } from '../lib/telegram';
import { useRoute, type RouteName } from '../lib/router';

/** Pages without a sticky action bar at the bottom: the chat button never covers a game's main button there. */
const SHOWN_ON: readonly RouteName[] = ['home', 'profile', 'quests', 'bonuses', 'referrals', 'faq', 'ranks', 'giveaways', 'pass'];

/**
 * Tech support: a slim tab docked on the right edge, half-way up (2026-11-09, the owner: «поменяй место и стиль» — the
 * round corner button sat on top of the home page's blocks).
 */
export function SupportButton() {
  const route = useRoute();
  if (!SHOWN_ON.includes(route.name)) return null;
  return (
    <button type="button" className="support-tab" aria-label="Техподдержка" title="Техподдержка" onClick={() => openTelegramLink(SUPPORT_URL)}>
      <Icon name="chat" size={18} />
      <span className="support-tab__txt">Помощь</span>
    </button>
  );
}
