import { useTranslation } from 'react-i18next';
import type { UnitOfMeasure } from '../types';
import { formatQuantityNumber, isFractionalUnit } from '../utils/quantity';
import { useFormatCurrency } from './useFormatCurrency';

/** Formats quantities for display: "0.750 kg" / "٠٫٧٥٠ كجم" for weighed goods, "3" for items sold by the piece. */
export function useFormatQuantity() {
  const { t } = useTranslation('common');
  const { localizeDigits } = useFormatCurrency();

  const formatQuantity = (quantity: number, unit: UnitOfMeasure): string => {
    const number = localizeDigits(formatQuantityNumber(Number(quantity), unit));
    return isFractionalUnit(unit) ? `${number} ${t(`unitsShort.${unit}` as const)}` : number;
  };

  return { formatQuantity };
}
