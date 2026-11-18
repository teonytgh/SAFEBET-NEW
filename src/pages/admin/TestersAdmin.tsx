import { useState } from 'react';
import { useCatalog, useMe } from '../../api/queries';
import { Card, ConfirmButton, Empty, UserField, adminApi, useAdminAction, useAdminQuery } from './ui';

type Tester = { id: number; username: string | null; name: string | null };

/** Тест-сервер only: who may come in (owners add and remove), and «Синхронизировать каталог» from production now. */
export function TestersAdmin() {
  const catalog = useCatalog();
  const me = useMe();
  const [user, setUser] = useState('');
  const list = useAdminQuery<Tester[]>(['testers'], '/testers', catalog.stage === 'test');
  const set = useAdminAction((b: { user: string; on: boolean }) => adminApi<Tester[]>('/testers', 'POST', b), { success: 'Список тестеров обновлён' });
  const mirror = useAdminAction(() => adminApi<{ version: string | null }>('/mirror', 'POST', {}), {
    success: (r) => (r.version ? 'Каталог скопирован с прода' : 'Прод не ответил — проверь MIRROR_KEY'),
    catalog: true,
  });
  const push = useAdminAction(() => adminApi<{ cases: number; items: number; skipped: number; backup: number }>('/push-cases', 'POST', {}), {
    success: (r) => `На проде: ${r.cases} кейсов, ${r.items} предметов${r.skipped ? ` (пропущено ${r.skipped}: брейнрота нет на проде)` : ''}. Копия до переноса — конфиг #${r.backup}`,
  });
  if (catalog.stage !== 'test') return null;
  return (
    <Card title="Тест-сервер: тестеры">
      <p className="acard__text">Сюда пускает только владельцев, админов и тестеров из этого списка. Деньги тестовые: пополнения и выводы выключены.</p>
      {me.user.isOwner && (
        <form
          className="aform"
          onSubmit={(e) => {
            e.preventDefault();
            set.mutate({ user, on: true }, { onSuccess: () => setUser('') });
          }}
        >
          <UserField value={user} onChange={setUser} label="Добавить тестера (@username или ID)" />
          <button type="submit" className="btn btn--primary btn--block" disabled={!user || set.isPending}>
            Добавить
          </button>
        </form>
      )}
      {!list.data?.length ? (
        <Empty>Тестеров пока нет</Empty>
      ) : (
        <ul className="amail__sent">
          {list.data.map((t) => (
            <li key={t.id}>
              <div>
                <b>{t.name ?? `ID ${t.id}`}</b>
                <small>
                  {t.username ? `@${t.username} · ` : ''}ID {t.id}
                </small>
              </div>
              {me.user.isOwner && (
                <ConfirmButton className="btn btn--ghost btn--sm" confirmText="Убрать?" onConfirm={() => set.mutate({ user: String(t.id), on: false })}>
                  Убрать
                </ConfirmButton>
              )}
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn--ghost btn--block" onClick={() => mirror.mutate()} disabled={mirror.isPending}>
        Скопировать каталог с прода сейчас
      </button>
      {me.user.isOwner && (
        <ConfirmButton className="btn btn--primary btn--block" confirmText="Перенести все кейсы и шансы на прод?" onConfirm={() => push.mutate()} disabled={push.isPending}>
          Перенести кейсы и шансы на прод
        </ConfirmButton>
      )}
    </Card>
  );
}
