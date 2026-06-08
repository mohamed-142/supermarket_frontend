import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import type { CartItem } from '../../../types';

interface Props {
  item: CartItem;
  onConfirm: (quantity: number) => void;
  onClose: () => void;
}

/** Opened by F3 — lets the cashier retype a line's quantity without the mouse. */
export default function QuantityDialog({ item, onConfirm, onClose }: Props) {
  const { t } = useTranslation('pos');
  const [value, setValue] = useState(String(item.quantity));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(value, 10);
    if (!Number.isFinite(qty) || qty <= 0) return;
    onConfirm(Math.min(qty, item.product.stockQuantity));
  };

  return (
    <Modal title={t('editQuantityTitle', { name: item.product.name })} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-base font-medium text-gray-700 mb-1">{t('colQty')}</label>
          <input
            ref={inputRef}
            type="number"
            min="1"
            max={item.product.stockQuantity}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <p className="mt-1 text-sm text-gray-400">{t('availableStock', { count: item.product.stockQuantity })}</p>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            {t('cancel')}
          </button>
          <button type="submit" className="px-4 py-2 text-base font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">
            {t('confirm')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
