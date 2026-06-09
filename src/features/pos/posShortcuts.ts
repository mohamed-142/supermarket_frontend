/** Centralized shortcut key combos for the POS screen — single source of truth for bindings and hint UIs. */
export const POS_SHORTCUTS = {
  FOCUS_BARCODE: 'F2',
  PRODUCT_SEARCH: 'F3',
  EDIT_QUANTITY: 'F4',
  APPLY_DISCOUNT: 'F5',
  HOLD_SALE: 'F6',
  CUSTOMER_SEARCH: 'F7',
  PRICE_CHECK: 'F8',
  PAYMENT_METHOD: 'F11',
  COMPLETE_SALE: 'F12',
  DELETE_LINE: 'Delete',
  NAV_UP: 'ArrowUp',
  NAV_DOWN: 'ArrowDown',
  CONFIRM: 'Enter',
  CLOSE: 'Escape',
} as const;

import type enPos from '../../i18n/locales/en/pos.json';

export interface ShortcutHint {
  combo: string;
  labelKey: keyof typeof enPos;
}

/** Order matters — drives the bottom hint bar. */
export const POS_SHORTCUT_HINTS: ShortcutHint[] = [
  { combo: POS_SHORTCUTS.FOCUS_BARCODE,  labelKey: 'shortcutFocusBarcode' },
  { combo: POS_SHORTCUTS.PRODUCT_SEARCH, labelKey: 'shortcutSearch' },
  { combo: POS_SHORTCUTS.EDIT_QUANTITY,  labelKey: 'shortcutQty' },
  { combo: POS_SHORTCUTS.APPLY_DISCOUNT, labelKey: 'shortcutDiscount' },
  { combo: POS_SHORTCUTS.HOLD_SALE,      labelKey: 'shortcutHold' },
  { combo: POS_SHORTCUTS.CUSTOMER_SEARCH,labelKey: 'shortcutCustomer' },
  { combo: POS_SHORTCUTS.PRICE_CHECK,    labelKey: 'shortcutPriceCheck' },
  { combo: POS_SHORTCUTS.PAYMENT_METHOD, labelKey: 'shortcutPaymentMethod' },
  { combo: POS_SHORTCUTS.COMPLETE_SALE,  labelKey: 'shortcutComplete' },
  { combo: '↑ ↓',                        labelKey: 'shortcutNav' },
  { combo: POS_SHORTCUTS.DELETE_LINE,    labelKey: 'shortcutDelete' },
];
