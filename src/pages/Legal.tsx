import { Krash } from '../components/goo/Krash';
import { useHat } from '../components/goo/hat';
import { PRIVACY, RULES, TERMS } from '../lib/legalDocs';
import { routeHref } from '../lib/router';
import '../styles/goo/text.css';

const DOCS = [
  ['rules', 'Правила'],
  ['terms', 'Условия'],
  ['privacy', 'Конфиденциальность'],
] as const;

/**
 * #/rules, #/terms and #/privacy: the documents the player accepted, readable any time (and from the bot's /terms) — a scroll
 * of paper with its contents on top; the words come from lib/legalDocs.ts as they are.
 */
export function Legal({ which }: { which: 'terms' | 'rules' | 'privacy' }) {
  const hat = useHat();
  const doc = which === 'terms' ? TERMS : which === 'rules' ? RULES : PRIVACY;
  const jump = (i: number) => document.getElementById(`doc-${i}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  return (
    <section className="doc" aria-labelledby="legal-title">
      <nav className="doc__tabs" aria-label="Документы">
        {DOCS.map(([id, name]) => (
          <a key={id} href={routeHref(id)} aria-current={id === which ? 'page' : undefined}>
            {name}
          </a>
        ))}
      </nav>
      <div className="doc__roll">
        <span className="doc__krash" aria-hidden="true">
          <Krash pose="peek" mood="idle" hat={hat} />
        </span>
        <article className="doc__paper">
          <h1 id="legal-title">{doc.title}</h1>
          <small>Редакция от {doc.updated}</small>
          <p className="doc__intro">{doc.intro}</p>
          <ol className="doc__toc" aria-label="Содержание">
            {doc.sections.map((s, i) => (
              <li key={s.h}>
                <button type="button" onClick={() => jump(i)}>
                  {s.h}
                </button>
              </li>
            ))}
          </ol>
          {doc.sections.map((s, i) => (
            <section key={s.h} id={`doc-${i}`}>
              <h2>{s.h}</h2>
              {s.p.map((p, k) => (
                <p key={k}>{p}</p>
              ))}
            </section>
          ))}
        </article>
      </div>
    </section>
  );
}
