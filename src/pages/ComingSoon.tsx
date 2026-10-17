import { Icon, type IconName } from '../components/Icon';

export function ComingSoon({ title, icon, text }: { title: string; icon: IconName; text: string }) {
  return (
    <section className="soon" aria-labelledby="soon-title">
      <span className="soon__icon">
        <Icon name={icon} size={36} />
      </span>
      <span className="badge">Скоро</span>
      <h1 id="soon-title" className="page-title page-title--center">
        {title}
      </h1>
      <p className="soon__text">{text}</p>
      <a className="btn btn--ghost" href="#/">
        На главную
      </a>
    </section>
  );
}
