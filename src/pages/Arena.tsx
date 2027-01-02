import { Krash } from '../components/goo/Krash';
import { Glyph } from '../components/Glyph';
import { useCatalog, useMe } from '../api/queries';
import { enterIsland } from '../store/island';
import '../styles/goo/island.css';

/** The ferry to the island: one tap — and that tap is the gesture the phone wants before it lets sound play. */
export function Arena() {
  const open = useCatalog().arena?.open === true;
  const { user } = useMe();
  const allowed = open || user.isAdmin;
  return (
    <section className="ferry" aria-labelledby="ferry-title">
      <div className="ferry__shot">
        <img src="/arena/cover.webp" alt="Остров Admin Abuse: сцена, автоматы и игроки" width={1280} height={640} />
        <Krash pose="peek" mood="idle" className="ferry__krash" />
      </div>
      <h1 id="ferry-title" className="page-title">Остров Admin Abuse</h1>
      <p className="ferry__text">Живое шоу с ведущими GLITCH и ТЕОНИТ: бегай по острову, проходи испытания, голосуй и болтай в чате. Автоматы на острове открывают твои обычные игры.</p>
      <ul className="ferry__list">
        <li><Glyph name="phone" size={34} /> Телефон держи боком</li>
        <li><Glyph name="sound" size={34} /> Лучше со звуком</li>
        <li><Glyph name="wallet" size={34} /> Вход бесплатный, баланс общий с сайтом</li>
      </ul>
      {allowed ? (
        <button type="button" className="btn btn--primary ferry__go" onClick={enterIsland}>Войти на остров</button>
      ) : (
        <p className="ferry__closed" role="status"><Glyph name="lock" size={34} /> Сейчас остров закрыт. Откроется к началу шоу.</p>
      )}
      {!open && user.isAdmin && <p className="hint">Игроки пока не видят вход — его открывает админка, раздел «Ивенты».</p>}
      <p className="hint ferry__credit">Модель персонажа: Roblox-Bacon-Hair, Roblox (Sketchfab), CC BY 4.0 · <a href="/arena/LICENSES.txt" target="_blank" rel="noreferrer">лицензии</a></p>
    </section>
  );
}
