import { useTranslation } from 'react-i18next';
import type { PaymentMethod } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { POS_SHORTCUTS } from '../posShortcuts';

const PAYMENT_METHOD_LABEL_KEYS: Record<PaymentMethod, 'paymentMethodCash' | 'paymentMethodCard' | 'paymentMethodWallet' | 'paymentMethodInstapay'> = {
  CASH: 'paymentMethodCash',
  CARD: 'paymentMethodCard',
  WALLET: 'paymentMethodWallet',
  INSTAPAY: 'paymentMethodInstapay',
};

interface Props {
  subtotal: number;
  discount: number;
  total: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  onOpenPaymentMethod: () => void;
  heldCount: number;
  error: string;
  submitting: boolean;
  canCheckout: boolean;
  onCheckout: () => void;
}

/** Side panel: live totals, discount, payment method and the complete-sale action — all keyboard-driven via F5/F8/F9/F10. */
export default function CheckoutPanel({
  subtotal, discount, total, itemCount, paymentMethod, onOpenPaymentMethod,
  heldCount, error, submitting, canCheckout, onCheckout,
}: Props) {
  const { t } = useTranslation('pos');

  return (
    <div className="w-80 bg-white border-s border-gray-200 flex flex-col">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">{t('orderSummary')}</h2>
        {heldCount > 0 && (
          <span className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">
            {t('heldCount', { count: heldCount })}
          </span>
        )}
      </div>

      <div className="px-4 pt-3 pb-2 border-b border-gray-100">
        {itemCount > 0 ? (
          <p className="text-sm font-medium text-gray-600">
            {t('itemsInCart', { count: itemCount })}
          </p>
        ) : (
          <p className="text-sm text-gray-400">{t('emptyCart')}</p>
        )}
      </div>

      <div className="flex-1" />

      <div className="p-4 space-y-3">
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm text-gray-500">
            <span>{t('subtotal')}</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>
              {t('discount')}
              <kbd className="ms-1.5 text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600">
                {POS_SHORTCUTS.APPLY_DISCOUNT}
              </kbd>
            </span>
            <span className={discount > 0 ? 'text-green-600 font-medium' : ''}>
              {discount > 0 ? `−${formatCurrency(discount)}` : formatCurrency(discount)}
            </span>
          </div>
        </div>

        <div className="bg-indigo-50 rounded-xl px-4 py-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-indigo-700">{t('total')}</span>
          <span className="text-3xl font-bold text-indigo-700">{formatCurrency(total)}</span>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1.5">
            {t('paymentMethod')}
          </p>
          <button
            type="button"
            onClick={onOpenPaymentMethod}
            className="w-full flex items-center justify-between gap-2 py-2.5 px-3 rounded-lg font-medium border border-gray-200 bg-gray-50 text-gray-900 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
          >
            <span className="text-sm">{t(PAYMENT_METHOD_LABEL_KEYS[paymentMethod])}</span>
            <kbd className="text-xs font-mono font-bold bg-white border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600">
              {POS_SHORTCUTS.PAYMENT_METHOD}
            </kbd>
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <button
          onClick={onCheckout}
          disabled={submitting || !canCheckout}
          className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {submitting ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              {t('processing')}
            </>
          ) : (
            <>
              {t('completeSaleBtn')}
              <kbd className="text-xs font-mono font-bold bg-indigo-500 border border-indigo-400 rounded px-1.5 py-0.5">
                {POS_SHORTCUTS.COMPLETE_SALE}
              </kbd>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
