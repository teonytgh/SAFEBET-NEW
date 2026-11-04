import { useCatalog } from '../api/queries';
import { openLink } from '../lib/telegram';
import { CHANNEL_PLATFORM_NAME } from '../../shared/mediaChannels';

/** «🔴 В эфире»: our media streaming right now (their linked YouTube/Twitch, checked by the server every few minutes). */
export function LiveMediaStrip() {
  const live = useCatalog().liveMedia ?? [];
  if (!live.length) return null;
  return (
    <section className="live-media" aria-label="Сейчас стримят">
      {live.map((m) => (
        <button key={m.url} type="button" className="live-media__item" onClick={() => openLink(m.url)}>
          <span className="live-media__dot" aria-hidden="true" />
          {m.avatar ? <img src={m.avatar} alt="" /> : null}
          <span className="live-media__text">
            <b>{m.channel} в эфире</b>
            <small>
              {CHANNEL_PLATFORM_NAME[m.platform]}
              {m.title ? ` · ${m.title}` : ''}
            </small>
          </span>
          <span className="live-media__go">Смотреть</span>
        </button>
      ))}
    </section>
  );
}
