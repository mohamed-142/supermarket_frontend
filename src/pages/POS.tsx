import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as productsApi from '../api/products';
import * as salesApi from '../api/sales';
import * as sessionsApi from '../api/sessions';
import type { CashierSessionResponse, PaymentMethod, ProductResponse, SaleResponse } from '../types';
import Receipt from '../components/Receipt';
import { useCart } from '../features/pos/hooks/useCart';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { POS_SHORTCUTS } from '../features/pos/posShortcuts';
import BarcodeInput from '../features/pos/components/BarcodeInput';
import CartGrid from '../features/pos/components/CartGrid';
import CheckoutPanel from '../features/pos/components/CheckoutPanel';
import ProductSearchDialog from '../features/pos/components/ProductSearchDialog';
import QuantityDialog from '../features/pos/components/QuantityDialog';
import DiscountDialog from '../features/pos/components/DiscountDialog';
import HeldSalesDialog from '../features/pos/components/HeldSalesDialog';
import PriceCheckDialog from '../features/pos/components/PriceCheckDialog';
import PaymentMethodDialog from '../features/pos/components/PaymentMethodDialog';
import ShortcutHintsBar from '../features/pos/components/ShortcutHintsBar';

type Dialog = 'search' | 'quantity' | 'discount' | 'held' | 'payment' | 'priceCheck' | null;

/**
 * Keyboard-first POS screen. The cashier never browses products — every flow
 * starts and ends at the barcode input. All cart mutation, navigation and
 * checkout actions are reachable through the global POS shortcut scope
 * (see posShortcuts.ts); the mouse is only needed for rare admin actions.
 */
export default function POS() {
  const { t } = useTranslation('pos');
  const [session, setSession] = useState<CashierSessionResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const [barcode, setBarcode] = useState('');
  const [barcodeError, setBarcodeError] = useState('');
  const [scanning, setScanning] = useState(false);

  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SaleResponse | null>(null);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog>(null);

  const barcodeRef = useRef<HTMLInputElement>(null);
  const cart = useCart();

  const refocusBarcode = useCallback(() => {
    setTimeout(() => barcodeRef.current?.focus(), 50);
  }, []);

  useEffect(() => {
    sessionsApi.getActive()
      .then((r) => setSession(r.data.data))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!loading) refocusBarcode();
  }, [loading, refocusBarcode]);

  const closeDialog = useCallback(() => {
    setDialog(null);
    refocusBarcode();
  }, [refocusBarcode]);

  // --- Adding products -----------------------------------------------------

  const addProduct = useCallback((product: ProductResponse) => {
    setBarcodeError('');
    const result = cart.addByProduct(product);
    if (result === 'inactive') {
      setError(t('productInactive'));
    } else if (result === 'insufficient-stock') {
      setError(t('insufficientStock', { name: product.name }));
    } else {
      setError('');
    }
    return result;
  }, [cart, t]);

  const handleBarcodeSubmit = async (value: string) => {
    setBarcodeError('');
    setScanning(true);
    try {
      const res = await productsApi.getByBarcode(value);
      addProduct(res.data.data);
    } catch {
      setBarcodeError(t('productNotFound'));
    } finally {
      setBarcode('');
      setScanning(false);
      refocusBarcode();
    }
  };

  const handleProductPicked = (product: ProductResponse) => {
    addProduct(product);
    setDialog(null);
    refocusBarcode();
  };

  // --- Totals ---------------------------------------------------------------

  const subtotal = cart.items.reduce((sum, c) => sum + Number(c.product.sellingPrice) * c.quantity, 0);
  const total = Math.max(0, subtotal - discount);

  // --- Checkout --------------------------------------------------------------

  const handleCheckout = useCallback(async () => {
    if (!session) { setError(t('noSessionError')); return; }
    if (cart.items.length === 0) { setError(t('emptyCartError')); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await salesApi.create({
        items: cart.items.map((c) => ({ productId: c.product.id, quantity: c.quantity })),
        discount,
        paymentMethod,
      });
      setReceipt(res.data.data);
      cart.clear();
      setDiscount(0);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? t('saleError'));
    } finally {
      setSubmitting(false);
      refocusBarcode();
    }
  }, [session, cart, discount, paymentMethod, t, refocusBarcode]);

  // --- Global keyboard shortcuts ---------------------------------------------

  const selectedItem = cart.selectedIndex >= 0 ? cart.items[cart.selectedIndex] : undefined;

  useKeyboardShortcuts('pos', {
    [POS_SHORTCUTS.PRODUCT_SEARCH]: { handler: () => setDialog('search') },
    [POS_SHORTCUTS.EDIT_QUANTITY]: { handler: () => { if (selectedItem) setDialog('quantity'); } },
    [POS_SHORTCUTS.DELETE_LINE]: { handler: () => { if (cart.selectedIndex >= 0) cart.removeAt(cart.selectedIndex); } },
    [POS_SHORTCUTS.APPLY_DISCOUNT]: { handler: () => setDialog('discount') },
    [POS_SHORTCUTS.HOLD_SALE]: {
      handler: () => {
        if (cart.items.length === 0) {
          setDialog('held');
        } else if (cart.holdCurrent(discount)) {
          setDiscount(0);
          setError('');
          refocusBarcode();
        }
      },
    },
    [POS_SHORTCUTS.PAYMENT_METHOD]: { handler: () => setDialog('payment') },
    [POS_SHORTCUTS.COMPLETE_SALE]: { handler: () => { void handleCheckout(); } },
    [POS_SHORTCUTS.PRICE_CHECK]: { handler: () => setDialog('priceCheck') },
    [POS_SHORTCUTS.NAV_UP]: { handler: () => cart.moveSelection(-1) },
    [POS_SHORTCUTS.NAV_DOWN]: { handler: () => cart.moveSelection(1) },
  }, dialog === null);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-1 overflow-hidden">
        {/* Center: scanner + cart */}
        <div className="flex-1 flex flex-col p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-xl font-bold text-gray-900">{t('title')}</h1>
            {session ? (
              <span className="inline-flex items-center gap-1.5 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                {t('sessionActive', { id: session.id })}
              </span>
            ) : (
              <span className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
                {t('noSession')}
              </span>
            )}
          </div>

          <BarcodeInput
            ref={barcodeRef}
            value={barcode}
            onChange={(v) => { setBarcode(v); setBarcodeError(''); }}
            onSubmit={handleBarcodeSubmit}
            disabled={scanning}
            error={barcodeError}
          />

          <CartGrid items={cart.items} selectedIndex={cart.selectedIndex} onSelectRow={cart.setSelectedIndex} />

          <div className="min-h-[2rem] mt-2 flex items-center">
            {selectedItem && (
              <p className="text-xs text-gray-400">
                {t('selectedLineHint', { name: selectedItem.product.name, qtyKey: POS_SHORTCUTS.EDIT_QUANTITY, removeKey: POS_SHORTCUTS.DELETE_LINE })}
              </p>
            )}
          </div>
        </div>

        <CheckoutPanel
          subtotal={subtotal}
          discount={discount}
          total={total}
          itemCount={cart.items.length}
          paymentMethod={paymentMethod}
          onOpenPaymentMethod={() => setDialog('payment')}
          heldCount={cart.heldSales.length}
          error={error}
          submitting={submitting}
          canCheckout={cart.items.length > 0 && !!session}
          onCheckout={() => { void handleCheckout(); }}
        />
      </div>

      <ShortcutHintsBar />

      {dialog === 'search' && (
        <ProductSearchDialog onSelect={handleProductPicked} onClose={closeDialog} />
      )}

      {dialog === 'quantity' && selectedItem && (
        <QuantityDialog
          item={selectedItem}
          onConfirm={(qty) => { cart.setQuantity(selectedItem.product.id, qty); closeDialog(); }}
          onClose={closeDialog}
        />
      )}

      {dialog === 'discount' && (
        <DiscountDialog
          current={discount}
          onConfirm={(amount) => { setDiscount(amount); closeDialog(); }}
          onClose={closeDialog}
        />
      )}

      {dialog === 'payment' && (
        <PaymentMethodDialog
          onSelect={(method) => { setPaymentMethod(method); closeDialog(); }}
          onClose={closeDialog}
        />
      )}

      {dialog === 'held' && (
        <HeldSalesDialog
          heldSales={cart.heldSales}
          onResume={(id) => {
            const resumed = cart.resumeHeld(id);
            if (resumed) setDiscount(resumed.discount);
            closeDialog();
          }}
          onClose={closeDialog}
        />
      )}

      {dialog === 'priceCheck' && (
        <PriceCheckDialog onClose={closeDialog} />
      )}

      {receipt && (
        <Receipt sale={receipt} onClose={() => { setReceipt(null); refocusBarcode(); }} />
      )}
    </div>
  );
}
