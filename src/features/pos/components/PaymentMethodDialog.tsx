import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { POS_SHORTCUTS } from '../posShortcuts';
import type { PaymentMethod } from '../../../types';

interface Props {
  onSelect: (method: PaymentMethod) => void;
  onClose: () => void;
}

/** Display order — Cash is always first and the default highlight. */
const PAYMENT_METHODS: PaymentMethod[] = ['CASH', 'CARD', 'INSTAPAY', 'WALLET'];

/** Opened by F9 — picks the payment method for the current sale; Cash is always pre-highlighted. */
export default function PaymentMethodDialog({ onSelect, onClose }: Props) {
  const { t } = useTranslation('pos');
  const [highlighted, setHighlighted] = useState(0);

  const choose = (index: number) => {
    const method = PAYMENT_METHODS[index];
    if (method) onSelect(method);
  };

  useKeyboardShortcuts('payment-method-dialog', {
    [POS_SHORTCUTS.NAV_DOWN]: { handler: () => setHighlighted((i) => Math.min(PAYMENT_METHODS.length - 1, i + 1)) },
    [POS_SHORTCUTS.NAV_UP]: { handler: () => setHighlighted((i) => Math.max(0, i - 1)) },
    [POS_SHORTCUTS.CONFIRM]: { handler: () => choose(highlighted) },
    [POS_SHORTCUTS.CLOSE]: { handler: onClose },
  });

  return (
    <Modal title={t('paymentMethod')} onClose={onClose} size="sm">
      <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
        {PAYMENT_METHODS.map((method, index) => (
          <button
            key={method}
            type="button"
            onClick={() => choose(index)}
            onMouseEnter={() => setHighlighted(index)}
            className={`w-full flex items-center gap-3 px-4 py-3 text-start transition-colors ${index === highlighted ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-base font-semibold text-indigo-600">
              {index + 1}
            </span>
            <span className="text-base font-medium text-gray-900">
              {({ CASH: t('paymentMethodCash'), CARD: t('paymentMethodCard'), WALLET: t('paymentMethodWallet'), INSTAPAY: t('paymentMethodInstapay') } as Record<string, string>)[method] ?? method}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-400">{t('paymentMethodHint')}</p>
    </Modal>
  );
}
