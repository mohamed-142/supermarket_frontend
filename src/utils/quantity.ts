import type { UnitOfMeasure } from '../types';

/** Units sold in fractions (e.g. 0.750 kg). Mirrors the backend's UnitOfMeasure.isFractional(). */
export type FractionalUnit = 'KILOGRAM' | 'GRAM' | 'LITER' | 'MILLILITER';

const FRACTIONAL_UNITS: ReadonlySet<UnitOfMeasure> = new Set<FractionalUnit>(['KILOGRAM', 'GRAM', 'LITER', 'MILLILITER']);

export const QUANTITY_DECIMALS = 3;

export function isFractionalUnit(unit: UnitOfMeasure): unit is FractionalUnit {
  return FRACTIONAL_UNITS.has(unit);
}

/** Rounds half-up to `decimals` places, compensating for binary floating-point error (1.005 -> 1.01). */
function roundHalfUp(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function roundQuantity(quantity: number): number {
  return roundHalfUp(quantity, QUANTITY_DECIMALS);
}

/** Same rule as the backend: each line is rounded half-up to 2 decimals on its own. */
export function lineTotal(unitPrice: number, quantity: number): number {
  return roundHalfUp(unitPrice * quantity, 2);
}

/** Subtotal = sum of the rounded line totals, exactly as printed on the receipt. */
export function cartSubtotal(items: ReadonlyArray<{ product: { sellingPrice: number }; quantity: number }>): number {
  return roundHalfUp(items.reduce((sum, c) => sum + lineTotal(Number(c.product.sellingPrice), c.quantity), 0), 2);
}

/** True if `quantity` is valid for the unit: positive, at most 3 decimals, and whole unless fractional. */
export function isValidQuantity(quantity: number, unit: UnitOfMeasure): boolean {
  if (!Number.isFinite(quantity) || quantity <= 0) return false;
  if (roundQuantity(quantity) !== quantity) return false;
  return isFractionalUnit(unit) || Number.isInteger(quantity);
}

/** "0.750" for fractional units, "3" otherwise. */
export function formatQuantityNumber(quantity: number, unit: UnitOfMeasure): string {
  return isFractionalUnit(unit) ? Number(quantity).toFixed(QUANTITY_DECIMALS) : String(quantity);
}
