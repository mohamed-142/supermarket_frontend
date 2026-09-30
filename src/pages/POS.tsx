import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as productsApi from '../api/products';
import * as salesApi from '../api/sales';
import type { PaymentMethod, ProductResponse, SaleResponse } from '../types';
import { useSessionStore } from '../store/session';
import Receipt from '../components/Receipt';
import { useCart } from '../features/pos/hooks/useCart';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useLocalizedName } from '../hooks/useLocalizedName';
import { POS_SHORTCUTS } from '../features/pos/posShortcuts';
import BarcodeInput from '../features/pos/components/BarcodeInput';
import CartGrid from '../features/pos/components/CartGrid';
import CheckoutPanel from '../features/pos/components/CheckoutPanel';
import ProductSearchDialog from '../features/pos/components/ProductSearchDialog';
import QuantityDialog from '../features/pos/components/QuantityDialog';
import DiscountDialog from '../features/pos/components/DiscountDialog';
import HeldSalesDialog from '../features/pos/components/HeldSalesDialog';
import PriceCheckDialog from '../features/pos/components/PriceCheckDialog';
import ShortcutHintsBar from '../features/pos/components/ShortcutHintsBar';
import POSHeader from '../features/pos/components/POSHeader';
import NoSessionOverlay from '../features/pos/components/NoSessionOverlay';
import { cartSubtotal, isFractionalUnit } from '../utils/quantity';

type Dialog = 'search' | 'quantity' | 'weight' | 'discount' | 'held' | 'priceCheck' | null;

const PAYMENT_CYCLE: PaymentMethod[] = ['CASH', 'CARD', 'INSTAPAY', 'WALLET'];

export default function POS() {
  const { t } = useTranslation('pos');
  const localizedName = useLocalizedName();
  const session = useSessionStore((s) => s.session);
  const sessionLoading = useSessionStore((s) => s.loading);
  const fetchActive = useSessionStore((s) => s.fetchActive);

  const [barcode, setBarcode] = useState('');
  const [barcodeError, setBarcodeError] = useState('');
  const [scanning, setScanning] = useState(false);

  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [customerName, setCustomerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<SaleResponse | null>(null);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState<Dialog>(null);
  /** Weighed product added without a scale label, waiting for the cashier to type its weight. */
  const [weighing, setWeighing] = useState<ProductResponse | null>(null);

  const barcodeRef = useRef<HTMLInputElement>(null);
  const cart = useCart();

  useEffect(() => {
    if (!barcodeError) return;
    const id = setTimeout(() => setBarcodeError(''), 8000);
    return () => clearTimeout(id);
  }, [barcodeError]);

  const refocusBarcode = useCallback(() => {
    setTimeout(() => barcodeRef.current?.focus(), 50);
  }, []);

  useEffect(() => { void fetchActive(); }, [fetchActive]);

  useEffect(() => {
    if (!sessionLoading) refocusBarcode();
  }, [sessionLoading, refocusBarcode]);

  const closeDialog = useCallback(() => {
    setDialog(null);
    refocusBarcode();
  }, [refocusBarcode]);

  // --- Adding products -------------------------------------------------------

  const addProduct = useCallback((product: ProductResponse, quantity = 1, manualWeight = false) => {
    setBarcodeError('');
    const result = cart.addByProduct(product, quantity, manualWeight);
    if (result === 'inactive') {
      setError(t('productInactive'));
    } else if (result === 'insufficient-stock') {
      setError(t('insufficientStock', { name: localizedName(product.nameAr, product.nameEn) }));
    } else {
      setError('');
    }
    return result;
  }, [cart, t, localizedName]);

  /**
   * Weighed products without a scale label need their weight typed in; everything else adds 1.
   * Returns true when the weight dialog was opened, so callers leave focus on it.
   */
  const addOrAskWeight = useCallback((product: ProductResponse): boolean => {
    if (isFractionalUnit(product.unitOfMeasure) && product.isActive) {
      setWeighing(product);
      setDialog('weight');
      return true;
    }
    addProduct(product);
    return false;
  }, [addProduct]);

  const handleBarcodeSubmit = async (value: string) => {
    setBarcodeError('');
    setScanning(true);
    let askedWeight = false;
    try {
      const { product, quantity } = (await productsApi.scan(value)).data.data;
      if (quantity !== null) {
        addProduct(product, Number(quantity));
      } else {
        askedWeight = addOrAskWeight(product);
      }
    } catch (err: unknown) {
      const response = (err as { response?: { status?: number; data?: { message?: string } } })?.response;
      setBarcodeError(response?.status === 404 ? t('productNotFound') : response?.data?.message ?? t('scanError'));
    } finally {
      setBarcode('');
      setScanning(false);
      if (!askedWeight) refocusBarcode();
    }
  };

  const handleProductPicked = (product: ProductResponse) => {
    setDialog(null);
    if (!addOrAskWeight(product)) refocusBarcode();
  };

  // --- Totals ----------------------------------------------------------------

  const subtotal = cartSubtotal(cart.items);
  const total = Math.max(0, subtotal - discount);

  // --- Checkout --------------------------------------------------------------

  const handleCheckout = useCallback(async () => {
    if (!session) { setError(t('noSessionError')); return; }
    if (cart.items.length === 0) { setError(t('emptyCartError')); return; }
    setError('');
    setSubmitting(true);
    try {
      const res = await salesApi.create({
        items: cart.items.map((c) => ({ productId: c.product.id, quantity: c.quantity, manualWeight: !!c.manualWeight })),
        discount,
        paymentMethod,
      });
      setReceipt(res.data.data);
      cart.clear();
      setDiscount(0);
      setCustomerName('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? t('saleError'));
    } finally {
      setSubmitting(false);
      refocusBarcode();
    }
  }, [session, cart, discount, paymentMethod, t, refocusBarcode]);

  const cyclePaymentMethod = useCallback(() => {
    setPaymentMethod((current) => {
      const idx = PAYMENT_CYCLE.indexOf(current);
      return PAYMENT_CYCLE[(idx + 1) % PAYMENT_CYCLE.length]!;
    });
  }, []);

  // --- Global keyboard shortcuts ---------------------------------------------

  const selectedItem = cart.selectedIndex >= 0 ? cart.items[cart.selectedIndex] : undefined;

  useKeyboardShortcuts('pos', {
    [POS_SHORTCUTS.PRODUCT_SEARCH]:  { handler: () => setDialog('search') },
    [POS_SHORTCUTS.EDIT_QUANTITY]:   { handler: () => { if (selectedItem) setDialog('quantity'); } },
    [POS_SHORTCUTS.DELETE_LINE]:     { handler: () => { if (cart.selectedIndex >= 0) cart.removeAt(cart.selectedIndex); } },
    [POS_SHORTCUTS.APPLY_DISCOUNT]:  { handler: () => setDialog('discount') },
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
    [POS_SHORTCUTS.CUSTOMER_SEARCH]: {
      handler: () => {
        const el = document.getElementById('customer-input') as HTMLInputElement | null;
        el?.focus();
        el?.select();
      },
    },
    [POS_SHORTCUTS.PRICE_CHECK]:     { handler: () => setDialog('priceCheck') },
    [POS_SHORTCUTS.PAYMENT_METHOD]:  { handler: cyclePaymentMethod },
    [POS_SHORTCUTS.COMPLETE_SALE]:   { handler: () => { void handleCheckout(); } },
    [POS_SHORTCUTS.NAV_UP]:          { handler: () => cart.moveSelection(-1) },
    [POS_SHORTCUTS.NAV_DOWN]:        { handler: () => cart.moveSelection(1) },
  }, dialog === null);

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col h-full overflow-hidden">

      {/* Dark header bar — session info, clock, held counter */}
      <POSHeader session={session} heldCount={cart.heldSales.length} />

      {/* Main two-column layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">

        {/* Left: barcode input + cart */}
        <div className="flex-1 flex flex-col min-h-0 p-3 gap-2">
          <BarcodeInput
            ref={barcodeRef}
            value={barcode}
            onChange={(v) => { setBarcode(v); setBarcodeError(''); }}
            onSubmit={handleBarcodeSubmit}
            disabled={scanning}
            error={barcodeError}
          />

          <CartGrid
            items={cart.items}
            selectedIndex={cart.selectedIndex}
            onSelectRow={cart.setSelectedIndex}
          />
        </div>

        {/* Right: checkout panel */}
        <CheckoutPanel
          subtotal={subtotal}
          discount={discount}
          total={total}
          itemCount={cart.items.length}
          paymentMethod={paymentMethod}
          onPaymentMethodChange={setPaymentMethod}
          customerName={customerName}
          onCustomerNameChange={setCustomerName}
          heldCount={cart.heldSales.length}
          error={error}
          submitting={submitting}
          canCheckout={cart.items.length > 0 && !!session}
          onCheckout={() => { void handleCheckout(); }}
        />
      </div>

      {/* Compact shortcut reference strip */}
      <ShortcutHintsBar />

      {/* No-session blocking overlay */}
      {!session && <NoSessionOverlay />}

      {/* Dialogs */}
      {dialog === 'search' && (
        <ProductSearchDialog onSelect={handleProductPicked} onClose={closeDialog} />
      )}

      {dialog === 'quantity' && selectedItem && (
        <QuantityDialog
          product={selectedItem.product}
          initialQuantity={selectedItem.quantity}
          onConfirm={(qty) => {
            cart.setQuantity(selectedItem.product.id, qty, isFractionalUnit(selectedItem.product.unitOfMeasure));
            closeDialog();
          }}
          onClose={closeDialog}
        />
      )}

      {dialog === 'weight' && weighing && (
        <QuantityDialog
          product={weighing}
          title={t('enterWeightTitle', { name: localizedName(weighing.nameAr, weighing.nameEn) })}
          onConfirm={(qty) => { addProduct(weighing, qty, true); setWeighing(null); closeDialog(); }}
          onClose={() => { setWeighing(null); closeDialog(); }}
        />
      )}

      {dialog === 'discount' && (
        <DiscountDialog
          current={discount}
          onConfirm={(amount) => { setDiscount(amount); closeDialog(); }}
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
