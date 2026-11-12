import type * as MailApi from '../../../server/mail';
import type * as AdminApi from '../../../server/admin';
import { useState, type FormEvent } from 'react';
import { Coin } from '../../components/Coin';
import { DemoTag } from '../../components/DemoTag';
import { Switch } from '../../components/Toggle';
import { useCatalog, useMe } from '../../api/queries';
import { MAIL_BODY_MAX, MAIL_FROM, MAIL_GIFTS_MAX, MAIL_LIST_MAX, MAIL_TITLE_MAX, giftLine, type MailGift, type MailGiftKind } from '../../../shared/mail';
import { cx } from '../../lib/format';
import { BrainrotPicker, Card, ConfirmButton, Empty, Field, Segmented, UserField, adminApi, formatWhen, useAdminAction, useAdminQuery, type Data } from './ui';

type Draft = { kind: MailGiftKind; amount: string; ref: string | null; demo: boolean };

const KIND_LABEL: Record<MailGiftKind, string> = {
  coins: 'Монеты',
  brainrot: 'Брейнрот',
  case: 'Кейс',
  tickets: 'Тикеты',
  mc: 'Медиа-койны',
  title: 'Титул',
};
const DEFAULT_AMOUNT: Record<MailGiftKind, string> = { coins: '100', brainrot: '1', case: '1', tickets: '50', mc: '10', title: '1' };

/**
 * «Почта» in admin «Выдача» (2026-11-12): a letter from Sammyni Fatini to one player, a list or everyone, with up to 6
 * gifts. The preview shows the letter as the player will see it; the list below shows the last letters with how many
 * read them and took the gifts, and «Отозвать».
 */
export function MailAdmin() {
  const me = useMe();
  const catalog = useCatalog();
  const owner = me.user.isOwner;
  const [target, setTarget] = useState<'one' | 'list' | 'all'>('one');
  const [user, setUser] = useState('');
  const [users, setUsers] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [gifts, setGifts] = useState<Draft[]>([]);
  const [expires, setExpires] = useState('');
  const [noWager, setNoWager] = useState(false);
  const titles = useAdminQuery<Data<typeof AdminApi.titles>>(['titles'], '/titles', gifts.some((g) => g.kind === 'title'));
  const letters = useAdminQuery<Data<typeof MailApi.adminLetters>>(['mail'], '/mail');

  const send = useAdminAction((b: object) => adminApi<Data<typeof MailApi.sendMail>>('/mail', 'POST', b), {
    success: (r) => `Письмо отправлено: ${r.recipients.toLocaleString('ru-RU')} ${r.recipients === 1 ? 'игроку' : 'игрокам'}`,
  });
  const recall = useAdminAction((id: number) => adminApi(`/mail/${id}/recall`, 'POST', {}), { success: 'Письмо отозвано' });

  const listCount = users.split(/[\s,;]+/).filter(Boolean).length;
  const ready =
    title.trim().length > 0 &&
    (body.trim().length > 0 || gifts.length > 0) &&
    gifts.every((g) => (g.kind === 'title' || Number(g.amount) > 0) && (!['brainrot', 'case', 'title'].includes(g.kind) || g.ref)) &&
    (target === 'one' ? !!user.trim() : target === 'list' ? listCount > 0 && listCount <= MAIL_LIST_MAX : true) &&
    !(target === 'all' && gifts.length && !owner);

  const update = (i: number, patch: Partial<Draft>) => setGifts((cur) => cur.map((g, j) => (j === i ? { ...g, ...patch } : g)));

  function submit(e: FormEvent) {
    e.preventDefault();
    send.mutate(
      {
        target,
        user,
        users,
        title,
        body,
        expiresDays: expires ? Number(expires) : null,
        noWager: owner && noWager,
        gifts: gifts.map((g) => ({ kind: g.kind, amount: Number(g.amount) || 1, ref: g.ref, demo: g.demo })),
      },
      {
        onSuccess: () => {
          setTitle('');
          setBody('');
          setGifts([]);
        },
      },
    );
  }

  // The preview reads like the player's letter.
  const preview: MailGift[] = gifts.map((g) => {
    const b = g.kind === 'brainrot' ? catalog.byId.get(g.ref ?? '') : null;
    const k = g.kind === 'case' ? catalog.cases.find((c) => c.id === g.ref) : null;
    const t = g.kind === 'title' ? titles.data?.find((x) => String(x.id) === g.ref) : null;
    return { kind: g.kind, amount: Number(g.amount) || 1, ref: g.ref ?? undefined, demo: g.demo, name: b?.name ?? k?.name ?? t?.name ?? '…', image: b?.image ?? k?.image ?? t?.icon ?? null };
  });

  return (
    <>
      <Card title="Почта от Sammyni Fatini">
        <form className="aform amail" onSubmit={submit}>
          <Segmented
            label="Кому"
            value={target}
            onChange={setTarget}
            options={[
              { value: 'one', label: 'Одному' },
              { value: 'list', label: 'Нескольким' },
              { value: 'all', label: 'Всем' },
            ]}
          />
          {target === 'one' && <UserField value={user} onChange={setUser} />}
          {target === 'list' && (
            <Field label={`Игроки — @username или ID через пробел, запятую или с новой строки (до ${MAIL_LIST_MAX})`} hint={listCount ? `В списке: ${listCount}` : undefined}>
              <textarea className="ainput amail__list" rows={3} value={users} onChange={(e) => setUsers(e.target.value)} placeholder="@nick1 @nick2 123456789" />
            </Field>
          )}
          {target === 'all' && (
            <p className="acard__text amail__warn">
              Письмо придёт каждому игроку. {gifts.length ? (owner ? 'Подарок получит каждый — проверь количество дважды.' : 'Подарки всем отправляют только владельцы.') : 'Без подарков бот никого не беспокоит.'}
            </p>
          )}
          <Field label="Заголовок">
            <input className="ainput" maxLength={MAIL_TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: С наступающим!" />
          </Field>
          <Field label="Текст письма" hint={`${body.length}/${MAIL_BODY_MAX}`}>
            <textarea className="ainput" rows={4} maxLength={MAIL_BODY_MAX} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Что скажет Sammyni Fatini" />
          </Field>

          <div className="afield">
            <span className="afield__label">Подарки ({gifts.length}/{MAIL_GIFTS_MAX}) — без подарков письмо придёт тихо, без уведомления в боте</span>
            {gifts.map((g, i) => (
              <div key={i} className="amail__gift">
                <div className="amail__gift-head">
                  <select className="ainput" value={g.kind} onChange={(e) => update(i, { kind: e.target.value as MailGiftKind, amount: DEFAULT_AMOUNT[e.target.value as MailGiftKind], ref: null })} aria-label="Тип подарка">
                    {(Object.keys(KIND_LABEL) as MailGiftKind[]).map((k) => (
                      <option key={k} value={k}>
                        {KIND_LABEL[k]}
                      </option>
                    ))}
                  </select>
                  {g.kind !== 'title' && (
                    <span className="ainput amail__amount">
                      {g.kind === 'coins' && <Coin size={16} />}
                      <input inputMode="decimal" value={g.amount} onChange={(e) => update(i, { amount: e.target.value.replace(/[^\d.,]/g, '').replace(',', '.').slice(0, 9) })} aria-label="Количество" />
                    </span>
                  )}
                  <button type="button" className="icon-btn icon-btn--ghost" aria-label="Убрать подарок" onClick={() => setGifts((cur) => cur.filter((_, j) => j !== i))}>
                    ✕
                  </button>
                </div>
                {g.kind === 'brainrot' && <BrainrotPicker value={g.ref} onChange={(id) => update(i, { ref: id })} />}
                {g.kind === 'case' && (
                  <div className="acase-pick" role="radiogroup" aria-label="Кейс">
                    {catalog.cases.map((c) => (
                      <button key={c.id} type="button" role="radio" aria-checked={g.ref === c.id} className={cx('acase-pick__item', g.ref === c.id && 'is-on')} onClick={() => update(i, { ref: c.id })}>
                        <img src={c.image} alt="" />
                        <span>{c.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {g.kind === 'title' && (
                  <div className="acase-pick" role="radiogroup" aria-label="Титул">
                    {(titles.data ?? []).map((t) => (
                      <button key={t.id} type="button" role="radio" aria-checked={g.ref === String(t.id)} className={cx('acase-pick__item', g.ref === String(t.id) && 'is-on')} onClick={() => update(i, { ref: String(t.id) })}>
                        <img src={t.icon} alt="" />
                        <span>{t.name}</span>
                      </button>
                    ))}
                  </div>
                )}
                {(g.kind === 'coins' || g.kind === 'brainrot' || g.kind === 'case') && (
                  <label className="amail__demo">
                    <Switch on={g.demo} onChange={(on) => update(i, { demo: on })} label="Для демо" /> Для демо <DemoTag />
                  </label>
                )}
              </div>
            ))}
            {gifts.length < MAIL_GIFTS_MAX && (
              <div className="achips">
                {(Object.keys(KIND_LABEL) as MailGiftKind[]).map((k) => (
                  <button key={k} type="button" className="chip" onClick={() => setGifts((cur) => [...cur, { kind: k, amount: DEFAULT_AMOUNT[k], ref: null, demo: false }])}>
                    + {KIND_LABEL[k]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Field label="Забрать подарки до (дней, пусто — бессрочно)">
            <input className="ainput" inputMode="numeric" value={expires} onChange={(e) => setExpires(e.target.value.replace(/\D/g, '').slice(0, 2))} placeholder="бессрочно" />
          </Field>
          {owner && gifts.some((g) => !g.demo && ['coins', 'brainrot', 'case'].includes(g.kind)) && (
            <div className={cx('arow', noWager && 'is-on')}>
              <div>
                <p className="arow__title">Без отыгрыша</p>
                <p className="acard__text">{noWager ? 'Монеты и брейнроты из письма выводятся сразу.' : `Монеты и брейнроты из письма отыгрываются ×${me.withdrawRules.wagerBonus.toLocaleString('ru-RU')}, как любой бонус.`}</p>
              </div>
              <Switch on={noWager} onChange={setNoWager} label="Без отыгрыша" />
            </div>
          )}

          <div className="amail__preview" aria-label="Как увидит игрок">
            <span className="amail__preview-label">Как увидит игрок</span>
            <div className="amail__letter">
              <img src={MAIL_FROM.image} alt="" width={40} height={40} />
              <div>
                <b>{title || 'Заголовок письма'}</b>
                <small>{MAIL_FROM.name}</small>
                {body && <p>{body}</p>}
                {preview.length > 0 && <p className="amail__preview-gifts">🎁 {preview.map(giftLine).join(', ')}</p>}
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--lg btn--block" disabled={!ready || send.isPending}>
            {target === 'all' ? 'Отправить всем' : target === 'list' ? `Отправить ${listCount || ''}`.trim() : 'Отправить'}
          </button>
        </form>
      </Card>

      <Card title="Отправленные письма">
        {!letters.data?.length ? (
          <Empty>Писем ещё не было</Empty>
        ) : (
          <ul className="amail__sent">
            {letters.data.map((l) => (
              <li key={l.id} className={cx(!!l.recalledAt && 'is-off')}>
                <div>
                  <b>{l.title}</b>
                  <small>
                    {formatWhen(l.at)} · {l.target === 'all' ? 'всем' : l.target === 'one' ? 'одному' : 'списку'} · {l.recipients.toLocaleString('ru-RU')} получ. · прочли {l.read.toLocaleString('ru-RU')}
                    {l.gifts.length > 0 && ` · забрали ${l.claimed.toLocaleString('ru-RU')}`}
                    {l.recalledAt && ' · отозвано'}
                  </small>
                  {l.gifts.length > 0 && <small className="amail__sent-gifts">🎁 {l.gifts.map(giftLine).join(', ')}</small>}
                </div>
                {!l.recalledAt && (
                  <ConfirmButton className="btn btn--ghost btn--sm" confirmText="Отозвать?" onConfirm={() => recall.mutate(l.id)}>
                    Отозвать
                  </ConfirmButton>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
