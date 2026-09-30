import { useTranslation } from 'react-i18next';
import type { StockMovementType, UnitOfMeasure } from '../types';

/**
 * Display names, in the current language, for values the backend sends as codes.
 * Never render these codes directly (e.g. "KILOGRAM", "CASHIER") — always go through here.
 */
export function useEnumLabels() {
  const { t } = useTranslation('common');
  return {
    unitName: (unit: UnitOfMeasure) => t(`units.${unit}` as const),
    roleName: (role: 'ADMIN' | 'CASHIER') => t(`roles.${role}` as const),
    movementTypeName: (type: StockMovementType) => t(`stockMovementTypes.${type}` as const),
  };
}
