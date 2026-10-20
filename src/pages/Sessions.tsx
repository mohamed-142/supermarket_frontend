import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as api from '../api/sessions';
import type { CashierSessionResponse } from '../types';
import { useAuthStore } from '../store/auth';
import { useSessionStore } from '../store/session';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import Pagination from '../components/Pagination';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';
import ErrorBanner from '../components/ErrorBanner';
import { useApiError } from '../hooks/useApiError';

export default function Sessions() {
  const { t } = useTranslation('sessions');
  const apiError = useApiError();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatTime, formatDateTime } = useFormatDate();
  const user = useAuthStore((s) => s.user);
  const active = useSessionStore((s) => s.session);

  const [sessions, setSessions] = useState<CashierSessionResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(DEFAULT_PAGE_SIZE);

  const load = async (p = page, s = size) => {
    if (user?.role !== 'ADMIN') { setLoading(false); return; }
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.getAll({ page: p, size: s });
      setSessions(res.data.data.items);
      setMeta(res.data.data.meta);
    } catch (err) {
      setLoadError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(0, size); }, []);

  const handlePageChange = (p: number) => { setPage(p); load(p, size); };
  const handleSizeChange = (s: number) => { setSize(s); setPage(0); load(0, s); };

  const statusBadge = (status: string) => (
    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${status === 'OPEN' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
      {status === 'OPEN' ? t('statusOpen') : t('statusClosed')}
    </span>
  );

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-500 text-base mt-0.5">{t('subtitle')}</p>
      </div>

      {active && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <h2 className="font-semibold text-green-800">{t('activeSessionTitle', { id: active.id })}</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-base">
            <div><p className="text-green-600">{t('cashierLabel')}</p><p className="font-medium text-green-900">{active.employeeFullName}</p></div>
            <div><p className="text-green-600">{t('openedAtLabel')}</p><p className="font-medium text-green-900">{formatTime(active.openedAt)}</p></div>
            <div><p className="text-green-600">{t('openingCashLabel')}</p><p className="font-medium text-green-900">{formatCurrency(active.openingCash)}</p></div>
            <div><p className="text-green-600">{t('statusLabel')}</p>{statusBadge(active.status)}</div>
          </div>
        </div>
      )}

      {user?.role === 'ADMIN' && (
        <>
          {loadError && <ErrorBanner message={loadError} onRetry={() => load()} />}
      {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
            </div>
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
                      <td className="px-6 py-4 text-gray-400">#{localizeDigits(String(s.id))}</td>
                      <td className="px-6 py-4 font-medium text-gray-900">{s.employeeFullName}</td>
                      <td className="px-6 py-4">{statusBadge(s.status)}</td>
                      <td className="px-6 py-4 text-gray-500">{formatDateTime(s.openedAt)}</td>
                      <td className="px-6 py-4 text-gray-500">{s.closedAt ? formatDateTime(s.closedAt) : '—'}</td>
                      <td className="px-6 py-4 text-end">{formatCurrency(s.openingCash)}</td>
                      <td className="px-6 py-4 text-end">{s.closingCash != null ? formatCurrency(s.closingCash) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sessions.length === 0 && (
                <p className="text-center py-10 text-gray-400">{t('noSessions')}</p>
              )}
              {meta.totalPages > 0 && (
                <Pagination
                  meta={meta}
                  onPageChange={handlePageChange}
                  onSizeChange={handleSizeChange}
                />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
