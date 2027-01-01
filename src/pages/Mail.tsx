import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Coin } from '../components/Coin';
import { EmptyState } from '../components/EmptyState';
import { Glyph } from '../components/Glyph';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { Ticket } from '../components/Ticket';
import { DemoTag } from '../components/DemoTag';
import { Dock } from '../components/goo/Dock';
import { Scene } from '../components/goo/Scene';
import { api, errorMessage } from '../api/client';
import { queryClient, setMe, type Me } from '../api/queries';
import { MAIL_FROM, giftDescription, giftLine, type MailGift, type MailItem } from '../../shared/mail';
import { cx } from '../lib/format';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';
import '../styles/goo/mail.css';

type MailList = { from: typeof MAIL_FROM; list: MailItem[] };
export const MAIL_KEY = ['mail'] as const;

const when = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });

const waiting = (m: MailItem) => m.gifts.length > 0 && !m.claimed && !m.expired;

/**
 * «Почта» (2026-11-12, the owner): letters from Sammyni Fatini. Every letter is an envelope with his wax stamp
 * (an opened one has its flap torn); it unfolds in a sheet with the text and a card per gift and one «Забрать».
 */
export function Mail() {
  const q = useQuery({ queryKey: MAIL_KEY, queryFn: () => api<MailList>('/api/mail'), staleTime: 10_000 });
  const [openId, setOpenId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const list = q.data?.list ?? [];
  const open = list.find((m) => m.id === openId) ?? null;
  const giftsWaiting = list.filter(waiting).length;

  async function claimAll() {
    setBusy(true);
    try {
      const r = await api<{ result: { given: MailGift[]; mail: MailList }; me: Me }>('/api/mail/claim-all', { body: {} });
      setMe(r.me);
      queryClient.setQueryData(MAIL_KEY, r.result.mail);
      sfx.win();
      haptic('success');
      toast(`Забрано: ${r.result.given.map(giftLine).join(', ')}`, 'success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  const gift = list.find(waiting);
  return (
    <section className="post" aria-labelledby="mail-title">
      <Scene art="mail" krash={{ x: 745, y: 22, w: 108, mood: giftsWaiting ? 'wow' : 'idle' }}>
        <h1 id="mail-title">Почта</h1>
        {giftsWaiting > 0 ? (
          <span className="g-tag" data-tone="lime">
            Подарков ждёт: {giftsWaiting}
          </span>
        ) : (
          <p>Письма от {MAIL_FROM.name}</p>
        )}
      </Scene>

      {q.isLoading ? (
        <div className="post__list" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="env env--wait" />
          ))}
        </div>
      ) : q.isError ? (
        <EmptyState icon="mail" title="Письма не загрузились" text={errorMessage(q.error)} />
      ) : list.length === 0 ? (
        <EmptyState icon="mail" title="Пока пусто" text={`Когда ${MAIL_FROM.name} что-нибудь пришлёт — письмо будет здесь, а бот напомнит о подарке.`} />
      ) : (
        <ul className="post__list">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" className={cx('env', !m.read && 'is-new', waiting(m) && 'has-gift', m.read && !waiting(m) && 'is-old')} onClick={() => setOpenId(m.id)}>
                <span className="env__flap" aria-hidden="true">
                  <span className="env__seal">
                    <img src={MAIL_FROM.image} alt="" width={34} height={34} loading="lazy" decoding="async" />
                  </span>
                </span>
                <span className="env__what">
                  <b>{m.title}</b>
                  <span>{m.body || m.gifts.map(giftLine).join(', ')}</span>
                  <small>
                    <time>{when.format(m.at)}</time>
                    {m.gifts.length > 0 && (waiting(m) ? <i className="is-gift">Подарок внутри</i> : m.claimed ? <i>Забрано</i> : <i>Срок вышел</i>)}
                  </small>
                </span>
                <span className="env__stamp" aria-hidden="true">
                  <Glyph name={m.gifts.length ? 'bonus' : 'star'} size={28} />
                </span>
                {!m.read && <span className="env__new">Новое</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      <Letter item={open} onClose={() => setOpenId(null)} />
      {gift && (
        <Dock>
          {giftsWaiting > 1 ? (
            <button type="button" className="btn btn--primary btn--lg" onClick={() => void claimAll()} disabled={busy} aria-busy={busy}>
              <Glyph name="bonus" size={28} /> {busy ? 'Забираем…' : `Забрать всё · ${giftsWaiting}`}
            </button>
          ) : (
            <button type="button" className="btn btn--primary btn--lg" onClick={() => setOpenId(gift.id)}>
              <Glyph name="bonus" size={28} /> Открыть подарок
            </button>
          )}
        </Dock>
      )}
    </section>
  );
}

function Letter({ item, onClose }: { item: MailItem | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [justClaimed, setJustClaimed] = useState(false);

  // Opening a letter marks it read (once).
  useEffect(() => {
    setJustClaimed(false);
    if (!item || item.read) return;
    void api(`/api/mail/${item.id}/read`, { body: {} })
      .then(() => {
        queryClient.setQueryData<MailList>(MAIL_KEY, (cur) => (cur ? { ...cur, list: cur.list.map((m) => (m.id === item.id ? { ...m, read: true } : m)) } : cur));
        void queryClient.invalidateQueries({ queryKey: ['me'] });
      })
      .catch(() => {});
  }, [item?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function claim() {
    if (!item) return;
    setBusy(true);
    try {
      const r = await api<{ result: { given: MailGift[]; mail: MailList }; me: Me }>(`/api/mail/${item.id}/claim`, { body: {} });
      setMe(r.me);
      queryClient.setQueryData(MAIL_KEY, r.result.mail);
      setJustClaimed(true);
      sfx.win();
      haptic('success');
    } catch (e) {
      sfx.error();
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!item) return;
    try {
      const r = await api<MailList>(`/api/mail/${item.id}`, { method: 'DELETE' });
      queryClient.setQueryData(MAIL_KEY, r);
      onClose();
    } catch (e) {
      toast(errorMessage(e), 'error');
    }
  }

  const can = item ? waiting(item) : false;
  return (
    <Sheet open={!!item} onClose={onClose} title="Письмо" className="ltr-sheet">
      {item && (
        <article className={cx('ltr', justClaimed && 'is-claimed')}>
          <header className="ltr__from">
            <span className="ltr__wax">
              <img src={MAIL_FROM.image} alt="" width={44} height={44} />
            </span>
            <span>
              <b>{MAIL_FROM.name}</b>
              <small>{when.format(item.at)}</small>
            </span>
          </header>
          <h3 className="ltr__title">{item.title}</h3>
          {item.body && <p className="ltr__body">{item.body}</p>}
          {item.gifts.length > 0 && (
            <section className="ltr__gifts" aria-label="Подарки">
              <h4>
                {item.gifts.length > 1 ? 'Подарки' : 'Подарок'}
              </h4>
              <ul>
                {item.gifts.map((g, i) => (
                  <li key={i} className={cx('ltr-gift', `ltr-gift--${g.kind}`)} style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <GiftArt gift={g} />
                    <span className="ltr-gift__body">
                      <b>
                        {giftLine(g)}
                        {g.demo && <DemoTag />}
                      </b>
                      <small>{giftDescription(g)}</small>
                    </span>
                  </li>
                ))}
              </ul>
              {item.expiresAt && !item.claimed && !item.expired && <p className="ltr__expires">Забрать до {when.format(item.expiresAt)} (МСК)</p>}
            </section>
          )}
          <footer className="ltr__actions">
            {can ? (
              <button type="button" className="btn btn--primary btn--lg btn--block ltr__claim" onClick={() => void claim()} disabled={busy} aria-busy={busy}>
                <Glyph name="bonus" size={28} /> {busy ? 'Забираем…' : item.gifts.length > 1 ? 'Забрать подарки' : 'Забрать подарок'}
              </button>
            ) : item.gifts.length > 0 ? (
              <p className={cx('ltr__state', item.claimed && 'is-ok')}>
                {item.claimed ? (
                  <>
                    <Icon name="check" size={16} /> {justClaimed ? 'Готово — подарки уже у тебя!' : 'Подарки забраны'}
                  </>
                ) : (
                  'Срок подарков вышел'
                )}
              </p>
            ) : null}
            {!can && (
              <button type="button" className="btn btn--ghost btn--sm ltr__delete" onClick={() => void remove()}>
                <Icon name="trash" size={15} /> Удалить письмо
              </button>
            )}
          </footer>
        </article>
      )}
    </Sheet>
  );
}

function GiftArt({ gift }: { gift: MailGift }) {
  const icon =
    gift.kind === 'coins' ? (
      <Coin size={40} />
    ) : gift.kind === 'tickets' ? (
      <Ticket size={42} />
    ) : gift.kind === 'mc' ? (
      <b className="ltr-gift__mc">MC</b>
    ) : gift.image ? (
      <img src={gift.image} alt="" loading="lazy" />
    ) : (
      <Glyph name="bonus" size={40} />
    );
  return (
    <span className="ltr-gift__art" aria-hidden="true">
      {icon}
      {gift.amount > 1 && (gift.kind === 'brainrot' || gift.kind === 'case') && <i className="ltr-gift__count">×{gift.amount}</i>}
    </span>
  );
}
