import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { cx, formatCoins } from '../../lib/format';
import {
  Card,
  ConfirmButton,
  Empty,
  Field,
  ImageInput,
  Segmented,
  adminApi,
  formatWhen,
  useAdminAction,
  useAdminQuery,
  type AdminApi,
  type Data,
} from './ui';

// ---------- Announcements ----------

type BroadcastsData = Data<typeof AdminApi.broadcasts>;
type SettingsData = Data<typeof AdminApi.readSettings>;

/** Where the message button opens the app (server/notifications.ts ANNOUNCE_OPEN). */
const OPEN_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'Главная' },
  { value: 'case/free', label: 'Бесплатный кейс' },
  { value: 'giveaways', label: 'Розыгрыши' },
  { value: 'mines', label: 'Мины' },
  { value: 'road', label: 'Дорога' },
  { value: 'fuse', label: 'Winter Fuse' },
  { value: 'upgrader', label: 'Апгрейдер' },
  { value: 'battle', label: 'Батлы' },
  { value: 'bonuses', label: 'Бонусы' },
  { value: 'quests', label: 'Задания' },
  { value: 'ranks', label: 'Ранги' },
  { value: 'referrals', label: 'Рефералы' },
  { value: 'profile', label: 'Профиль' },
];
const CAPTION_MAX = 1024;
const MESSAGE_MAX = 4096;
const KIND_LABEL: Record<string, string> = {
  announce: 'Объявление',
  luck: 'x2 удача',
};

/** The bot's HTML of the admin's text, for the preview (same rules as announceHtml on the server). */
function previewHtml(text: string): string {
  return text
    .trim()
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
    .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
    .replace(/__([^_]+?)__/g, '<i>$1</i>')
    .replace(/\|\|([^|]+?)\|\|/g, '<span class="atg__spoiler">$1</span>')
    .replace(/\n/g, '<br>');
}

/** A site-wide banner inside the app (not the bot), shown with the owner's Telegram name and photo. */
function SiteAnnounceCard() {
  const settings = useAdminQuery<SettingsData>(['settings'], '/settings');
  const [text, setText] = useState('');
  const current = settings.data?.announcement ?? null;
  const publish = useAdminAction((body: object) => adminApi<SettingsData>('/settings', 'POST', body), { success: 'Опубликовано — видно всем в приложении', catalog: true });
  return (
    <Card title="Сообщение на сайте">
      <p className="acard__text">
        Баннер внутри приложения (не в боте) — с твоим именем и фото из Telegram. Появляется у всех сразу и висит, пока игрок его не закроет; новое сообщение показывается
        заново.
      </p>
      {current && (
        <div className="arow">
          <div>
            <p className="arow__title">Сейчас висит</p>
            <p className="acard__text">
              {current.authorName}: {current.text}
            </p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" disabled={publish.isPending} onClick={() => publish.mutate({ announcement: { text: '' } })}>
            Снять
          </button>
        </div>
      )}
      <Field label="Текст сообщения" hint={`${text.length}/500`}>
        <textarea className="atextarea" rows={3} maxLength={500} value={text} onChange={(e) => setText(e.target.value)} placeholder="Например: Сегодня вечером розыгрыш — заходите!" />
      </Field>
      <button
        type="button"
        className="btn btn--primary btn--block"
        disabled={publish.isPending || !text.trim()}
        onClick={() => publish.mutate({ announcement: { text: text.trim() } }, { onSuccess: () => setText('') })}
      >
        Опубликовать на сайте
      </button>
    </Card>
  );
}

export function Announce() {
  const list = useAdminQuery<BroadcastsData>(['broadcasts'], '/broadcasts');
  const [photo, setPhoto] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [withButton, setWithButton] = useState<'yes' | 'no'>('yes');
  const [buttonText, setButtonText] = useState('🎮 Открыть BrainrotCrash');
  const [open, setOpen] = useState('');
  const body = () => ({
    text,
    photo,
    button: withButton === 'yes' ? { text: buttonText, open } : null,
  });
  const test = useAdminAction(
    () =>
      adminApi<{ test: string }>('/announce', 'POST', {
        ...body(),
        test: true,
      }),
    {
      success: (r) => (r.test === 'sent' ? 'Отправлено тебе в бота — проверь, как выглядит' : 'Бот не смог написать тебе: запусти бота и попробуй ещё раз'),
    },
  );
  const send = useAdminAction(() => adminApi<BroadcastsData>('/announce', 'POST', body()), {
    success: 'Рассылка запущена — бот отправляет её пачками каждую минуту',
  });
  const stop = useAdminAction((id: number) => adminApi(`/broadcasts/${id}/stop`, 'POST'), { success: 'Рассылка остановлена' });

  const html = previewHtml(text);
  const limit = photo ? CAPTION_MAX : MESSAGE_MAX;
  const tooLong = html.length > limit;
  const ready = text.trim().length > 0 && !tooLong && (withButton === 'no' || buttonText.trim().length > 0);
  const reachable = list.data?.reachable ?? 0;
  const perMinute = list.data?.perMinute ?? 40;
  const minutes = Math.max(1, Math.ceil(reachable / perMinute));

  return (
    <>
      <SiteAnnounceCard />
      <Card title="Рассылка в бота">
        <p className="acard__text">
          Сообщение придёт от @braincrashbot в обычный чат с ботом — всем, кто его не заблокировал (сейчас {formatCoins(reachable)}). Уходит пачками по{' '}
          {perMinute} в минуту: всех охватит примерно за {minutes} мин.
        </p>
        <ImageInput value={photo} onChange={setPhoto} label="Фото (необязательно)" photo />
        <Field label="Текст" hint={`**жирный**, __курсив__, ||спойлер||. ${html.length}/${limit}${photo ? ' — с фото Telegram пускает до 1024 символов' : ''}`}>
          <textarea
            className={cx('atextarea', tooLong && 'is-invalid')}
            rows={6}
            maxLength={MESSAGE_MAX}
            value={text}
            placeholder="**Новый ивент!** Winter Fuse уже открыт — заходи и сплавляй брейнротов ❄️"
            onChange={(e) => setText(e.target.value)}
          />
        </Field>
        <Segmented
          label="Кнопка под сообщением"
          value={withButton}
          onChange={setWithButton}
          options={[
            { value: 'yes', label: 'С кнопкой' },
            { value: 'no', label: 'Без кнопки' },
          ]}
        />
        {withButton === 'yes' && (
          <>
            <Field label="Текст кнопки">
              <span className="ainput">
                <input value={buttonText} maxLength={40} onChange={(e) => setButtonText(e.target.value)} aria-label="Текст кнопки" />
              </span>
            </Field>
            <Field label="Кнопка открывает">
              <span className="ainput">
                <select className="aselect" value={open} onChange={(e) => setOpen(e.target.value)} aria-label="Раздел приложения">
                  {OPEN_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </span>
            </Field>
          </>
        )}
        <div className="atg" aria-label="Так увидят игроки">
          <div className="atg__bubble">
            {photo && <img className="atg__photo" src={photo} alt="" />}
            {text.trim() ? (
              <p className="atg__text" dangerouslySetInnerHTML={{ __html: html }} />
            ) : (
              <p className="atg__text atg__text--empty">Здесь будет текст сообщения</p>
            )}
          </div>
          {withButton === 'yes' && buttonText.trim() && <span className="atg__button">{buttonText}</span>}
        </div>
        <button type="button" className="btn btn--ghost btn--block" disabled={!ready || test.isPending} onClick={() => test.mutate(undefined)}>
          <Icon name="bot" size={16} /> Отправить тест себе
        </button>
        <ConfirmButton
          className="btn btn--primary btn--lg btn--block"
          disabled={!ready || send.isPending}
          confirmText={`Отправить ${formatCoins(reachable)} игрокам?`}
          onConfirm={() =>
            send.mutate(undefined, {
              onSuccess: () => {
                setText('');
                setPhoto(null);
              },
            })
          }
        >
          Отправить всем
        </ConfirmButton>
      </Card>
      <Card title="Последние рассылки">
        {list.data?.list.length === 0 && <Empty>Рассылок ещё не было.</Empty>}
        <ul className="alist">
          {(list.data?.list ?? []).map((b) => (
            <li key={b.id} className="abroadcast">
              {b.photo ? <img className="abroadcast__photo" src={b.photo} alt="" /> : <span className="abroadcast__photo abroadcast__photo--none">✉️</span>}
              <span className="abroadcast__text">
                <span className="abroadcast__title">
                  {KIND_LABEL[b.kind] ?? b.kind} · {formatWhen(b.at)}
                </span>
                <span className="abroadcast__body">{b.text}</span>
                <span className="abroadcast__meta">
                  {b.done ? 'завершена' : 'идёт'} · доставлено {formatCoins(b.sent)}
                  {b.failed ? ` · не дошло ${formatCoins(b.failed)}` : ''}
                </span>
              </span>
              {!b.done && (
                <ConfirmButton className="btn btn--ghost btn--sm" disabled={stop.isPending} confirmText="Стоп?" onConfirm={() => stop.mutate(b.id)}>
                  Стоп
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
