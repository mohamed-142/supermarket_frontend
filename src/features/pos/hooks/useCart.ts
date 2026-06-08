import { useCallback, useState } from 'react';
import type { CartItem, ProductResponse } from '../../../types';

export interface HeldSale {
  id: number;
  heldAt: string;
  items: CartItem[];
  discount: number;
}

export type AddResult = 'added' | 'incremented' | 'inactive' | 'insufficient-stock';

let heldSaleSeq = 1;

/**
 * Owns all cart state for the POS screen: line items, the keyboard-selected
 * row (for UP/DOWN/F3/Delete), and an in-memory held-sales stack (F6).
 * There is no backend "hold sale" endpoint — holds are session-local.
 */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);

  const addByProduct = useCallback((product: ProductResponse): AddResult => {
    if (!product.isActive) return 'inactive';

    let result: AddResult = 'added';
    setItems((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      const currentQty = existing?.quantity ?? 0;
      if (currentQty >= product.stockQuantity || product.stockQuantity < 1) {
        result = 'insufficient-stock';
        return prev;
      }
      result = existing ? 'incremented' : 'added';
      if (existing) {
        return prev.map((c) => (c.product.id === product.id ? { ...c, quantity: c.quantity + 1 } : c));
      }
      return [...prev, { product, quantity: 1 }];
    });
    return result;
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((c) => c.product.id !== productId);
      return prev.map((c) => {
        if (c.product.id !== productId) return c;
        const capped = Math.min(quantity, c.product.stockQuantity);
        return { ...c, quantity: capped };
      });
    });
  }, []);

  const removeAt = useCallback((index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    setSelectedIndex(-1);
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setSelectedIndex(-1);
  }, []);

  const moveSelection = useCallback((delta: number) => {
    setItems((prevItems) => {
      setSelectedIndex((prev) => {
        if (prevItems.length === 0) return -1;
        const next = prev < 0 ? 0 : prev + delta;
        return Math.max(0, Math.min(prevItems.length - 1, next));
      });
      return prevItems;
    });
  }, []);

  const holdCurrent = useCallback((discount: number) => {
    if (items.length === 0) return false;
    setHeldSales((prev) => [...prev, { id: heldSaleSeq++, heldAt: new Date().toISOString(), items, discount }]);
    setItems([]);
    setSelectedIndex(-1);
    return true;
  }, [items]);

  const resumeHeld = useCallback((heldId: number): HeldSale | null => {
    let resumed: HeldSale | null = null;
    setHeldSales((prev) => {
      resumed = prev.find((h) => h.id === heldId) ?? null;
      return prev.filter((h) => h.id !== heldId);
    });
    if (resumed) {
      setItems(resumed.items);
      setSelectedIndex(-1);
    }
    return resumed;
  }, []);

  return {
    items,
    selectedIndex,
    setSelectedIndex,
    heldSales,
    addByProduct,
    setQuantity,
    removeAt,
    clear,
    moveSelection,
    holdCurrent,
    resumeHeld,
  };
}
