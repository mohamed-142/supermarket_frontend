import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import * as productsApi from '../../../api/products';
import type { ProductResponse } from '../../../types';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { useFormatQuantity } from '../../../hooks/useFormatQuantity';
import { useLocalizedName } from '../../../hooks/useLocalizedName';
import { POS_SHORTCUTS } from '../posShortcuts';
import ErrorBanner from '../../../components/ErrorBanner';
import { useApiError } from '../../../hooks/useApiError';

interface Props {
  onSelect: (product: ProductResponse) => void;
  onClose: () => void;
}

export default function ProductSearchDialog({ onSelect, onClose }: Props) {
  const { t } = useTranslation('pos');
  const apiError = useApiError();
  const localizedName = useLocalizedName();
  const { formatQuantity } = useFormatQuantity();
  const { formatCurrency } = useFormatCurrency();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchProducts = useCallback((search: string) => {
    setLoading(true);
    setLoadError('');
    productsApi.getAll({ search: search || undefined, activeOnly: true, size: 25 })
      .then((res) => { setProducts(res.data.data.items); setHighlighted(0); })
      .catch((err) => setLoadError(apiError(err)))
      .finally(() => setLoading(false));
  }, [apiError]);

  useEffect(() => {
    inputRef.current?.focus();
    fetchProducts('');
  }, [fetchProducts]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchProducts(value), 350);
  };

  const select = (product: ProductResponse | undefined) => {
    if (product) onSelect(product);
  };

  useKeyboardShortcuts('product-search-dialog', {
    [POS_SHORTCUTS.NAV_DOWN]: { handler: () => setHighlighted((i) => Math.min(products.length - 1, i + 1)) },
    [POS_SHORTCUTS.NAV_UP]: { handler: () => setHighlighted((i) => Math.max(0, i - 1)) },
    [POS_SHORTCUTS.CONFIRM]: { handler: () => select(products[highlighted]) },
    [POS_SHORTCUTS.CLOSE]: { handler: onClose },
  });

  return (
    <Modal title={t('productSearchTitle')} onClose={onClose} size="lg">
      <div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder={t('productSearchPlaceholder')}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none"
          autoComplete="off"
        />

        <div className="mt-3 max-h-80 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-lg">
          {loading ? (
            <p className="p-4 text-base text-gray-400 text-center">{t('loading')}</p>
          ) : loadError ? (
            <div className="p-4"><ErrorBanner message={loadError} onRetry={() => fetchProducts(query)} /></div>
          ) : products.length === 0 ? (
            <p className="p-4 text-base text-gray-400 text-center">{t('noProductsFound')}</p>
          ) : (
            products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => select(product)}
                onMouseEnter={() => setHighlighted(index)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-start transition-colors ${index === highlighted ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
              >
                <div className="min-w-0">
                  <p className="text-base font-medium text-gray-900 truncate">{localizedName(product.nameAr, product.nameEn)}</p>
                  <p className="text-sm text-gray-400 font-mono">
                    {product.sku}{product.barcode ? ` · ${product.barcode}` : ''}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className="text-base font-semibold text-indigo-600">{formatCurrency(product.sellingPrice)}</p>
                  <p className="text-sm text-gray-400">{t('inStock', { count: Number(product.stockQuantity), formatted: formatQuantity(product.stockQuantity, product.unitOfMeasure) })}</p>
                </div>
              </button>
            ))
          )}
        </div>

        <p className="mt-3 text-sm text-gray-400">{t('searchHint')}</p>
      </div>
    </Modal>
  );
}
