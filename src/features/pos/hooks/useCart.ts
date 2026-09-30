import { useCallback, useState } from 'react';
import type { CartItem, ProductResponse } from '../../../types';
import { roundQuantity } from '../../../utils/quantity';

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
 * row (for UP/DOWN/F4/Delete), and an in-memory held-sales stack (F6).
 * There is no backend "hold sale" endpoint — holds are session-local.
 */
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [heldSales, setHeldSales] = useState<HeldSale[]>([]);

  /**
   * Adds `quantity` of a product (1 by default; a scale label carries its own weight).
   * Adding a product already in the cart increases that line instead of adding a second one.
   */
  const addByProduct = useCallback((product: ProductResponse, quantity = 1, manualWeight = false): AddResult => {
    if (!product.isActive) return 'inactive';

    let result: AddResult = 'added';
    setItems((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      const newQty = roundQuantity((existing?.quantity ?? 0) + quantity);
      if (newQty > Number(product.stockQuantity)) {
        result = 'insufficient-stock';
        return prev;
      }
      result = existing ? 'incremented' : 'added';
      if (existing) {
        return prev.map((c) => (c.product.id === product.id
          ? { ...c, quantity: newQty, manualWeight: c.manualWeight || manualWeight }
          : c));
      }
      return [...prev, { product, quantity: newQty, manualWeight }];
    });
    return result;
  }, []);

  /** Replaces a line's quantity (F4). Retyping a weighed line's quantity flags it as a typed weight. */
  const setQuantity = useCallback((productId: number, quantity: number, manualWeight = false) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((c) => c.product.id !== productId);
      return prev.map((c) => {
        if (c.product.id !== productId) return c;
        const capped = Math.min(roundQuantity(quantity), Number(c.product.stockQuantity));
        return { ...c, quantity: capped, manualWeight: c.manualWeight || manualWeight };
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
    const resumed = heldSales.find((h) => h.id === heldId) ?? null;
    if (resumed) {
      setHeldSales((prev) => prev.filter((h) => h.id !== heldId));
      setItems(resumed.items);
      setSelectedIndex(-1);
    }
    return resumed;
  }, [heldSales]);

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
