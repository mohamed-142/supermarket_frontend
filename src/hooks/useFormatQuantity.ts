import { useTranslation } from 'react-i18next';
import type { UnitOfMeasure } from '../types';
import { formatQuantityNumber } from '../utils/quantity';
import { useFormatCurrency } from './useFormatCurrency';

/** Translation keys of the unit suffix shown after fractional quantities. */
const UNIT_LABEL_KEYS: Partial<Record<UnitOfMeasure, 'unitKILOGRAM' | 'unitGRAM' | 'unitLITER' | 'unitMILLILITER'>> = {
  KILOGRAM: 'unitKILOGRAM',
  GRAM: 'unitGRAM',
  LITER: 'unitLITER',
  MILLILITER: 'unitMILLILITER',
};

/** Formats quantities for display: "0.750 kg" for weighed goods, "3" for items sold by the piece. */
export function useFormatQuantity() {
  const { t } = useTranslation('pos');
  const { localizeDigits } = useFormatCurrency();

  const formatQuantity = (quantity: number, unit: UnitOfMeasure): string => {
    const number = localizeDigits(formatQuantityNumber(Number(quantity), unit));
    const labelKey = UNIT_LABEL_KEYS[unit];
    return labelKey ? `${number} ${t(labelKey)}` : number;
  };

  return { formatQuantity };
}
