import { describe, expect, it } from 'vitest';
import { ADJUSTMENT_TYPES, isIncoming, previewStockAfter } from './stockMovement';

/** G2: the dialogs preview the stock a movement leaves, with the same rules as the backend. */
describe('stock movements', () => {
  it('adds for goods coming in and subtracts for goods going out', () => {
    expect(['OPENING_BALANCE', 'RECEIVE', 'RETURN', 'ADJUSTMENT_IN'].every((type) => isIncoming(type as never))).toBe(true);
    expect(['SALE', 'DELIVERY_CANCELLED', 'ADJUSTMENT_OUT', 'DAMAGE', 'EXPIRED'].some((type) => isIncoming(type as never))).toBe(false);
  });

  it('offers only the four adjustments staff may enter by hand', () => {
    expect(ADJUSTMENT_TYPES).toEqual(['ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'DAMAGE', 'EXPIRED']);
  });

  it('previews the stock after: 10 + 24 received = 34, 10 - 4 damaged = 6', () => {
    expect(previewStockAfter(10, 'RECEIVE', 24)).toBe(34);
    expect(previewStockAfter(10, 'DAMAGE', 4)).toBe(6);
  });

  it('keeps weights exact to the gram: 1.25 kg + 2.5 kg = 3.75 kg, 0.1 + 0.2 = 0.3', () => {
    expect(previewStockAfter(1.25, 'RECEIVE', 2.5)).toBe(3.75);
    expect(previewStockAfter(0.1, 'ADJUSTMENT_IN', 0.2)).toBe(0.3);
  });

  it('shows a shortfall as a negative number, so the dialog can warn before saving', () => {
    expect(previewStockAfter(3, 'EXPIRED', 5)).toBe(-2);
  });
});
