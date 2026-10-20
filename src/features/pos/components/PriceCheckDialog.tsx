import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as productsApi from '../../../api/products';
import type { ProductResponse } from '../../../types';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { useFormatQuantity } from '../../../hooks/useFormatQuantity';
import { useLocalizedName } from '../../../hooks/useLocalizedName';
import { useApiError } from '../../../hooks/useApiError';
import Modal from '../../../components/Modal';

interface Props {
  onClose: () => void;
}

/**
 * Opened by F11 — lets the cashier scan/enter a barcode to inquire a
 * product's name and price without adding it to the cart. Stays open after
 * each lookup so multiple items can be checked in a row.
 */
export default function PriceCheckDialog({ onClose }: Props) {
  const { t } = useTranslation('pos');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatQuantity } = useFormatQuantity();
  const { formatCurrency } = useFormatCurrency();
  const [value, setValue] = useState('');
  const [result, setResult] = useState<ProductResponse | null>(null);
  const [error, setError] = useState('');
  const loadingRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || loadingRef.current) return;
    loadingRef.current = true;
    setError('');
    setResult(null);
    try {
      const res = await productsApi.getByBarcode(trimmed);
      setResult(res.data.data);
    } catch (err) {
      setError(apiError(err));
    } finally {
      loadingRef.current = false;
      setValue('');
      inputRef.current?.focus();
    }
  };

  return (
    <Modal title={t('priceCheckTitle')} onClose={onClose} size="sm">
      <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-4">
        <div>
          <label className="block text-base font-medium text-gray-700 mb-1">{t('barcodeLabel')}</label>
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(''); }}
            onBlur={() => setTimeout(() => inputRef.current?.focus(), 0)}
            placeholder={t('barcodePlaceholder')}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono tracking-wider placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-gray-400"
            autoComplete="off"
          />
          {error && (
            <p className="mt-2 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
          )}
        </div>

        {result && (
          <div className="text-center bg-indigo-50 rounded-lg p-5">
            <p className="text-lg font-semibold text-gray-900">{localizedName(result.nameAr, result.nameEn)}</p>
            <p className="mt-2 text-2xl font-bold text-indigo-600">{formatCurrency(result.sellingPrice)}</p>
            <p className="mt-2 text-sm text-gray-500">{t('inStock', { count: Number(result.stockQuantity), formatted: formatQuantity(result.stockQuantity, result.unitOfMeasure) })}</p>
          </div>
        )}

        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="px-4 py-2 text-base font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            {t('close')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
