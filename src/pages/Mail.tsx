import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Coin } from '../components/Coin';
import { Icon } from '../components/Icon';
import { Sheet } from '../components/Sheet';
import { Ticket } from '../components/Ticket';
import { DemoTag } from '../components/DemoTag';
import { api, errorMessage } from '../api/client';
import { queryClient, setMe, type Me } from '../api/queries';
import { MAIL_FROM, giftDescription, giftLine, type MailGift, type MailItem } from '../../shared/mail';
import { cx } from '../lib/format';
import { routeHref } from '../lib/router';
import { sfx } from '../lib/sound';
import { haptic } from '../lib/telegram';
import { toast } from '../store/toast';

type MailList = { from: typeof MAIL_FROM; list: MailItem[] };
export const MAIL_KEY = ['mail'] as const;

const when = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' });

const waiting = (m: MailItem) => m.gifts.length > 0 && !m.claimed && !m.expired;

/**
 * «Почта» (2026-11-12, the owner): letters from Sammyni Fatini. A letter with gifts waiting glows; the letter opens in
 * a sheet with the text and a card per gift (what it is, how much, what it does) and one «Забрать».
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

  return (
    <div className="mailp">
      <header className="mailp__hero">
        <img className="mailp__mascot" src={MAIL_FROM.image} alt="" width={96} height={96} />
        <div className="mailp__hero-body">
          <small>Почта</small>
          <h1>Письма от {MAIL_FROM.name}</h1>
          <p>{giftsWaiting ? `Тебя ждут подарки: ${giftsWaiting}` : 'Здесь появляются новости, подарки и сюрпризы.'}</p>
        </div>
      </header>

      {giftsWaiting > 1 && (
        <button type="button" className="btn btn--primary btn--block btn--lg mailp__all" onClick={() => void claimAll()} disabled={busy} aria-busy={busy}>
          <Icon name="gift" size={18} /> Забрать всё ({giftsWaiting})
        </button>
      )}

      {q.isLoading ? (
        <div className="mailp__list" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="mail-row mail-row--skeleton" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className="mailp__empty">
          <span className="mailp__empty-icon" aria-hidden="true">
            <Icon name="mail" size={34} />
          </span>
          <b>Пока пусто</b>
          <p>Когда {MAIL_FROM.name} что-нибудь пришлёт — письмо будет здесь, а бот напомнит о подарке.</p>
          <a className="btn btn--ghost" href={routeHref('home')}>
            На главную
          </a>
        </div>
      ) : (
        <ul className="mailp__list">
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" className={cx('mail-row', !m.read && 'is-unread', waiting(m) && 'has-gift', m.expired && 'is-expired')} onClick={() => setOpenId(m.id)}>
                <img className="mail-row__from" src={MAIL_FROM.image} alt="" width={44} height={44} loading="lazy" />
                <span className="mail-row__body">
                  <span className="mail-row__top">
                    <b>{m.title}</b>
                    <time>{when.format(m.at)}</time>
                  </span>
                  <span className="mail-row__text">{m.body || m.gifts.map(giftLine).join(', ')}</span>
                  {m.gifts.length > 0 && (
                    <span className="mail-row__gifts">
                      {waiting(m) ? (
                        <span className="mail-tag mail-tag--gift">
                          <Icon name="gift" size={12} /> Подарок
                        </span>
                      ) : m.claimed ? (
                        <span className="mail-tag">
                          <Icon name="check" size={12} /> Забрано
                        </span>
                      ) : (
                        <span className="mail-tag mail-tag--off">Срок вышел</span>
                      )}
                    </span>
                  )}
                </span>
                {!m.read && <span className="mail-row__dot" aria-label="Новое" />}
              </button>
            </li>
          ))}
        </ul>
      )}

      <Letter item={open} onClose={() => setOpenId(null)} />
    </div>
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
    <Sheet open={!!item} onClose={onClose} title="Письмо" className="letter-sheet">
      {item && (
        <article className={cx('letter', justClaimed && 'is-claimed')}>
          <header className="letter__from">
            <img src={MAIL_FROM.image} alt="" width={52} height={52} />
            <span>
              <b>{MAIL_FROM.name}</b>
              <small>{when.format(item.at)}</small>
            </span>
          </header>
          <h3 className="letter__title">{item.title}</h3>
          {item.body && <p className="letter__body">{item.body}</p>}
          {item.gifts.length > 0 && (
            <section className="letter__gifts" aria-label="Подарки">
              <h4>
                <Icon name="gift" size={15} /> {item.gifts.length > 1 ? 'Подарки' : 'Подарок'}
              </h4>
              <ul>
                {item.gifts.map((g, i) => (
                  <li key={i} className={cx('gift-card', `gift-card--${g.kind}`)} style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <GiftArt gift={g} />
                    <span className="gift-card__body">
                      <b>
                        {giftLine(g)}
                        {g.demo && <DemoTag />}
                      </b>
                      <small>{giftDescription(g)}</small>
                    </span>
                  </li>
                ))}
              </ul>
              {item.expiresAt && !item.claimed && !item.expired && <p className="letter__expires">Забрать до {when.format(item.expiresAt)} (МСК)</p>}
            </section>
          )}
          <footer className="letter__actions">
            {can ? (
              <button type="button" className="btn btn--primary btn--lg btn--block letter__claim" onClick={() => void claim()} disabled={busy} aria-busy={busy}>
                <Icon name="gift" size={18} /> {busy ? 'Забираем…' : item.gifts.length > 1 ? 'Забрать подарки' : 'Забрать подарок'}
              </button>
            ) : item.gifts.length > 0 ? (
              <p className={cx('letter__state', item.claimed && 'is-ok')}>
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
              <button type="button" className="btn btn--ghost btn--sm letter__delete" onClick={() => void remove()}>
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
      <Coin size={30} />
    ) : gift.kind === 'tickets' ? (
      <Ticket size={30} />
    ) : gift.kind === 'mc' ? (
      <b className="gift-card__mc">MC</b>
    ) : gift.image ? (
      <img src={gift.image} alt="" loading="lazy" />
    ) : (
      <Icon name="gift" size={26} />
    );
  return (
    <span className="gift-card__art" aria-hidden="true">
      {icon}
      {gift.amount > 1 && (gift.kind === 'brainrot' || gift.kind === 'case') && <i className="gift-card__count">×{gift.amount}</i>}
    </span>
  );
}
