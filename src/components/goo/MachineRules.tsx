import { useState } from 'react';
import { machineMessage, orderFromDigests, type MachineProof, type MachineView } from '../../../shared/machines';
import { api, errorMessage } from '../../api/client';
import { copyText } from '../../lib/copy';
import { formatCoins, plural } from '../../lib/format';
import { toast } from '../../store/toast';

const enc = new TextEncoder();
async function sha256(s: string): Promise<string> {
  const b = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('');
}

interface Check {
  key: boolean;
  order: boolean;
  pulls: number;
  mine: number[];
}

/** Rebuilds a finished pool on the player's own device from its key. */
async function check(id: number): Promise<Check> {
  const p = await api<MachineProof>(`/api/machines/pools/${id}`);
  const digests = await Promise.all(Array.from({ length: p.total - 1 }, (_, i) => sha256(machineMessage(p.seed, i))));
  const order = orderFromDigests(p.total, digests);
  return { key: (await sha256(p.seed)) === p.hash, order: p.pulls.every((c, i) => c === order[i]), pulls: p.pulls.length, mine: p.mine };
}

const Code = ({ label, value }: { label: string; value: string }) => (
  <button type="button" className="mach-code" onClick={() => copyText(value, 'Скопировано')}>
    <span>{label}</span>
    <code>{value}</code>
  </button>
);

/** «?»: the rules in plain words and the check of finished pools. */
export function MachineRules({ m }: { m: MachineView }) {
  const [done, setDone] = useState<Record<number, Check | 'busy'>>({});
  async function run(id: number) {
    setDone((d) => ({ ...d, [id]: 'busy' }));
    try {
      const r = await check(id);
      setDone((d) => ({ ...d, [id]: r }));
    } catch (e) {
      toast(errorMessage(e), 'error');
      setDone(({ [id]: _, ...rest }) => rest);
    }
  }
  return (
    <div className="mach-rules g-stack">
      <ol className="mach-steps">
        <li><b>Запас капсул один на всех.</b> Вытянул капсулу — её больше нет, на её место новая не падает.</li>
        <li><b>Каждая попытка приносит капсулу.</b> Клешня не промахивается и ничего не роняет.</li>
        <li><b>Всё, что осталось, на виду.</b> Шанс приза — сколько его капсул осталось, делённое на все оставшиеся.</li>
        <li><b>Закончились капсулы</b> — через несколько секунд засыпаем новые.</li>
      </ol>
      <p className="hint">
        Все призы полного автомата стоят 84–88% от цены всех его капсул{m.ratio > 0 && <> (в этом — {formatCoins(Math.round(m.ratio * 1000) / 10)}%)</>}: остальное — доля парка. Цвет капсул ничего не значит. Платить можно только своими монетами.
      </p>
      <h3 className="mach-rules__h">Честность</h3>
      <p className="hint">
        Порядок капсул решён ещё при засыпке секретным ключом. Отпечаток ключа виден сразу, сам ключ — когда капсулы закончатся. Подменить порядок по ходу нельзя: отпечаток не сойдётся.
      </p>
      {m.hash && <Code label={`Отпечаток ключа · засыпка №${m.no}`} value={m.hash} />}
      {m.past.length > 0 && <h3 className="mach-rules__h">Прошлые засыпки</h3>}
      {m.past.map((p) => {
        const r = done[p.id];
        return (
          <div key={p.id} className="g-card mach-past">
            <div className="g-row">
              <b className="g-grow">№{p.no} · достали {p.taken} из {p.total}</b>
              <button type="button" className="btn btn--sm" disabled={r === 'busy'} onClick={() => void run(p.id)}>{r === 'busy' ? 'Считаем…' : 'Проверить'}</button>
            </div>
            {r && r !== 'busy' && (
              <p className={r.key && r.order ? 'mach-past__ok' : 'mach-past__bad'} role="status">
                {r.key && r.order
                  ? `Сошлось: ключ тот самый, ${r.pulls} ${plural(r.pulls, 'капсула вышла', 'капсулы вышли', 'капсул вышли')} ровно в его порядке.`
                  : 'Не сошлось! Напиши в поддержку.'}
                {r.mine.length > 0 && ` Твои — №${r.mine.join(', ')}.`}
              </p>
            )}
            <Code label="Отпечаток" value={p.hash} />
            <Code label="Ключ" value={p.seed} />
          </div>
        );
      })}
      {m.past.length > 0 && (
        <p className="hint">Проверить самому: sha256(ключ) = отпечаток. Порядок — перемешивание Фишера–Йетса, шаг i берёт первые 32 бита sha256("machine:" + ключ + ":" + i).</p>
      )}
    </div>
  );
}
