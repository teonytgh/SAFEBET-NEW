import { useCatalog } from '../api/queries';
import { openLink } from '../lib/telegram';
import { CHANNEL_PLATFORM_NAME } from '../../shared/mediaChannels';
import { Glyph } from './Glyph';
import { Poster } from './goo/Poster';

/** «В эфире»: our media streaming right now (their linked YouTube/Twitch, checked by the server every few minutes). */
export function LiveMediaStrip() {
  const live = useCatalog().liveMedia ?? [];
  return (
    <>
      {live.map((m) => (
        <Poster
          key={m.url}
          kind="live"
          tone="red"
          kicker={`В эфире · ${CHANNEL_PLATFORM_NAME[m.platform]}`}
          title={m.channel}
          text={m.title || 'Стримит прямо сейчас — заходи'}
          go="Смотреть"
          onClick={() => openLink(m.url)}
          art={m.avatar ? <img className="poster__face" src={m.avatar} alt="" width={76} height={76} decoding="async" /> : <Glyph name="media" size={74} />}
        />
      ))}
    </>
  );
}
