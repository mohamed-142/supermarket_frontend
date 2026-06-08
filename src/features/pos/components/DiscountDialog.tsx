import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';

interface Props {
  current: number;
  onConfirm: (discount: number) => void;
  onClose: () => void;
}

/** Opened by F5 — sets the whole-sale discount amount. */
export default function DiscountDialog({ current, onConfirm, onClose }: Props) {
  const { t } = useTranslation('pos');
  const [value, setValue] = useState(String(current));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(value);
    onConfirm(Number.isFinite(amount) && amount >= 0 ? amount : 0);
  };

  return (
    <Modal title={t('applyDiscountTitle')} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-base font-medium text-gray-700 mb-1">{t('discount')}</label>
          <input
            ref={inputRef}
            type="number"
            min="0"
            step="0.01"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none"
          />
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
