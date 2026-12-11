import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { getInitData } from '../../lib/telegram';
import { pinStore } from '../../api/client';
import { useCatalog } from '../../api/queries';
import { cx } from '../../lib/format';
import { sfx } from '../../lib/sound';
import { toast } from '../../store/toast';
import { Card, adminApi, useAdminAction, useAdminQuery } from './ui';

interface Track {
  id: string;
  name: string;
  url: string;
}
interface Library {
  tracks: Track[];
  active: string | null;
  off?: boolean;
}

const BUILTIN = { id: null, name: 'Встроенная: The Arplands + Champloo Loop (по умолчанию)', url: '/music/arplands.mp3' };

/**
 * Admin «Музыка и снег» (2026-12-11, from BrainrotStorm): upload tracks (MP3/M4A/OGG/WAV up to 15 MB), listen, pick the one every app plays — it switches in
 * open apps at once (it rides with the catalog). Only music you have the rights to: the app is commercial.
 */
export function Music() {
  const lib = useAdminQuery<Library>(['music'], '/music');
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const preview = useRef<HTMLAudioElement | null>(null);

  const select = useAdminAction((id: string | null) => adminApi<Library>('/music/select', 'POST', { id }), { success: 'Музыка сменилась у всех', catalog: true });
  const setOff = useAdminAction((off: boolean) => adminApi<Library>('/music/off', 'POST', { off }), {
    success: (r) => (r.off ? 'Музыка выключена у всех' : 'Музыка снова играет'),
    catalog: true,
  });
  const snowOn = useCatalog().snow !== false;
  const setSnow = useAdminAction((on: boolean) => adminApi<{ on: boolean }>('/snow', 'POST', { on }), {
    success: (r) => (r.on ? 'Снег включён у всех' : 'Снег выключен у всех'),
    catalog: true,
  });
  const remove = useAdminAction((id: string) => adminApi<Library>('/music/delete', 'POST', { id }), { success: 'Трек удалён', catalog: true });

  function listen(url: string) {
    preview.current?.pause();
    if (playing === url) {
      setPlaying(null);
      return;
    }
    const a = new Audio(url);
    a.volume = 0.6;
    a.onended = () => setPlaying(null);
    void a.play().catch(() => toast('Не удалось включить — нажми ещё раз'));
    preview.current = a;
    setPlaying(url);
  }

  async function upload(f: File) {
    if (f.size > 15_000_000) {
      toast('Файл больше 15 МБ', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/music/upload?name=${encodeURIComponent(f.name)}`, {
        method: 'POST',
        headers: { authorization: `tma ${getInitData()}`, 'content-type': f.type || 'application/octet-stream', ...(pinStore.get().token ? { 'x-pin': pinStore.get().token! } : {}) },
        body: f,
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; track?: Track };
      if (!res.ok || !data.track) throw new Error(data.message || 'Не удалось загрузить');
      sfx.coin();
      toast(`Загружено: ${data.track.name}`, 'success');
      await qc.invalidateQueries({ queryKey: ['admin', 'music'] });
    } catch (e) {
      sfx.error();
      toast(e instanceof Error ? e.message : 'Не удалось загрузить', 'error');
    } finally {
      setBusy(false);
      if (file.current) file.current.value = '';
    }
  }

  const tracks = lib.data?.tracks ?? [];
  const active = lib.data?.active ?? null;
  const rows: { id: string | null; name: string; url: string }[] = [BUILTIN, ...tracks];

  return (
    <>
      <Card title="Музыка у всех">
        <p className="acard__text">
          {lib.data?.off
            ? 'Сейчас фоновая музыка выключена у всех игроков. Звуки кнопок и игр остаются.'
            : 'Фоновая музыка играет у всех, у кого она включена в настройках.'}
        </p>
        <button
          type="button"
          className={lib.data?.off ? 'btn btn--primary btn--block' : 'btn btn--danger btn--block'}
          disabled={setOff.isPending || !lib.data}
          onClick={() => setOff.mutate(!lib.data?.off)}
        >
          <Icon name={lib.data?.off ? 'volume' : 'volumeOff'} size={18} /> {lib.data?.off ? 'Включить музыку у всех' : 'Выключить музыку у всех'}
        </button>
      </Card>
      <Card title="Падение снега">
        <p className="acard__text">
          {snowOn ? 'Снег падает у всех игроков (каждый может выключить у себя в Настройках).' : 'Снег выключен у всех игроков.'}
        </p>
        <button type="button" className={snowOn ? 'btn btn--danger btn--block' : 'btn btn--primary btn--block'} disabled={setSnow.isPending} onClick={() => setSnow.mutate(!snowOn)}>
          {snowOn ? 'Выключить снег у всех' : 'Включить снег у всех'}
        </button>
      </Card>
      <Card title="Фоновая музыка">
        <p className="acard__text">
          Выбери трек — он сразу заиграет у всех игроков (у кого включена «Фоновая музыка»). Загружай только музыку, на которую у тебя есть
          права: приложение коммерческое, за чужие песни могут пожаловаться правообладатели.
        </p>
        <ul className="amusic">
          {rows.map((t) => {
            const on = active === t.id;
            return (
              <li key={t.id ?? 'builtin'} className={cx('amusic__row', on && 'is-on')}>
                <button type="button" className="icon-btn" aria-label={playing === t.url ? 'Стоп' : 'Послушать'} onClick={() => listen(t.url)}>
                  <Icon name={playing === t.url ? 'close' : 'play'} size={18} />
                </button>
                <span className="amusic__name">
                  {t.name}
                  {on && <span className="pill pill--green">Играет у всех</span>}
                </span>
                {!on && (
                  <button type="button" className="btn btn--primary btn--sm" disabled={select.isPending} onClick={() => select.mutate(t.id)}>
                    Включить
                  </button>
                )}
                {t.id && (
                  <button type="button" className="icon-btn" aria-label="Удалить" disabled={remove.isPending} onClick={() => remove.mutate(t.id!)}>
                    <Icon name="trash" size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
      <Card title="Загрузить свой трек">
        <p className="acard__text">MP3, M4A, OGG или WAV, до 15 МБ. После загрузки нажми «Включить».</p>
        <input
          ref={file}
          type="file"
          accept="audio/*,.mp3,.m4a,.ogg,.wav"
          className="visually-hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
          }}
        />
        <button type="button" className="btn btn--primary btn--block" disabled={busy} onClick={() => file.current?.click()}>
          <Icon name="plus" size={18} /> {busy ? 'Загружаем…' : 'Выбрать файл'}
        </button>
      </Card>
    </>
  );
}
