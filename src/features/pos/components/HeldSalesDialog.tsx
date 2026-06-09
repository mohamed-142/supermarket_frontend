import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { useFormatDate } from '../../../hooks/useFormatDate';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { POS_SHORTCUTS } from '../posShortcuts';
import type { HeldSale } from '../hooks/useCart';

interface Props {
  heldSales: HeldSale[];
  onResume: (id: number) => void;
  onClose: () => void;
}

function heldTotal(held: HeldSale): number {
  const subtotal = held.items.reduce((sum, c) => sum + Number(c.product.sellingPrice) * c.quantity, 0);
  return Math.max(0, subtotal - held.discount);
}

/** Opened by F6 when the cart is empty — resumes a previously held sale (in-memory only). */
export default function HeldSalesDialog({ heldSales, onResume, onClose }: Props) {
  const { t } = useTranslation('pos');
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatTime } = useFormatDate();
  const [highlighted, setHighlighted] = useState(0);
  const [trackedCount, setTrackedCount] = useState(heldSales.length);

  if (heldSales.length !== trackedCount) {
    setTrackedCount(heldSales.length);
    setHighlighted(0);
  }

  const resume = (index: number) => {
    const held = heldSales[index];
    if (held) onResume(held.id);
  };

  useKeyboardShortcuts('held-sales-dialog', {
    [POS_SHORTCUTS.NAV_DOWN]: { handler: () => setHighlighted((i) => Math.min(heldSales.length - 1, i + 1)) },
    [POS_SHORTCUTS.NAV_UP]: { handler: () => setHighlighted((i) => Math.max(0, i - 1)) },
    [POS_SHORTCUTS.CONFIRM]: { handler: () => resume(highlighted) },
    [POS_SHORTCUTS.CLOSE]: { handler: onClose },
  });

  return (
    <Modal title={t('heldSalesTitle')} onClose={onClose} size="md">
      {heldSales.length === 0 ? (
        <p className="text-center text-base text-gray-400 py-8">{t('noHeldSales')}</p>
      ) : (
        <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
          {heldSales.map((held, index) => (
            <button
              key={held.id}
              type="button"
              onClick={() => resume(index)}
              onMouseEnter={() => setHighlighted(index)}
              className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-start transition-colors ${index === highlighted ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-base font-semibold text-indigo-600">
                {localizeDigits(String(index + 1))}
              </span>
              <div className="flex-1">
                <p className="text-base font-medium text-gray-900">{t('heldSaleLabel', { id: held.id })}</p>
                <p className="text-base text-gray-500">{localizeDigits(t('heldSaleItems', { count: held.items.length }))} · {formatTime(held.heldAt)}</p>
              </div>
              <p className="text-base font-semibold text-indigo-600">{formatCurrency(heldTotal(held))}</p>
            </button>
          ))}
        </div>
      )}
      <p className="mt-3 text-sm text-gray-400">{t('heldSalesHint')}</p>
    </Modal>
  );
}
