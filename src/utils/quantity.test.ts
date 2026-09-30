import { describe, expect, it } from 'vitest';
import { cartSubtotal, formatQuantityNumber, isValidQuantity, lineTotal, roundQuantity } from './quantity';

/** G1: the till must show the same totals the backend charges (BigDecimal, half-up, per line). */
describe('line totals', () => {
  it('rounds a weighed line half-up to cents: 0.755 kg at 12.99 = 9.80745 -> 9.81', () => {
    expect(lineTotal(12.99, 0.755)).toBe(9.81);
  });

  it('rounds an exact half up even when floating point lands just below it: 3.35 x 0.3 = 1.005 -> 1.01', () => {
    expect(lineTotal(3.35, 0.3)).toBe(1.01);
  });

  it('adds up lines after rounding each one, as printed on the receipt', () => {
    const banana = { product: { sellingPrice: 1.0 }, quantity: 0.335 }; // 0.335 -> 0.34

    expect(cartSubtotal([banana, banana])).toBe(0.68); // not 0.67 from rounding the 0.67 total
  });

  it('is zero for an empty cart', () => {
    expect(cartSubtotal([])).toBe(0);
  });
});

describe('quantities', () => {
  it('keeps at most 3 decimals (grams / millilitres)', () => {
    expect(roundQuantity(1.23456)).toBe(1.235);
  });

  it.each([
    [0.75, 'KILOGRAM', true],
    [0.001, 'GRAM', true],
    [2, 'PIECE', true],
    [1.5, 'PIECE', false],
    [0.0005, 'KILOGRAM', false],
    [0, 'KILOGRAM', false],
    [-1, 'PIECE', false],
    [Number.NaN, 'PIECE', false],
  ] as const)('%s %s valid: %s', (quantity, unit, valid) => {
    expect(isValidQuantity(quantity, unit)).toBe(valid);
  });

  it('shows weights with 3 decimals and counted items as whole numbers', () => {
    expect(formatQuantityNumber(0.75, 'KILOGRAM')).toBe('0.750');
    expect(formatQuantityNumber(3, 'PIECE')).toBe('3');
  });
});
