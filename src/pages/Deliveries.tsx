import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Pagination from '../components/Pagination';
import ErrorBanner from '../components/ErrorBanner';
import SupplierPicker from '../features/suppliers/SupplierPicker';
import DeliveryForm from '../features/deliveries/DeliveryForm';
import DeliveryDetails from '../features/deliveries/DeliveryDetails';
import * as api from '../api/deliveries';
import type { DeliveryListParams } from '../api/deliveries';
import type { DeliveryStatus, DeliverySummaryResponse, SupplierResponse } from '../types';
import { useLocalizedName } from '../hooks/useLocalizedName';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import { useApiError } from '../hooks/useApiError';
import { DEFAULT_PAGE_SIZE, EMPTY_PAGE_META } from '../constants/pagination';

interface Filters {
  supplier: SupplierResponse | null;
  status: DeliveryStatus | '';
  from: string;
  to: string;
}

const NO_FILTERS: Filters = { supplier: null, status: '', from: '', to: '' };
const STATUSES: DeliveryStatus[] = ['RECEIVED', 'CANCELLED'];

/** G2.5: goods arrive here, one delivery per supplier visit. Stock history links back with ?open=<id>. */
export default function Deliveries() {
  const { t } = useTranslation('deliveries');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatDateTime } = useFormatDate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [deliveries, setDeliveries] = useState<DeliverySummaryResponse[]>([]);
  const [meta, setMeta] = useState(EMPTY_PAGE_META);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState({ filters: NO_FILTERS, page: 0, size: DEFAULT_PAGE_SIZE, version: 0 });
  const { filters } = query;
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState('');
  const openId = Number(searchParams.get('open')) || null;

  useEffect(() => {
    let stale = false;
    const f = query.filters;
    const params: DeliveryListParams = {
      supplierId: f.supplier?.id, status: f.status || undefined, from: f.from || undefined, to: f.to || undefined,
      page: query.page, size: query.size,
    };
    api.getAll(params)
      .then((res) => {
        if (stale) return;
        setDeliveries(res.data.data.items);
        setMeta(res.data.data.meta);
        setLoadError('');
      })
      .catch((err) => { if (!stale) setLoadError(apiError(err)); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [query, apiError]);

  /** Reloads the list, optionally with other filters or page. */
  const load = (changes: Partial<Omit<typeof query, 'version'>> = {}) => {
    setLoading(true);
    setQuery((current) => ({ ...current, ...changes, version: current.version + 1 }));
  };

  const changeFilters = (next: Filters) => load({ filters: next, page: 0 });
  const open = (id: number | null) => setSearchParams(id ? { open: String(id) } : {});

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
          <p className="text-gray-500 text-base mt-0.5">{t('subtitle')}</p>
        </div>
        <button onClick={() => { setNotice(''); setCreating(true); }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors">
          {t('newDelivery')}
        </button>
      </div>

      {notice && <p role="status" className="mb-4 text-base text-green-700 bg-green-50 px-4 py-3 rounded-lg">{notice}</p>}

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="w-72">
          <SupplierPicker value={filters.supplier} onChange={(s) => changeFilters({ ...filters, supplier: s })} />
        </div>
        {filters.supplier && (
          <button type="button" onClick={() => changeFilters({ ...filters, supplier: null })} className="text-base text-indigo-600">
            {t('allSuppliers')}
          </button>
        )}
        <select value={filters.status} onChange={(e) => changeFilters({ ...filters, status: e.target.value as DeliveryStatus | '' })}
          className="px-3 py-2 border border-gray-300 rounded-lg text-base bg-white">
          <option value="">{t('allStatuses')}</option>
          {STATUSES.map((status) => <option key={status} value={status}>{t(`status.${status}`)}</option>)}
        </select>
        <label className="flex items-center gap-2 text-base text-gray-600">
          {t('from')}
          <input type="date" value={filters.from} onChange={(e) => changeFilters({ ...filters, from: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg" />
        </label>
        <label className="flex items-center gap-2 text-base text-gray-600">
          {t('to')}
          <input type="date" value={filters.to} onChange={(e) => changeFilters({ ...filters, to: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg" />
        </label>
      </div>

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
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colNumber')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colDate')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colSupplier')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colInvoice')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colLines')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colTotal')}</th>
                <th className="text-center px-4 py-3 font-medium text-gray-500">{t('colStatus')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colBy')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {deliveries.map((d) => (
                <tr key={d.id} onClick={() => open(d.id)} className="hover:bg-gray-50 transition-colors cursor-pointer">
                  <td className="px-4 py-3 font-mono text-sm text-indigo-700"><bdi>{d.deliveryNumber}</bdi></td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDateTime(d.createdAt)}</td>
                  <td className="px-4 py-3">
                    <p className={`font-medium ${d.supplierIsPlaceholder ? 'text-amber-700' : 'text-gray-900'}`}>
                      {localizedName(d.supplierNameAr, d.supplierNameEn)}
                    </p>
                    {d.supplierNote && <p className="text-sm text-gray-500">{d.supplierNote}</p>}
                  </td>
                  <td className="px-4 py-3 text-gray-500"><bdi>{d.invoiceNumber || '—'}</bdi></td>
                  <td className="px-4 py-3 text-center">{localizeDigits(String(d.lineCount))}</td>
                  <td className="px-4 py-3 text-end font-medium">{formatCurrency(d.totalCost)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-sm font-medium ${d.status === 'RECEIVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {t(`status.${d.status}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{d.createdByUsername}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {deliveries.length === 0 && <p className="text-center py-10 text-gray-400">{t('noDeliveries')}</p>}
          {meta.totalPages > 0 && (
            <Pagination
              meta={meta}
              onPageChange={(p) => load({ page: p })}
              onSizeChange={(s) => load({ page: 0, size: s })}
            />
          )}
        </div>
      )}

      {creating && (
        <DeliveryForm
          onClose={() => setCreating(false)}
          onSaved={(saved) => {
            setCreating(false);
            setNotice(t('saved', { number: saved.deliveryNumber }));
            load({ page: 0 });
          }}
        />
      )}

      {openId && <DeliveryDetails deliveryId={openId} onClose={() => open(null)} onChanged={() => load()} />}
    </div>
  );
}
