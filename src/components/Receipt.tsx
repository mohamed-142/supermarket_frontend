import { useTranslation } from 'react-i18next';
import type { SaleResponse } from '../types';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import { useFormatQuantity } from '../hooks/useFormatQuantity';
import { useLocalizedName } from '../hooks/useLocalizedName';

interface Props {
  sale: SaleResponse;
  onClose: () => void;
}

export default function Receipt({ sale, onClose }: Props) {
  const { t } = useTranslation('pos');
  const { t: tCommon } = useTranslation('common');
  const localizedName = useLocalizedName();
  const { formatCurrency } = useFormatCurrency();
  const { formatDate, formatTime } = useFormatDate();
  const { formatQuantity } = useFormatQuantity();
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8">
      <div className="no-print fixed inset-0 bg-black/60" onClick={onClose} />

      <div className="relative w-full max-w-sm my-auto">
        <div className="no-print flex items-center justify-between mb-3">
          <span className="text-white text-base font-medium opacity-80">{t('receiptPreview')}</span>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 bg-white text-gray-800 text-base font-medium px-4 py-2 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              {tCommon('print')}
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 text-white text-base font-medium px-4 py-2 rounded-lg transition-colors"
            >
              {tCommon('close')}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-indigo-600 px-6 py-5 text-center">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-2">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <h1 className="text-white font-bold text-lg tracking-wide">{t('receiptStoreName')}</h1>
            <p className="text-indigo-200 text-sm mt-0.5">{t('receiptStoreTagline')}</p>
          </div>

          <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between text-sm text-gray-500">
            <div>
              <p className="font-medium text-gray-700">{t('receiptLabel')}</p>
              <p className="font-mono mt-0.5">{sale.receiptNumber}</p>
            </div>
            <div className="text-end">
              <p className="font-medium text-gray-700">{formatDate(sale.createdAt)}</p>
              <p className="mt-0.5">{formatTime(sale.createdAt)}</p>
            </div>
          </div>

          <div className="px-6 py-4">
            <div className="space-y-2">
              {sale.items.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-base font-medium text-gray-900 truncate">{localizedName(item.productNameAr, item.productNameEn)}</p>
                    <p className="text-sm text-gray-400 font-mono">{item.productSku}</p>
                  </div>
                  <div className="text-end text-base shrink-0">
                    <p className="text-gray-500">{formatQuantity(item.quantity, item.unitOfMeasure)} × {formatCurrency(item.unitPrice)}</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(item.totalPrice)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mx-6 border-t border-dashed border-gray-200" />

          <div className="px-6 py-4 space-y-1.5 text-base">
            <div className="flex justify-between text-gray-500">
              <span>{t('subtotal')}</span>
              <span>{formatCurrency(sale.subtotal)}</span>
            </div>
            {Number(sale.discount) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>{t('receiptDiscount')}</span>
                <span>−{formatCurrency(sale.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500">
              <span>Tax</span>
              <span>{formatCurrency(sale.tax)}</span>
            </div>
            <div className="flex justify-between font-bold text-base text-gray-900 pt-1 border-t border-gray-100">
              <span>{t('total')}</span>
              <span className="text-indigo-600">{formatCurrency(sale.total)}</span>
            </div>
          </div>

          <div className="mx-6 border-t border-dashed border-gray-200" />

          <div className="px-6 py-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400 font-medium uppercase tracking-wide">{t('receiptPayment')}</p>
              <p className="mt-1 font-semibold text-gray-800">{({ CASH: t('paymentMethodCash'), CARD: t('paymentMethodCard'), WALLET: t('paymentMethodWallet'), INSTAPAY: t('paymentMethodInstapay') } as Record<string, string>)[sale.paymentMethod] ?? sale.paymentMethod}</p>
            </div>
            <div>
              <p className="text-gray-400 font-medium uppercase tracking-wide">{t('receiptCashier')}</p>
              <p className="mt-1 font-semibold text-gray-800">{sale.employeeUsername}</p>
            </div>
          </div>

          <div className="bg-gray-50 border-t border-gray-100 px-6 py-4 text-center">
            <p className="text-base font-semibold text-gray-700">{t('receiptThankYou')}</p>
            <p className="text-sm text-gray-400 mt-1">{t('receiptKeep')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
