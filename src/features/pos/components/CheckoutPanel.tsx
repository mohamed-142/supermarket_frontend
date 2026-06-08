import { useTranslation } from 'react-i18next';
import type { CartItem, PaymentMethod } from '../../../types';
import { formatCurrency } from '../../../utils/currency';
import { POS_SHORTCUTS } from '../posShortcuts';

const PAYMENT_METHOD_LABEL_KEYS: Record<PaymentMethod, 'paymentMethodCash' | 'paymentMethodCard' | 'paymentMethodWallet' | 'paymentMethodInstapay'> = {
  CASH: 'paymentMethodCash',
  CARD: 'paymentMethodCard',
  WALLET: 'paymentMethodWallet',
  INSTAPAY: 'paymentMethodInstapay',
};

interface Props {
  cart: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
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
  cart, subtotal, discount, total, paymentMethod, onOpenPaymentMethod,
  heldCount, error, submitting, canCheckout, onCheckout,
}: Props) {
  const { t } = useTranslation('pos');

  return (
    <div className="w-80 bg-white border-s border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-900">{t('cart')}</h2>
          <p className="text-sm text-gray-400">{t('cartItems', { count: cart.length })}</p>
        </div>
        {heldCount > 0 && (
          <span className="text-sm bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full font-medium">
            {t('heldCount', { count: heldCount })}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {cart.length === 0 ? (
          <p className="text-center text-gray-400 text-base py-10">{t('emptyCart')}</p>
        ) : (
          cart.map((item) => (
            <div key={item.product.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
              <div className="flex-1 min-w-0">
                <p className="text-base font-medium text-gray-900 truncate">{item.product.name}</p>
                <p className="text-sm text-gray-500">{formatCurrency(item.product.sellingPrice)}</p>
              </div>
              <span className="text-sm text-gray-500 font-medium">×{item.quantity}</span>
              <p className="text-base font-semibold text-indigo-600 w-16 text-end">
                {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-100 space-y-3">
        <div className="space-y-2 text-base">
          <div className="flex justify-between text-gray-600">
            <span>{t('subtotal')}</span><span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>{t('discount')} <kbd className="ms-1 text-sm font-mono font-bold bg-gray-100 border border-gray-300 rounded-md px-2 py-0.5 text-indigo-700">{POS_SHORTCUTS.APPLY_DISCOUNT}</kbd></span>
            <span>{formatCurrency(discount)}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2">
            <span>{t('total')}</span><span className="text-indigo-600">{formatCurrency(total)}</span>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-400 mb-1.5">{t('paymentMethod')}</p>
          <button
            type="button"
            onClick={onOpenPaymentMethod}
            className="w-full flex items-center justify-between gap-2 py-2 px-3 text-base rounded-lg font-medium border border-gray-300 bg-white text-gray-900 hover:border-indigo-300 transition-colors"
          >
            <span>{t(PAYMENT_METHOD_LABEL_KEYS[paymentMethod])}</span>
            <kbd className="text-sm font-mono font-bold bg-gray-100 border border-gray-300 rounded-md px-2 py-0.5 text-indigo-700">{POS_SHORTCUTS.PAYMENT_METHOD}</kbd>
          </button>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

        <button
          onClick={onCheckout}
          disabled={submitting || !canCheckout}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitting ? t('processing') : t('checkoutWithShortcut', { total: total.toFixed(2), key: POS_SHORTCUTS.COMPLETE_SALE })}
        </button>
      </div>
    </div>
  );
}
