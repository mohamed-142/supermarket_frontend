import type { ProductResponse, SupplierResponse } from '../types';
import { lineTotal, roundQuantity } from './quantity';

/** A line being entered on the Deliveries screen; quantity and cost stay text while they are typed. */
export interface DraftLine {
  product: ProductResponse;
  quantity: string;
  unitCost: string;
}

export const MAX_PHOTOS = 3;
export const MAX_PHOTO_MEGABYTES = 2;
const BYTES_PER_MEGABYTE = 1024 * 1024;
const PHOTO_TYPES: ReadonlySet<string> = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Adds a scanned or searched product. A product already on the delivery gets the quantity added to its line
 * (the server refuses a product on two lines); a new one starts at its current cost price.
 */
export function addToDraft(lines: DraftLine[], product: ProductResponse, quantity = 1): DraftLine[] {
  const index = lines.findIndex((line) => line.product.id === product.id);
  if (index === -1) {
    return [...lines, { product, quantity: String(quantity), unitCost: String(product.costPrice) }];
  }
  return lines.map((line, i) => i === index
    ? { ...line, quantity: String(roundQuantity((Number(line.quantity) || 0) + quantity)) }
    : line);
}

/** What the delivery costs, each line rounded to the piastre as the server does; unfinished lines count 0. */
export function draftTotal(lines: DraftLine[]): number {
  const total = lines.reduce((sum, line) => {
    const quantity = Number(line.quantity);
    const unitCost = Number(line.unitCost);
    return quantity > 0 && unitCost > 0 ? lineTotal(unitCost, quantity) + sum : sum;
  }, 0);
  return Math.round(total * 100) / 100;
}

/** Whether Save can be pressed; the server still checks every line and says what to fix. */
export function readyToSave(draft: { supplier: SupplierResponse | null; note: string; lines: DraftLine[] }): boolean {
  if (!draft.supplier || draft.lines.length === 0) return false;
  if (draft.supplier.isPlaceholder && !draft.note.trim()) return false;
  return draft.lines.every((line) => Number(line.quantity) > 0 && Number(line.unitCost) > 0);
}

export type PhotoProblem =
  | { kind: 'tooMany'; max: number }
  | { kind: 'notImage'; name: string }
  | { kind: 'tooLarge'; name: string; megabytes: number };

/**
 * Checks photos before they are attached, by the same rules as the server (which also checks the content).
 * Stops at the first problem; the photos before it are accepted.
 */
export function checkPhotos(alreadyAttached: number, files: File[]): { accepted: File[]; problem: PhotoProblem | null } {
  const accepted: File[] = [];
  for (const file of files) {
    if (alreadyAttached + accepted.length >= MAX_PHOTOS) {
      return { accepted, problem: { kind: 'tooMany', max: MAX_PHOTOS } };
    }
    if (!PHOTO_TYPES.has(file.type)) {
      return { accepted, problem: { kind: 'notImage', name: file.name } };
    }
    if (file.size > MAX_PHOTO_MEGABYTES * BYTES_PER_MEGABYTE) {
      const megabytes = Math.ceil((file.size / BYTES_PER_MEGABYTE) * 10) / 10;
      return { accepted, problem: { kind: 'tooLarge', name: file.name, megabytes } };
    }
    accepted.push(file);
  }
  return { accepted, problem: null };
}
