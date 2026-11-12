import { useState } from 'react';
import { Card, Empty, Field, adminApi, useAdminAction, useAdminQuery } from './ui';
import { TROLL_KINDS, TROLL_LABELS, TROLL_TEXT_MAX, type TrollKind } from '../../../shared/troll';
import type * as TrollApi from '../../../server/troll';
import { cx } from '../../lib/format';

type Targets = Awaited<ReturnType<typeof TrollApi.trollTargets>>;

const EMOJI: Record<TrollKind, string> = { text: '💬', cursor: '🖱️', boo: '👻', flip: '🙃', shake: '🌋', spin: '🎠', rain: '🐱', sleep: '😴', tiny: '🤏' };

/**
 * «Троллинг» (2026-11-12, the owner): harmless pranks on the screen of a player who allowed them in Настройки.
 * Visual and sound only — nothing clicks for them or touches coins; the player sees who sent it.
 */
export function Troll() {
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<Targets['players'][number] | null>(null);
  const [text, setText] = useState('');
  const list = useAdminQuery<Targets>(['troll', q], `/troll/targets?q=${encodeURIComponent(q)}`);
  const send = useAdminAction((v: { kind: TrollKind }) => adminApi('/troll', 'POST', { userId: picked!.id, kind: v.kind, text }), {
    success: 'Отправлено 😈',
  });
  const players = list.data?.players ?? [];
  return (
    <>
      <Card title="Кого троллим">
        <p className="muted">Только игроки, которые сами включили «Разрешить троллинг» в Настройках (стримеры). Игрок видит, кто прислал прикол.</p>
        <Field label="Поиск">
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Имя, @ник или ID" />
        </Field>
        {players.length === 0 ? (
          <Empty>{list.isLoading ? 'Загрузка…' : 'Никто не разрешил троллинг'}</Empty>
        ) : (
          <div className="troll-list">
            {players.map((p) => (
              <button key={p.id} type="button" className={cx('troll-target', picked?.id === p.id && 'is-on')} onClick={() => setPicked(p)}>
                {p.photo ? <img src={p.photo} alt="" /> : <span className="troll-target__ph">{p.name.slice(0, 1)}</span>}
                <span>
                  <b>{p.name}</b>
                  <small>
                    {p.username ? `@${p.username} · ` : ''}ID {p.publicId}
                  </small>
                </span>
              </button>
            ))}
          </div>
        )}
      </Card>
      <Card title={picked ? `Пульт: ${picked.name}` : 'Пульт'}>
        {!picked ? (
          <Empty>Выбери игрока выше</Empty>
        ) : (
          <>
            <Field label="Текст (для «Надписи» и «Спокойной ночи»)" hint={`${text.length}/${TROLL_TEXT_MAX}`}>
              <input className="input" value={text} maxLength={TROLL_TEXT_MAX} onChange={(e) => setText(e.target.value)} placeholder="Привет из админки 👋" />
            </Field>
            <div className="troll-pad">
              {TROLL_KINDS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="troll-btn"
                  disabled={send.isPending || (k === 'text' && !text.trim())}
                  onClick={() => send.mutate({ kind: k })}
                  title={TROLL_LABELS[k].hint}
                >
                  <span className="troll-btn__e">{EMOJI[k]}</span>
                  <b>{TROLL_LABELS[k].title}</b>
                  <small>{TROLL_LABELS[k].hint}</small>
                </button>
              ))}
            </div>
          </>
        )}
      </Card>
    </>
  );
}
