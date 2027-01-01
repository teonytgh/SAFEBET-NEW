import { useState } from 'react';
import { Logo } from './Logo';
import { Sheet } from './Sheet';
import { useHat } from './goo/hat';
import { Krash } from './goo/Krash';
import { errorMessage } from '../api/client';
import { act, setMe, useMe } from '../api/queries';
import { MIN_AGE, TERMS_VERSION } from '../../shared/legal';
import { cx } from '../lib/format';
import { PRIVACY, TERMS, type LegalDoc } from '../lib/legalDocs';
import { sfx } from '../lib/sound';
import { toast } from '../store/toast';
import '../styles/goo/gates.css';

/** One document: the title, the date, then the numbered sections. */
export function LegalText({ doc }: { doc: LegalDoc }) {
  return (
    <article className="legal">
      <p className="legal__updated">Редакция от {doc.updated}</p>
      <p className="legal__intro">{doc.intro}</p>
      {doc.sections.map((s) => (
        <section key={s.h} className="legal__section">
          <h2>{s.h}</h2>
          {s.p.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>
      ))}
    </article>
  );
}

/**
 * The first screen for a player who hasn't confirmed 18+ and accepted the documents (or whose accepted version is
 * old): two honest checkboxes, both documents one tap away, one button. The server refuses to play without it.
 */
export function ConsentScreen() {
  const [adult, setAdult] = useState(false);
  const [agree, setAgree] = useState(false);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const me = useMe();
  const hat = useHat();
  const ready = adult && agree;

  async function accept() {
    if (!ready || busy) return;
    setBusy(true);
    try {
      const r = await act<{ version: number }>('/api/legal/accept', { adult: true, version: TERMS_VERSION });
      sfx.coin();
      setMe(r.me);
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="lobby lobby--consent">
      <div className="lobby__logo">
        <Logo />
      </div>
      <div className="lobby__scene" aria-hidden="true">
        <span className="lobby__sign">{MIN_AGE}+</span>
        <Krash pose="stand" mood={ready ? 'win' : adult || agree ? 'wow' : 'idle'} hat={hat} />
      </div>
      <div className="lobby__board">
      <h1>Добро пожаловать в <span className="lobby__nw">Слайм-парк</span></h1>
      <p>
        Кейсы, апгрейды и игры на брейнротах — только для взрослых. Монеты и брейнроты здесь для развлечения, это не способ заработать.
      </p>
      {me.user.termsUpdated && (
        <p className="lobby__reason" role="status">
          Соглашение обновлено (п. 2): перед выводом пополнения и бонусы нужно отыграть — поставить их в играх. Сколько осталось, видно в окне вывода.
        </p>
      )}
      <div className="oath">
        <label className={cx('oath__row', adult && 'is-on')}>
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
          <span className="oath__box" aria-hidden="true" />
          <span>Мне исполнилось {MIN_AGE} лет</span>
        </label>
        <label className={cx('oath__row', agree && 'is-on')}>
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span className="oath__box" aria-hidden="true" />
          <span>
            Принимаю{' '}
            <button type="button" className="link-btn" onClick={() => setDoc(TERMS)}>
              Соглашение
            </button>{' '}
            и{' '}
            <button type="button" className="link-btn" onClick={() => setDoc(PRIVACY)}>
              Политику конфиденциальности
            </button>
          </span>
        </label>
      </div>
      </div>
      <div className="lobby__act">
        <button type="button" className="btn btn--primary btn--lg btn--block" disabled={!ready || busy} onClick={accept}>
          {busy ? 'Секунду…' : ready ? 'Войти в парк' : 'Отметь оба пункта'}
        </button>
        <p className="lobby__small">Играй ради удовольствия и только тем, что готов потерять.</p>
      </div>
      <Sheet open={!!doc} onClose={() => setDoc(null)} title={doc?.title ?? ''}>
        {doc && <LegalText doc={doc} />}
      </Sheet>
    </main>
  );
}
