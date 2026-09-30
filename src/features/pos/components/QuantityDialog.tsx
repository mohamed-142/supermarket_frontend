import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import type { ProductResponse } from '../../../types';
import { isFractionalUnit, isValidQuantity } from '../../../utils/quantity';
import { useFormatQuantity } from '../../../hooks/useFormatQuantity';
import { useLocalizedName } from '../../../hooks/useLocalizedName';

interface Props {
  product: ProductResponse;
  /** Current line quantity; omit when entering the weight for a product not yet in the cart. */
  initialQuantity?: number;
  title?: string;
  onConfirm: (quantity: number) => void;
  onClose: () => void;
}

/**
 * Opened by F4 to retype a line's quantity, and when a weighed product is added without a scale
 * label so the cashier types its weight. Decimals are accepted only for weight/volume units.
 */
export default function QuantityDialog({ product, initialQuantity, title, onConfirm, onClose }: Props) {
  const { t } = useTranslation('pos');
  const localizedName = useLocalizedName();
  const { formatQuantity } = useFormatQuantity();
  const [value, setValue] = useState(initialQuantity !== undefined ? String(initialQuantity) : '');
  const [invalid, setInvalid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fractional = isFractionalUnit(product.unitOfMeasure);
  const stock = Number(product.stockQuantity);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(value);
    if (!isValidQuantity(qty, product.unitOfMeasure)) {
      setInvalid(true);
      return;
    }
    onConfirm(Math.min(qty, stock));
  };

  return (
    <Modal title={title ?? t('editQuantityTitle', { name: localizedName(product.nameAr, product.nameEn) })} onClose={onClose} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-base font-medium text-gray-700 mb-1">{t('colQty')}</label>
          <input
            ref={inputRef}
            type="number"
            inputMode={fractional ? 'decimal' : 'numeric'}
            min={fractional ? '0.001' : '1'}
            step={fractional ? '0.001' : '1'}
            max={stock}
            value={value}
            onChange={(e) => { setValue(e.target.value); setInvalid(false); }}
            className={`w-full px-3 py-2 border rounded-lg text-base focus:ring-2 outline-none ${
              invalid ? 'border-red-300 focus:ring-red-400' : 'border-gray-300 focus:ring-indigo-500'
            }`}
          />
          {invalid && <p className="mt-1 text-sm text-red-600">{t('quantityInvalid')}</p>}
          <p className="mt-1 text-sm text-gray-400">
            {t('availableStock', { count: stock, formatted: formatQuantity(stock, product.unitOfMeasure) })}
          </p>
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
