import { useState } from 'react';
import { api, errorMessage } from '../api/client';
import { setMe, useCatalog, type Me } from '../api/queries';
import { sfx } from '../lib/sound';
import { toast } from '../store/toast';
import '../styles/goo/gates.css';

/**
 * Тест-сервер (2026-11-13): a strip on top of every page so nobody mistakes it for the real site, with the test-coin
 * button (+10 000, no wagering — server/stage.ts). Nothing renders on production.
 */
export function TestStrip() {
  const catalog = useCatalog();
  const [busy, setBusy] = useState(false);
  if (catalog.stage !== 'test') return null;

  async function coins() {
    setBusy(true);
    try {
      const r = await api<{ result: { added: number }; me: Me }>('/api/test/coins', { body: {} });
      setMe(r.me);
      sfx.coin();
      toast(`+${r.result.added.toLocaleString('ru-RU')} тестовых монет`, 'success');
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tstrip" role="status">
      <b>ТЕСТ-СЕРВЕР</b>
      <span>деньги не настоящие</span>
      <button type="button" onClick={() => void coins()} disabled={busy}>
        +10 000
      </button>
    </div>
  );
}
