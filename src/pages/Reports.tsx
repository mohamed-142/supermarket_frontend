import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as api from '../api/reports';
import PurchasesReport from '../features/reports/PurchasesReport';
import type {
  SalesReportResponse,
  ProductSalesReportResponse,
  LowStockReportResponse,
  SessionSummaryReportResponse,
  PurchasesReportResponse,
} from '../types';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import { useLocalizedName } from '../hooks/useLocalizedName';
import { useApiError } from '../hooks/useApiError';

type Tab = 'sales' | 'products' | 'purchases' | 'low-stock' | 'sessions';

const today = new Date().toISOString().slice(0, 10);
const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);

export default function Reports() {
  const { t } = useTranslation('reports');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatDateTime } = useFormatDate();
  const [tab, setTab] = useState<Tab>('sales');
  const [from, setFrom] = useState(weekAgo);
  const [to, setTo] = useState(today);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [salesReport, setSalesReport] = useState<SalesReportResponse | null>(null);
  const [productReport, setProductReport] = useState<ProductSalesReportResponse[]>([]);
  const [lowStock, setLowStock] = useState<LowStockReportResponse | null>(null);
  const [sessions, setSessions] = useState<SessionSummaryReportResponse[]>([]);
  const [purchases, setPurchases] = useState<PurchasesReportResponse | null>(null);

  const run = async () => {
    setLoading(true);
    setError('');
    try {
      if (tab === 'sales') {
        const res = await api.getSalesReport(from, to);
        setSalesReport(res.data.data);
      } else if (tab === 'products') {
        const res = await api.getProductSalesReport(from, to);
        setProductReport(res.data.data);
      } else if (tab === 'purchases') {
        const res = await api.getPurchasesReport(from, to);
        setPurchases(res.data.data);
      } else if (tab === 'low-stock') {
        const res = await api.getLowStockReport();
        setLowStock(res.data.data);
      } else if (tab === 'sessions') {
        const res = await api.getSessionSummaries();
        setSessions(res.data.data);
      }
    } catch (err: unknown) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'sales', label: t('tabSales') },
    { id: 'products', label: t('tabProducts') },
    { id: 'purchases', label: t('tabPurchases') },
    { id: 'low-stock', label: t('tabLowStock') },
    { id: 'sessions', label: t('tabSessions') },
  ];

  const needsDateRange = tab === 'sales' || tab === 'products' || tab === 'purchases';

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('title')}</h1>
        <p className="text-gray-500 text-base mt-0.5">{t('subtitle')}</p>
      </div>

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit mb-6">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id)}
            className={`px-4 py-1.5 text-base font-medium rounded-md transition-colors ${tab === tb.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      <div className="flex items-end gap-4 mb-6">
        {needsDateRange && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">{t('from')}</label>
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500 mb-1">{t('to')}</label>
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </>
        )}
        <button
          onClick={run}
          disabled={loading}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-base font-medium px-5 py-2 rounded-lg transition-colors disabled:opacity-60"
        >
          {loading ? t('running') : t('runReport')}
        </button>
      </div>

      {error && <p className="text-base text-red-600 bg-red-50 px-4 py-2 rounded-lg mb-4">{error}</p>}

      {tab === 'purchases' && !purchases && !loading && <p className="text-gray-400">{t('purchasesHint')}</p>}
      {tab === 'purchases' && purchases && <PurchasesReport key={`${purchases.from}-${purchases.to}`} report={purchases} />}

      {tab === 'sales' && salesReport && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: t('totalSales'), value: localizeDigits(String(salesReport.totalSales)) },
              { label: t('revenue'), value: formatCurrency(salesReport.totalRevenue) },
              { label: t('discounts'), value: formatCurrency(salesReport.totalDiscount) },
              { label: t('tax'), value: formatCurrency(salesReport.totalTax) },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
                <p className="text-base text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
              </div>
            ))}
          </div>
          {salesReport.salesByPaymentMethod && (
            <div className="bg-white rounded-xl border border-gray-100 p-4">
              <h3 className="font-medium text-gray-700 mb-3">{t('byPaymentMethod')}</h3>
              <div className="grid grid-cols-1 gap-3 text-base">
                {Object.entries(salesReport.salesByPaymentMethod).map(([method, count]) => {
                  const labelMap: Record<string, string> = {
                    CASH: t('paymentMethodCash'),
                    CARD: t('paymentMethodCard'),
                    WALLET: t('paymentMethodWallet'),
                    INSTAPAY: t('paymentMethodInstapay'),
                  };
                  const revenue = salesReport.revenueByPaymentMethod?.[method as keyof typeof salesReport.revenueByPaymentMethod] ?? 0;
                  return (
                    <div key={method} className="flex justify-between">
                      <span className="text-gray-500">{labelMap[method] ?? method}</span>
                      <span className="font-medium">{localizeDigits(String(count as number))} {t('salesUnit')} — {formatCurrency(revenue)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'products' && productReport.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colProduct')}</th>
                <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colSku')}</th>
                <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colQtySold')}</th>
                <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colRevenue')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {productReport.map((p) => (
                <tr key={p.productId} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-900">{localizedName(p.nameAr, p.nameEn)}</td>
                  <td className="px-6 py-3 text-gray-400 font-mono text-sm">{p.sku}</td>
                  <td className="px-6 py-3 text-end">{localizeDigits(String(p.totalQuantitySold))}</td>
                  <td className="px-6 py-3 text-end font-semibold text-indigo-600">{formatCurrency(p.totalRevenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'low-stock' && lowStock && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
            <span className="text-2xl font-bold text-amber-700">{localizeDigits(String(lowStock.totalItems))}</span>
            <div>
              <p className="font-medium text-amber-800">{t('lowStockAlert', { count: lowStock.totalItems })}</p>
              <p className="text-sm text-amber-600">{t('generatedAt', { time: formatDateTime(lowStock.generatedAt) })}</p>
            </div>
          </div>
          {lowStock.items.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <table className="w-full text-base">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colProduct')}</th>
                    <th className="text-start px-6 py-3 font-medium text-gray-500">{t('colSku')}</th>
                    <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colCurrent')}</th>
                    <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colMinimum')}</th>
                    <th className="text-end px-6 py-3 font-medium text-gray-500">{t('colDeficit')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {lowStock.items.map((item) => (
                    <tr key={item.productId} className="hover:bg-gray-50">
                      <td className="px-6 py-3 font-medium text-gray-900">{localizedName(item.nameAr, item.nameEn)}</td>
                      <td className="px-6 py-3 text-gray-400 font-mono text-sm">{item.sku}</td>
                      <td className="px-6 py-3 text-end text-red-600 font-semibold">{localizeDigits(String(item.currentStock))}</td>
                      <td className="px-6 py-3 text-end text-gray-500">{localizeDigits(String(item.minimumStockLevel))}</td>
                      <td className="px-6 py-3 text-end text-amber-600 font-semibold">{localizeDigits(String(item.deficit))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'sessions' && sessions.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colSession')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colCashier')}</th>
                <th className="text-start px-4 py-3 font-medium text-gray-500">{t('colOpened')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colSales')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colRevenue')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colExpected')}</th>
                <th className="text-end px-4 py-3 font-medium text-gray-500">{t('colActual')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sessions.map((s) => (
                <tr key={s.sessionId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-400">#{localizeDigits(String(s.sessionId))}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{s.fullName}</td>
                  <td className="px-4 py-3 text-gray-500">{formatDateTime(s.openedAt)}</td>
                  <td className="px-4 py-3 text-end">{localizeDigits(String(s.totalSales))}</td>
                  <td className="px-4 py-3 text-end font-semibold text-indigo-600">{formatCurrency(s.totalRevenue)}</td>
                  <td className="px-4 py-3 text-end">{s.expectedClosingCash != null ? formatCurrency(s.expectedClosingCash) : '—'}</td>
                  <td className="px-4 py-3 text-end">{s.closingCash != null ? formatCurrency(s.closingCash) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && tab === 'sales' && !salesReport && (
        <p className="text-center py-16 text-gray-400">{t('selectDateRange')}</p>
      )}
      {!loading && tab === 'products' && productReport.length === 0 && (
        <p className="text-center py-16 text-gray-400">{t('selectDateRange')}</p>
      )}
      {!loading && tab === 'low-stock' && !lowStock && (
        <p className="text-center py-16 text-gray-400">{t('clickToRun')}</p>
      )}
      {!loading && tab === 'sessions' && sessions.length === 0 && (
        <p className="text-center py-16 text-gray-400">{t('clickForSessions')}</p>
      )}
    </div>
  );
}
