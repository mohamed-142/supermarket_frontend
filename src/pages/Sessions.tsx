import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../components/Modal';
import * as api from '../api/sessions';
import type { CashierSessionResponse } from '../types';
import { useAuthStore } from '../store/auth';
import { formatCurrency } from '../utils/currency';

export default function Sessions() {
  const { t } = useTranslation('sessions');
  const user = useAuthStore((s) => s.user);
  const [sessions, setSessions] = useState<CashierSessionResponse[]>([]);
  const [active, setActive] = useState<CashierSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<'open' | 'close' | null>(null);
  const [openingCash, setOpeningCash] = useState('');
  const [closingCash, setClosingCash] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const promises: Promise<unknown>[] = [
        api.getActive().then((r) => setActive(r.data.data)).catch(() => setActive(null)),
      ];
      if (user?.role === 'ADMIN') {
        promises.push(api.getAll().then((r) => setSessions(r.data.data)));
      }
      await Promise.all(promises);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.openSession(parseFloat(openingCash));
      setModal(null);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? t('openError'));
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    if (closingCash.trim() === '') {
      setError(t('closingCashRequired'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      await api.closeSession(active.id, parseFloat(closingCash));
      setModal(null);
      load();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? t('closeError'));
    } finally {
      setSaving(false);
    }
  };

  const statusBadge = (status: string) => (
    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
      {status === 'OPEN' ? t('statusOpen') : t('statusClosed')}
    </span>
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle')}</p>
        </div>
        <div className="flex gap-2">
          {!active && (
            <button onClick={() => { setOpeningCash('0'); setError(''); setModal('open'); }} className="bg-green-600 hover:bg-green-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors">
              {t('openSession')}
            </button>
          )}
          {active && (
            <button onClick={() => { setClosingCash(''); setError(''); setModal('close'); }} className="bg-red-500 hover:bg-red-600 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors">
              {t('closeSession')}
            </button>
          )}
        </div>
      </div>

      {active && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <h2 className="font-semibold text-green-800">{t('activeSessionTitle', { id: active.id })}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-base">
            <div><p className="text-green-600">{t('cashierLabel')}</p><p className="font-medium text-green-900">{active.employeeFullName}</p></div>
            <div><p className="text-green-600">{t('openedAtLabel')}</p><p className="font-medium text-green-900">{new Date(active.openedAt).toLocaleTimeString()}</p></div>
            <div><p className="text-green-600">{t('openingCashLabel')}</p><p className="font-medium text-green-900">{formatCurrency(active.openingCash)}</p></div>
            <div><p className="text-green-600">{t('statusLabel')}</p>{statusBadge(active.status)}</div>
          </div>
        </div>
      )}

      {user?.role === 'ADMIN' && (
        <>
          {loading ? (
            <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-base">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colId')}</th>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colCashier')}</th>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colStatus')}</th>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colOpened')}</th>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colClosed')}</th>
                    <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colOpening')}</th>
                    <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colClosing')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {sessions.map((s) => (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-gray-400">#{s.id}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{s.employeeFullName}</td>
                      <td className="px-6 py-4">{statusBadge(s.status)}</td>
                      <td className="px-6 py-4 text-gray-500">{new Date(s.openedAt).toLocaleString()}</td>
                      <td className="px-6 py-4 text-gray-500">{s.closedAt ? new Date(s.closedAt).toLocaleString() : '—'}</td>
                      <td className="px-6 py-4 text-end">{formatCurrency(s.openingCash)}</td>
                      <td className="px-6 py-4 text-end">{s.closingCash != null ? formatCurrency(s.closingCash) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sessions.length === 0 && <p className="text-center py-10 text-gray-400">{t('noSessions')}</p>}
            </div>
          )}
        </>
      )}

      {modal === 'open' && (
        <Modal title={t('openSession')} onClose={() => setModal(null)} size="sm">
          <form onSubmit={handleOpen} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldOpeningCash')} *</label>
              <input type="number" step="0.01" min="0" value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} onFocus={(e) => e.target.select()} required autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-base text-gray-600">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? t('opening') : t('openSession')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'close' && active && (
        <Modal title={t('closeSession')} onClose={() => setModal(null)} size="sm">
          <form onSubmit={handleClose} noValidate className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-3 text-base space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">{t('openingCashLabel')}</span><span className="font-medium">{formatCurrency(active.openingCash)}</span></div>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{t('fieldClosingCash')} *</label>
              <input type="number" step="0.01" min="0" value={closingCash} onChange={(e) => setClosingCash(e.target.value)} autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-base text-gray-600">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? t('closing') : t('closeSession')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
