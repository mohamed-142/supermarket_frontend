import { describe, expect, it } from 'vitest';
import { addToDraft, checkPhotos, draftTotal, readyToSave, type DraftLine } from './deliveryDraft';
import type { ProductResponse, SupplierResponse } from '../types';

const product = (id: number, costPrice = 2.5, unitOfMeasure: ProductResponse['unitOfMeasure'] = 'PIECE') =>
  ({ id, costPrice, unitOfMeasure, sku: `SKU-${id}` }) as ProductResponse;

const supplier = (isPlaceholder = false) => ({ id: 1, isPlaceholder, isActive: true }) as SupplierResponse;

const file = (name: string, type: string, size: number) => ({ name, type, size }) as File;

/** G2.5: the Deliveries screen builds a delivery line by line before saving it at once. */
describe('delivery draft', () => {
  it('adds a scanned product as a new line, its unit cost starting at the current cost price', () => {
    const lines = addToDraft([], product(7, 3.4));

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ quantity: '1', unitCost: '3.4' });
    expect(lines[0].product.id).toBe(7);
  });

  it('adds a product scanned again to its existing line instead of a second line', () => {
    let lines = addToDraft([], product(7));
    lines = addToDraft(lines, product(8));
    lines = addToDraft(lines, product(7));

    expect(lines.map((line) => line.product.id)).toEqual([7, 8]);
    expect(lines[0].quantity).toBe('2');
  });

  it('adds the weight printed on a scale label, to the gram', () => {
    let lines = addToDraft([], product(9, 60, 'KILOGRAM'), 1.25);
    lines = addToDraft(lines, product(9, 60, 'KILOGRAM'), 0.1);

    expect(lines[0].quantity).toBe('1.35');
  });

  it('keeps a quantity or cost typed by hand when the same product is scanned again', () => {
    const typed: DraftLine[] = [{ product: product(7), quantity: '10', unitCost: '2.95' }];

    expect(addToDraft(typed, product(7))[0]).toMatchObject({ quantity: '11', unitCost: '2.95' });
  });

  it('totals the delivery as the backend does: each line rounded to the piastre', () => {
    const lines: DraftLine[] = [
      { product: product(1), quantity: '24', unitCost: '3.40' },
      { product: product(2, 0, 'KILOGRAM'), quantity: '2.5', unitCost: '61.35' },
    ];

    // 81.60 + 153.375 -> 153.38
    expect(draftTotal(lines)).toBe(234.98);
  });

  it('counts unfinished lines as nothing in the total', () => {
    expect(draftTotal([{ product: product(1), quantity: '', unitCost: '3' }])).toBe(0);
  });
});

describe('ready to save', () => {
  const line: DraftLine = { product: product(1), quantity: '2', unitCost: '1.50' };

  it('needs a supplier and at least one complete line', () => {
    expect(readyToSave({ supplier: supplier(), note: '', lines: [line] })).toBe(true);
    expect(readyToSave({ supplier: null, note: '', lines: [line] })).toBe(false);
    expect(readyToSave({ supplier: supplier(), note: '', lines: [] })).toBe(false);
    expect(readyToSave({ supplier: supplier(), note: '', lines: [{ ...line, unitCost: '' }] })).toBe(false);
    expect(readyToSave({ supplier: supplier(), note: '', lines: [{ ...line, quantity: '0' }] })).toBe(false);
  });

  it('needs a note saying who delivered when the supplier is New external supplier', () => {
    expect(readyToSave({ supplier: supplier(true), note: '  ', lines: [line] })).toBe(false);
    expect(readyToSave({ supplier: supplier(true), note: 'Hassan 0100', lines: [line] })).toBe(true);
  });
});

describe('invoice photos', () => {
  it('accepts JPEG, PNG and WebP photos up to 2 MB, up to 3 per delivery', () => {
    const photos = [file('a.jpg', 'image/jpeg', 1000), file('b.png', 'image/png', 2 * 1024 * 1024)];

    expect(checkPhotos(1, photos)).toEqual({ accepted: photos, problem: null });
  });

  it('refuses a fourth photo, saying how many can be added', () => {
    const result = checkPhotos(2, [file('a.jpg', 'image/jpeg', 10), file('b.jpg', 'image/jpeg', 10)]);

    expect(result.accepted).toHaveLength(1);
    expect(result.problem).toEqual({ kind: 'tooMany', max: 3 });
  });

  it('refuses a file that is not a photo, naming it', () => {
    expect(checkPhotos(0, [file('invoice.pdf', 'application/pdf', 10)]))
      .toEqual({ accepted: [], problem: { kind: 'notImage', name: 'invoice.pdf' } });
  });

  it('refuses a photo over 2 MB, with its size rounded up', () => {
    expect(checkPhotos(0, [file('big.jpg', 'image/jpeg', 2_500_000)]))
      .toEqual({ accepted: [], problem: { kind: 'tooLarge', name: 'big.jpg', megabytes: 2.4 } });
  });
});
