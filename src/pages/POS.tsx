import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as productsApi from '../api/products';
import * as salesApi from '../api/sales';
import * as sessionsApi from '../api/sessions';
import type { CartItem, CashierSessionResponse, PaymentMethod, SaleResponse } from '../types';
import Receipt from '../components/Receipt';
import { formatCurrency } from '../utils/currency';

export default function POS() {
  const { t } = useTranslation('pos');
  const [session, setSession] = useState<CashierSessionResponse | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [barcode, setBarcode] = useState('');
  const [discount, setDiscount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SaleResponse | null>(null);
  const [error, setError] = useState('');
  const [barcodeError, setBarcodeError] = useState('');
  const barcodeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    sessionsApi.getActive()
      .then((r) => setSession(r.data.data))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  const focusBarcode = useCallback(() => {
    setTimeout(() => barcodeRef.current?.focus(), 50);
  }, []);

  useEffect(() => {
    if (!loading) focusBarcode();
  }, [loading, focusBarcode]);

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = barcode.trim();
    if (!value) return;

    setBarcodeError('');
    setScanning(true);
    try {
      const res = await productsApi.getByBarcode(value);
      const product = res.data.data;

      if (!product.isActive) {
        setBarcodeError(t('productInactive'));
        return;
      }

      const existingItem = cart.find((c) => c.product.id === product.id);
      const currentQty = existingItem?.quantity ?? 0;

      if (currentQty >= product.stockQuantity || product.stockQuantity < 1) {
        setBarcodeError(t('insufficientStock', { name: product.name }));
        return;
      }

      setCart((prev) => {
        if (existingItem) {
          return prev.map((c) =>
            c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [...prev, { product, quantity: 1 }];
      });
    } catch {
      setBarcodeError(t('productNotFound'));
    } finally {
      setBarcode('');
      setScanning(false);
      focusBarcode();
    }
  };

  const updateQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.product.id !== productId));
    } else {
      setCart((prev) =>
        prev.map((c) => {
          if (c.product.id !== productId) return c;
          const capped = Math.min(qty, c.product.stockQuantity);
          return { ...c, quantity: capped };
        })
      );
    }
  };

  const subtotal = cart.reduce((sum, c) => sum + Number(c.product.sellingPrice) * c.quantity, 0);
  const discountAmount = parseFloat(discount) || 0;
  const total = Math.max(0, subtotal - discountAmount);

  const handleCheckout = async () => {
    if (!session) { setError(t('noSessionError')); return; }
    if (cart.length === 0) { setError(t('emptyCartError')); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await salesApi.create({
        items: cart.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        discount: discountAmount,
        paymentMethod,
      });
      setReceipt(res.data.data);
      setCart([]);
      setDiscount('0');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? t('saleError'));
    } finally {
      setSubmitting(false);
      focusBarcode();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Left: barcode scanner area */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-gray-900">{t('title')}</h1>
          {session ? (
            <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
              {t('sessionActive', { id: session.id })}
            </span>
          ) : (
            <span className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
              {t('noSession')}
            </span>
          )}
        </div>

        {/* Barcode input */}
        <form onSubmit={handleBarcodeSubmit} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">{t('barcodeLabel')}</label>
          <input
            ref={barcodeRef}
            type="text"
            value={barcode}
            onChange={(e) => { setBarcode(e.target.value); setBarcodeError(''); }}
            placeholder={t('barcodePlaceholder')}
            disabled={scanning}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono tracking-wider disabled:bg-gray-50"
            autoComplete="off"
          />
          {barcodeError && (
            <p className="mt-2 text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{barcodeError}</p>
          )}
        </form>

        {/* Cart table */}
        {cart.length > 0 ? (
          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-200">
                  <th className="pb-2 text-start font-medium">{t('colProduct')}</th>
                  <th className="pb-2 text-start font-medium">{t('colBarcode')}</th>
                  <th className="pb-2 text-end font-medium">{t('colUnitPrice')}</th>
                  <th className="pb-2 text-center font-medium">{t('colQty')}</th>
                  <th className="pb-2 text-end font-medium">{t('colLineTotal')}</th>
                  <th className="pb-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cart.map((item) => (
                  <tr key={item.product.id} className="group">
                    <td className="py-2.5 pe-3">
                      <p className="font-medium text-gray-900">{item.product.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{item.product.sku}</p>
                    </td>
                    <td className="py-2.5 pe-3 font-mono text-gray-500 text-xs">
                      {item.product.barcode ?? '—'}
                    </td>
                    <td className="py-2.5 pe-3 text-end text-gray-700">
                      {formatCurrency(item.product.sellingPrice)}
                    </td>
                    <td className="py-2.5 pe-3">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => updateQty(item.product.id, item.quantity - 1)}
                          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold flex items-center justify-center"
                        >−</button>
                        <input
                          type="number"
                          min="1"
                          max={item.product.stockQuantity}
                          value={item.quantity}
                          onChange={(e) => updateQty(item.product.id, parseInt(e.target.value) || 1)}
                          className="w-12 text-center text-sm font-medium border border-gray-300 rounded px-1 py-0.5 focus:ring-1 focus:ring-indigo-500 outline-none"
                        />
                        <button
                          onClick={() => updateQty(item.product.id, item.quantity + 1)}
                          disabled={item.quantity >= item.product.stockQuantity}
                          className="w-6 h-6 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-bold flex items-center justify-center disabled:opacity-40"
                        >+</button>
                      </div>
                    </td>
                    <td className="py-2.5 pe-3 text-end font-semibold text-indigo-600">
                      {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
                    </td>
                    <td className="py-2.5">
                      <button
                        onClick={() => setCart((prev) => prev.filter((c) => c.product.id !== item.product.id))}
                        className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all text-lg leading-none"
                        title={t('removeItem')}
                      >×</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <svg className="w-16 h-16 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M3 4h2l.4 2M7 4h10l1 5H6.4M7 13h10M9 17h.01M15 17h.01M3 4l1.5 8H18l1.5-8H3z" />
            </svg>
            <p className="text-sm">{t('emptyCart')}</p>
            <p className="text-xs mt-1">{t('scanPrompt')}</p>
          </div>
        )}
      </div>

      {/* Right: checkout panel */}
      <div className="w-80 bg-white border-s border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{t('cart')}</h2>
          <p className="text-xs text-gray-400">{t('cartItems', { count: cart.length })}</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {cart.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-10">{t('emptyCart')}</p>
          ) : (
            cart.map((item) => (
              <div key={item.product.id} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                  <p className="text-xs text-gray-500">{formatCurrency(item.product.sellingPrice)}</p>
                </div>
                <span className="text-xs text-gray-500 font-medium">×{item.quantity}</span>
                <p className="text-sm font-semibold text-indigo-600 w-16 text-end">
                  {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
                </p>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-100 space-y-3">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>{t('subtotal')}</span><span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-gray-600">
              <span>{t('discount')}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-24 px-2 py-1 border border-gray-300 rounded text-end text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="flex justify-between font-bold text-base border-t border-gray-100 pt-2">
              <span>{t('total')}</span><span className="text-indigo-600">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {(['CASH', 'CARD', 'MOBILE'] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                onClick={() => setPaymentMethod(m)}
                className={`flex-1 py-1.5 text-xs rounded-lg font-medium border transition-colors ${paymentMethod === m ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-600 border-gray-300 hover:border-indigo-300'}`}
              >
                {m}
              </button>
            ))}
          </div>

          {error && <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

          <button
            onClick={handleCheckout}
            disabled={submitting || cart.length === 0 || !session}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? t('processing') : t('checkout', { total: total.toFixed(2) })}
          </button>

          {cart.length > 0 && (
            <button
              onClick={() => { setCart([]); focusBarcode(); }}
              className="w-full text-sm text-gray-400 hover:text-red-500 transition-colors"
            >
              {t('clearCart')}
            </button>
          )}
        </div>
      </div>

      {receipt && <Receipt sale={receipt} onClose={() => { setReceipt(null); focusBarcode(); }} />}
    </div>
  );
}
