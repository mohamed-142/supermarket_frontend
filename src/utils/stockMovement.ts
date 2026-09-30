import type { StockAdjustmentType, StockMovementType } from '../types';
import { roundQuantity } from './quantity';

/** Mirrors the backend's StockMovementType.isIncoming(). */
const INCOMING: ReadonlySet<StockMovementType> = new Set<StockMovementType>([
  'OPENING_BALANCE', 'RECEIVE', 'RETURN', 'ADJUSTMENT_IN',
]);

export const ADJUSTMENT_TYPES: readonly StockAdjustmentType[] = ['ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'DAMAGE', 'EXPIRED'];

export function isIncoming(type: StockMovementType): boolean {
  return INCOMING.has(type);
}

/** The stock a movement would leave, to 3 decimals; negative means there is not enough stock for it. */
export function previewStockAfter(currentStock: number, type: StockMovementType, quantity: number): number {
  return roundQuantity(isIncoming(type) ? currentStock + quantity : currentStock - quantity);
}
