import { useTranslation } from 'react-i18next';
import type { PaymentMethod } from '../../../types';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { POS_SHORTCUTS } from '../posShortcuts';

const PAYMENT_CONFIGS: {
  method: PaymentMethod;
  labelKey: 'paymentMethodCash' | 'paymentMethodCard' | 'paymentMethodInstapay' | 'paymentMethodWallet';
  icon: React.ReactNode;
}[] = [
  {
    method: 'CASH',
    labelKey: 'paymentMethodCash',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
      </svg>
    ),
  },
  {
    method: 'CARD',
    labelKey: 'paymentMethodCard',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
      </svg>
    ),
  },
  {
    method: 'INSTAPAY',
    labelKey: 'paymentMethodInstapay',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
      </svg>
    ),
  },
  {
    method: 'WALLET',
    labelKey: 'paymentMethodWallet',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
          d="M21 12a2.25 2.25 0 00-2.25-2.25H15a3 3 0 11-6 0H5.25A2.25 2.25 0 003 12m18 0v6a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 18v-6m18 0V9M3 12V9m18-3a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v3h18V6z" />
      </svg>
    ),
  },
];

interface Props {
  subtotal: number;
  discount: number;
  total: number;
  itemCount: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  customerName: string;
  onCustomerNameChange: (name: string) => void;
  heldCount: number;
  error: string;
  submitting: boolean;
  canCheckout: boolean;
  onCheckout: () => void;
}

export default function CheckoutPanel({
  subtotal, discount, total, itemCount, paymentMethod, onPaymentMethodChange,
  customerName, onCustomerNameChange,
  heldCount, error, submitting, canCheckout, onCheckout,
}: Props) {
  const { t } = useTranslation('pos');
  const { formatCurrency } = useFormatCurrency();

  return (
    <div className="w-[360px] shrink-0 bg-white border-s border-gray-200 flex flex-col">

      {/* Customer field */}
      <div className="px-5 pt-5 pb-5 border-b border-gray-100">
        <label className="block text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2.5">
          {t('customerLabel')}
          <kbd className="ms-2 normal-case text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600 tracking-normal">
            {POS_SHORTCUTS.CUSTOMER_SEARCH}
          </kbd>
        </label>
        <input
          id="customer-input"
          type="text"
          value={customerName}
          onChange={(e) => onCustomerNameChange(e.target.value)}
          placeholder={t('customerPlaceholder')}
          className="w-full px-3.5 py-3 border border-gray-200 rounded-xl text-base focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors placeholder:text-gray-400"
        />
      </div>

      {/* Order totals */}
      <div className="px-5 pt-4 pb-4 border-b border-gray-100 space-y-3.5">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500">{t('subtotal')}</span>
          <span className="text-base font-semibold tabular-nums text-gray-700">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-500 flex items-center gap-1.5">
            {t('discount')}
            <kbd className="text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600">
              {POS_SHORTCUTS.APPLY_DISCOUNT}
            </kbd>
          </span>
          <span className={`text-base tabular-nums ${discount > 0 ? 'text-green-600 font-semibold' : 'text-gray-400'}`}>
            {discount > 0 ? `−${formatCurrency(discount)}` : formatCurrency(0)}
          </span>
        </div>
      </div>

      {/* TOTAL — dominant visual */}
      <div className="px-5 py-5 border-b border-gray-100">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">{t('total')}</p>
        <p className="text-5xl font-black text-gray-900 tracking-tight tabular-nums leading-none">
          {formatCurrency(total)}
        </p>
        {itemCount > 0 && (
          <p className="text-sm text-gray-400 mt-3">{t('itemsInCart', { count: itemCount })}</p>
        )}
      </div>

      {/* Payment method — inline 2×2 grid */}
      <div className="px-5 pt-5 pb-5 border-b border-gray-100">
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
          {t('paymentMethod')}
          <kbd className="ms-2 normal-case text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-indigo-600 tracking-normal">
            {POS_SHORTCUTS.PAYMENT_METHOD}
          </kbd>
        </p>
        <div className="grid grid-cols-2 gap-3">
          {PAYMENT_CONFIGS.map(({ method, labelKey, icon }) => {
            const active = paymentMethod === method;
            return (
              <button
                key={method}
                type="button"
                onClick={() => onPaymentMethodChange(method)}
                className={`flex flex-col items-center justify-center gap-2.5 py-5 px-2 rounded-xl border-2 font-semibold text-sm transition-all ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md'
                    : 'border-gray-200 bg-white text-gray-500 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
              >
                <span className={`${active ? 'text-white' : 'text-gray-400'} [&>svg]:w-6 [&>svg]:h-6`}>{icon}</span>
                {t(labelKey)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mx-5 mt-4 flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3.5 py-3 rounded-xl">
          <svg className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Complete Sale */}
      <div className="px-5 pb-5 pt-4">
        {heldCount > 0 && (
          <p className="text-sm text-center text-amber-700 font-medium mb-2">
            {t('heldCount', { count: heldCount })} · F6
          </p>
        )}
        <button
          onClick={onCheckout}
          disabled={submitting || !canCheckout}
          className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-bold py-4 rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2.5 text-base"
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
