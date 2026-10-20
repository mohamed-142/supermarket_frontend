import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as api from '../../api/reports';
import type { PurchasesReportResponse, SupplierPurchasesReportResponse } from '../../types';
import { useLocalizedName } from '../../hooks/useLocalizedName';
import { useFormatCurrency } from '../../hooks/useFormatCurrency';
import { useFormatQuantity } from '../../hooks/useFormatQuantity';
import { useApiError } from '../../hooks/useApiError';

interface Props {
  report: PurchasesReportResponse;
}

/** G2.5: who the shop spends most with, then what it bought from one of them. Cancelled deliveries do not count. */
export default function PurchasesReport({ report }: Props) {
  const { t } = useTranslation('reports');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatQuantity } = useFormatQuantity();
  const [supplierReport, setSupplierReport] = useState<SupplierPurchasesReportResponse | null>(null);
  const [error, setError] = useState('');

  const openSupplier = async (supplierId: number) => {
    setError('');
    try {
      setSupplierReport((await api.getSupplierPurchasesReport(supplierId, report.from, report.to)).data.data);
    } catch (err) {
      setError(apiError(err));
    }
  };

  const th = 'px-4 py-3 font-medium text-gray-500';

  if (supplierReport) {
    return (
      <div className="space-y-4">
        <button type="button" onClick={() => setSupplierReport(null)} className="text-base text-indigo-600">
          ← {t('allSuppliers')}
        </button>
        <div className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between">
          <h3 className="font-semibold text-gray-900">
            {t('boughtFrom', { name: localizedName(supplierReport.supplierNameAr, supplierReport.supplierNameEn) })}
          </h3>
          <p className="text-base text-gray-500">
            {t('colDeliveries')}: {localizeDigits(String(supplierReport.deliveryCount))} · {t('totalSpent')}:{' '}
            <span className="font-bold text-gray-900">{formatCurrency(supplierReport.totalCost)}</span>
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <table className="w-full text-base">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className={`text-start ${th}`}>{t('colProduct')}</th>
                <th className={`text-start ${th}`}>{t('colSku')}</th>
                <th className={`text-end ${th}`}>{t('colQuantity')}</th>
                <th className={`text-end ${th}`}>{t('colAverageCost')}</th>
                <th className={`text-end ${th}`}>{t('colSpent')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {supplierReport.products.map((p) => (
                <tr key={p.productId}>
                  <td className="px-4 py-3 font-medium text-gray-900">{localizedName(p.nameAr, p.nameEn)}</td>
                  <td className="px-4 py-3 font-mono text-sm text-gray-500"><bdi>{p.sku}</bdi></td>
                  <td className="px-4 py-3 text-end">{formatQuantity(p.quantity, p.unitOfMeasure)}</td>
                  <td className="px-4 py-3 text-end">{formatCurrency(p.averageUnitCost)}</td>
                  <td className="px-4 py-3 text-end font-medium">{formatCurrency(p.totalCost)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {supplierReport.products.length === 0 && <p className="text-center py-10 text-gray-400">{t('purchasesHint')}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 max-w-xl">
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-base text-gray-500">{t('totalSpent')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(report.totalCost)}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <p className="text-base text-gray-500">{t('colDeliveries')}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{localizeDigits(String(report.deliveryCount))}</p>
        </div>
      </div>
      {error && <p role="alert" className="text-base text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <table className="w-full text-base">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className={`text-start ${th}`}>{t('colSupplier')}</th>
              <th className={`text-center ${th}`}>{t('colDeliveries')}</th>
              <th className={`text-end ${th}`}>{t('colSpent')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {report.suppliers.map((s) => (
              <tr key={s.supplierId} onClick={() => openSupplier(s.supplierId)} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-4 py-3">
                  <p className={`font-medium ${s.supplierIsPlaceholder ? 'text-amber-700' : 'text-indigo-700'}`}>
                    {localizedName(s.supplierNameAr, s.supplierNameEn)}
                  </p>
                  {s.supplierIsPlaceholder && <p className="text-sm text-gray-500">{t('externalHint')}</p>}
                </td>
                <td className="px-4 py-3 text-center">{localizeDigits(String(s.deliveryCount))}</td>
                <td className="px-4 py-3 text-end font-medium">{formatCurrency(s.totalCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {report.suppliers.length === 0 && <p className="text-center py-10 text-gray-400">{t('purchasesHint')}</p>}
      </div>
    </div>
  );
}
