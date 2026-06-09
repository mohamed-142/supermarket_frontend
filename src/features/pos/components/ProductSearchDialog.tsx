import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../components/Modal';
import * as productsApi from '../../../api/products';
import type { ProductResponse } from '../../../types';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { POS_SHORTCUTS } from '../posShortcuts';

interface Props {
  onSelect: (product: ProductResponse) => void;
  onClose: () => void;
}

/**
 * Opened by F3 — the keyboard-only escape hatch for products without (or with
 * unreadable) barcodes. Searches by name, SKU or barcode; Up/Down navigate,
 * Enter selects, Esc closes. The catalog is fetched once and filtered
 * client-side since there's no dedicated search endpoint.
 */
export default function ProductSearchDialog({ onSelect, onClose }: Props) {
  const { t } = useTranslation('pos');
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [highlighted, setHighlighted] = useState(0);
  const [trackedQuery, setTrackedQuery] = useState(query);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    productsApi.getAll()
      .then((res) => setProducts(res.data.data.filter((p) => p.isActive)))
      .finally(() => setLoading(false));
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 20);
    return products
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.barcode ?? '').toLowerCase().includes(q))
      .slice(0, 20);
  }, [products, query]);

  if (query !== trackedQuery) {
    setTrackedQuery(query);
    setHighlighted(0);
  }

  const select = (product: ProductResponse | undefined) => {
    if (product) onSelect(product);
  };

  useKeyboardShortcuts('product-search-dialog', {
    [POS_SHORTCUTS.NAV_DOWN]: { handler: () => setHighlighted((i) => Math.min(results.length - 1, i + 1)) },
    [POS_SHORTCUTS.NAV_UP]: { handler: () => setHighlighted((i) => Math.max(0, i - 1)) },
    [POS_SHORTCUTS.CONFIRM]: { handler: () => select(results[highlighted]) },
    [POS_SHORTCUTS.CLOSE]: { handler: onClose },
  });

  return (
    <Modal title={t('productSearchTitle')} onClose={onClose} size="lg">
      <div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('productSearchPlaceholder')}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 outline-none"
          autoComplete="off"
        />

        <div className="mt-3 max-h-80 overflow-y-auto divide-y divide-gray-100 border border-gray-100 rounded-lg">
          {loading ? (
            <p className="p-4 text-base text-gray-400 text-center">{t('loading')}</p>
          ) : results.length === 0 ? (
            <p className="p-4 text-base text-gray-400 text-center">{t('noProductsFound')}</p>
          ) : (
            results.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => select(product)}
                onMouseEnter={() => setHighlighted(index)}
                className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-start transition-colors ${index === highlighted ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
              >
                <div className="min-w-0">
                  <p className="text-base font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-sm text-gray-400 font-mono">
                    {product.sku}{product.barcode ? ` · ${product.barcode}` : ''}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className="text-base font-semibold text-indigo-600">{formatCurrency(product.sellingPrice)}</p>
                  <p className="text-sm text-gray-400">{localizeDigits(t('inStock', { count: product.stockQuantity }))}</p>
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
