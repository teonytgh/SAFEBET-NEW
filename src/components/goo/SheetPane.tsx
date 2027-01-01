import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import '../../styles/goo/psheet.css';

/**
 * While a sheet with fields is open, the on-screen keyboard's height goes to `--kb` on <html> (iOS keeps the page's own
 * height and only the visual viewport shrinks; Android resizes the page, then it is 0), and the focused field moves into
 * the free part of the sheet. So the sheet's foot with the main button always stands right above the keyboard.
 */
export function useKeyboardRoom(on = true) {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!on || !vv) return;
    const root = document.documentElement;
    const sync = () => {
      const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      root.style.setProperty('--kb', `${kb > 90 ? kb : 0}px`);
      if (kb > 90) root.dataset.kb = '';
      else delete root.dataset.kb;
    };
    const into = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!/^(INPUT|TEXTAREA)$/.test(el.tagName) || !el.closest('.pane__scroll')) return;
      setTimeout(() => document.activeElement === el && el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320);
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    document.addEventListener('focusin', into);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
      document.removeEventListener('focusin', into);
      root.style.removeProperty('--kb');
      delete root.dataset.kb;
    };
  }, [on]);
}

/** A sheet's content in two parts: what scrolls and the foot with the main action, which never leaves the screen. */
export function SheetPane({ children, foot, onSubmit, className = '' }: { children: ReactNode; foot?: ReactNode; onSubmit?: (e: FormEvent) => void; className?: string }) {
  useKeyboardRoom();
  const body = (
    <>
      <div className="pane__scroll">{children}</div>
      {foot && <div className="pane__foot">{foot}</div>}
    </>
  );
  return onSubmit ? (
    <form className={`pane ${className}`} onSubmit={onSubmit} noValidate>
      {body}
    </form>
  ) : (
    <div className={`pane ${className}`}>{body}</div>
  );
}

/** A short line with «?»: the long explanation opens under it only when it is asked for. */
export function HelpLine({ children, more, className = '' }: { children: ReactNode; more: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`helpl ${className}`}>
      <button type="button" className="helpl__q" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className="helpl__text">{children}</span>
        <i aria-hidden="true">{open ? '×' : '?'}</i>
        <span className="visually-hidden">Подробнее</span>
      </button>
      {open && (
        <div id={id} className="helpl__more">
          {more}
        </div>
      )}
    </div>
  );
}

/** «1 Выбери → 2 Проверь → 3 Отдай»: where the player is in a flow. */
export function FlowSteps({ steps, at }: { steps: string[]; at: number }) {
  return (
    <ol className="flow" aria-label="Шаги">
      {steps.map((s, i) => (
        <li key={s} className={i < at ? 'is-done' : i === at ? 'is-now' : ''} aria-current={i === at ? 'step' : undefined}>
          <b>{i < at ? '✓' : i + 1}</b>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  );
}
