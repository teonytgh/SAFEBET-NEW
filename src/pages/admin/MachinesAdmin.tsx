import { useState } from 'react';
import { MACHINE_TONES, MAX_MACHINE_CAPSULES, MAX_MACHINE_PRICE, MIN_MACHINE_CAPSULES, MIN_MACHINE_PRICE, type MachineTone } from '../../../shared/machines';
import type * as MachinesApi from '../../../server/machines';
import { cx, formatCoins } from '../../lib/format';
import { Card, ConfirmButton, Field, adminApi, useAdminAction, useAdminQuery, type Data } from './ui';
import '../../styles/goo/machines-admin.css';

type Row = Data<typeof MachinesApi.adminMachines>[number];

const TONES: Record<MachineTone, string> = { lime: 'Лайм', mint: 'Мята', sky: 'Голубой', grape: 'Фиолетовый', pink: 'Розовый', red: 'Красный', orange: 'Оранжевый', sun: 'Жёлтый' };

/** Owners: «Автоматы» — on/off, name, colour, price, capsules, refill and the money. The order of capsules isn't shown to anybody, here neither. */
export function MachinesAdmin() {
  const list = useAdminQuery<Row[]>(['machines'], '/machines');
  return (
    <>
      <Card title="Автоматы">
        <p className="acard__text">
          Призы подбираются сами из обычных брейнротов каталога: все капсулы вместе стоят 84–88% от своей цены, остальное — доля дома. Порядок капсул не видит никто, даже владельцы:
          ключ открывается, когда капсулы закончились. Игроки видят, что осталось, и настоящие шансы.
        </p>
      </Card>
      {list.data?.map((m) => <MachineCard key={`${m.id}:${m.name}:${m.tone}:${m.price}:${m.capsules}`} m={m} />)}
      {list.isPending && <Card><p className="acard__text">Загружаем автоматы…</p></Card>}
      {list.isError && <Card><p className="acard__text">Не удалось загрузить автоматы</p></Card>}
    </>
  );
}

function MachineCard({ m }: { m: Row }) {
  const [name, setName] = useState(m.name);
  const [tone, setTone] = useState<MachineTone>(m.tone);
  const [price, setPrice] = useState(String(m.price));
  const [capsules, setCapsules] = useState(String(m.capsules));
  const save = useAdminAction((body: Record<string, unknown>) => adminApi(`/machines/${m.id}`, 'POST', body), { success: 'Сохранено' });
  const refill = useAdminAction(() => adminApi(`/machines/${m.id}/refill`, 'POST', {}), { success: 'Засыпаны новые капсулы' });
  const busy = save.isPending || refill.isPending;
  const later = m.pool && (m.pool.price !== m.price || m.pool.total !== m.capsules);
  const s = m.stats;
  return (
    <Card
      title={m.name}
      actions={
        <button type="button" role="switch" aria-checked={m.enabled} aria-label={`Автомат «${m.name}» включён`} className={cx('switch', m.enabled && 'is-on')} disabled={busy} onClick={() => save.mutate({ enabled: !m.enabled })}>
          <span className="switch__thumb" />
        </button>
      }
    >
      <p className="acard__text">
        {m.pool ? (
          <>Засыпка №{m.pool.no}: осталось {m.pool.left} из {m.pool.total} по {formatCoins(m.pool.price)} B, призы — {formatCoins(Math.round(m.pool.ratio * 1000) / 10)}% от цены.</>
        ) : m.unfillable ? (
          <b>Не засыпается: в каталоге не хватает брейнротов под эту цену. Поменяй цену или число капсул.</b>
        ) : m.enabled ? (
          'Пустой — капсулы засыплются в течение минуты.'
        ) : (
          'Выключен, игроки его не видят.'
        )}
        {later && ' Новая цена и число капсул — со следующей засыпки.'}
      </p>
      <div className="agrid">
        <Field label="Название (до 18 знаков)"><input className="input" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Цвет">
          <select className="input" value={tone} onChange={(e) => setTone(e.target.value as MachineTone)}>
            {MACHINE_TONES.map((t) => <option key={t} value={t}>{TONES[t]}</option>)}
          </select>
        </Field>
        <Field label={`Цена за капсулу (${MIN_MACHINE_PRICE}…${formatCoins(MAX_MACHINE_PRICE)})`}><input className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></Field>
        <Field label={`Капсул (${MIN_MACHINE_CAPSULES}–${MAX_MACHINE_CAPSULES})`}><input className="input" inputMode="numeric" value={capsules} onChange={(e) => setCapsules(e.target.value)} /></Field>
      </div>
      <div className="mach-adm__act">
        <button type="button" className="btn btn--primary" disabled={busy} onClick={() => save.mutate({ name, tone, price, capsules })}>Сохранить</button>
        <ConfirmButton className="btn" disabled={busy} confirmText="Точно засыпать?" onConfirm={() => refill.mutate()}>Засыпать заново</ConfirmButton>
      </div>
      <dl className="mach-adm">
        {([['Засыпок', formatCoins(s.pools)], ['Вытянули капсул', formatCoins(s.pulled)], ['Игроков', formatCoins(s.players)], ['Принёс', `${formatCoins(s.takenIn)} B`], ['Выдал призами', `${formatCoins(s.paidOut)} B`], ['Осталось дому', `${formatCoins(s.house)} B`]] as const).map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
    </Card>
  );
}
