import { NEWS_URL, SUPPORT_URL } from '../../../shared/links';
import { routeHref } from '../../lib/router';
import { openTelegramLink } from '../../lib/telegram';
import { openSheet } from '../../store/ui';
import { Krash } from './Krash';

/** The park's closing fence: rules and help in one place, 18+ and whose icons these are. */
export function Footer() {
  return (
    <footer className="foot">
      <span className="foot__krash" aria-hidden="true">
        <Krash pose="peek" mood="sly" />
      </span>
      <div className="foot__board">
        <nav className="foot__links" aria-label="Документы и помощь">
          <a href={routeHref('rules')}>Правила</a>
          <a href={routeHref('terms')}>Условия</a>
          <a href={routeHref('privacy')}>Конфиденциальность</a>
          <button type="button" onClick={() => openSheet('fair')}>Честная игра</button>
          {SUPPORT_URL && <button type="button" onClick={() => openTelegramLink(SUPPORT_URL)}>Поддержка</button>}
          {NEWS_URL && <button type="button" onClick={() => openTelegramLink(NEWS_URL)}>Наш канал</button>}
        </nav>
        <p className="foot__note">
          <b>18+</b>
          <span>Играй в своё удовольствие и только на то, что не жалко проиграть.</span>
        </p>
        <small className="foot__credit">Иконки: Streamline Plump, CC BY 4.0</small>
      </div>
    </footer>
  );
}
