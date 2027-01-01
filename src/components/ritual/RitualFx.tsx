/**
 * Everybody's moments (2026-11-09): the ritual (runes spin up, the three brainrots fly into the circle, a flash, «БАМ!»,
 * x2 luck). It plays once per device, only while fresh; a tap closes it. The result is already decided — the animation only shows it.
 */
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogQuery, serverOffset } from '../../api/queries';
import { RITUAL_FRESH_MS, type RitualView } from '../../../shared/ritual';
import { api } from '../../api/client';
import { navigate } from '../../lib/router';
import { cx } from '../../lib/format';
import { sfx } from '../../lib/sound';
import { haptic } from '../../lib/telegram';
import '../../styles/ritual.css';
import '../../styles/goo/ritual.css';

function seen(key: string): number {
  try {
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}
function markSeen(key: string, at: number) {
  try {
    localStorage.setItem(key, String(at));
  } catch {
    /* private mode: at worst it plays once more */
  }
}

/** Shows `at` once per device while it is fresh; closes by itself after `ms`. */
function useMoment(at: number | undefined, key: string, ms: number, onShow: () => void) {
  const [shown, setShown] = useState<number | null>(null);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!at || at <= seen(key)) return;
    if (Date.now() + serverOffset() - at > RITUAL_FRESH_MS) return;
    markSeen(key, at);
    setLeaving(false);
    setShown(at);
    onShow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at, key]);
  useEffect(() => {
    if (!shown) return;
    const t = setTimeout(() => setLeaving(true), ms);
    return () => clearTimeout(t);
  }, [shown, ms]);
  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setShown(null), 360);
    return () => clearTimeout(t);
  }, [leaving]);
  return { shown, leaving, close: () => setLeaving(true) };
}

export function RitualFx() {
  const { data } = useQuery(catalogQuery);
  // The ritual page polls the circle on its own (['ritual']): whichever saw the ritual first starts the show.
  const { data: polled } = useQuery<RitualView>({ queryKey: ['ritual'], queryFn: () => api<RitualView>('/api/ritual'), enabled: false });
  const a = data?.ritual?.last ?? null;
  const b = polled?.last ?? null;
  const last = !a ? b : !b ? a : a.at >= b.at ? a : b;
  const image = useMemo(() => data?.brainrots.find((b) => b.id === last?.brainrotId)?.image ?? null, [data, last]);
  const m = useMoment(last?.at, 'brainrotcrash:ritual-seen', 6200, () => {
    // A participant (wherever they are in the app) goes to their trial when the animation ends.
    void api<RitualView>('/api/ritual')
      .then((v) => {
        if (v.myTrial) setTimeout(() => navigate('trial', String(v.myTrial)), 5400);
      })
      .catch(() => null);
    sfx.charge(2.1);
    setTimeout(() => {
      sfx.boom();
      sfx.bigWin();
      haptic('success');
    }, 2100);
  });
  if (!m.shown || !last) return null;
  const minutes = last.luckUntil ? Math.max(1, Math.round((last.luckUntil - last.at) / 60_000)) : 0;
  return (
    <div className={cx('rfx', m.leaving && 'is-leaving')} role="alert" onClick={m.close}>
      <div className="rfx__stage">
        <svg className="rfx__runes" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="92" />
          <circle cx="100" cy="100" r="78" />
          <polygon points="100,22 167.5,139 32.5,139" />
          <polygon points="100,178 32.5,61 167.5,61" />
        </svg>
        {image && [0, 1, 2].map((i) => <img key={i} className={`rfx__item rfx__item--${i}`} src={image} alt="" />)}
        <span className="rfx__flash" />
        <div className="rfx__text">
          <b>БАМ!</b>
          <strong>{minutes ? `Испытание открыто · x2 удача ${minutes} мин` : 'Испытание открыто'}</strong>
          <small>Ритуал провели: {last.names.join(', ')}</small>
        </div>
      </div>
    </div>
  );
}

