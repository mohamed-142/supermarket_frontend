import { useTranslation } from 'react-i18next';
import type { CartItem } from '../../../types';
import { formatCurrency } from '../../../utils/currency';

interface Props {
  items: CartItem[];
  selectedIndex: number;
  onSelectRow: (index: number) => void;
}

/**
 * Read-only cart grid — quantity/discount/removal happen exclusively through
 * keyboard shortcuts (F4/Delete) per the keyboard-first workflow.
 * Column order: # | Barcode | Product | Qty | Unit Price | Line Total
 */
export default function CartGrid({ items, selectedIndex, onSelectRow }: Props) {
  const { t } = useTranslation('pos');

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col rounded-xl border border-dashed border-gray-200 overflow-hidden min-h-0 items-center justify-center text-gray-400 bg-white">
        <svg className="w-12 h-12 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
        <p className="text-sm font-medium text-gray-400">{t('emptyCart')}</p>
        <p className="text-xs text-gray-300 mt-0.5">{t('scanPrompt')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col rounded-xl border border-gray-200 overflow-hidden min-h-0 bg-white">
      <div className="overflow-y-auto flex-1">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200">
            <tr className="text-xs uppercase tracking-wide text-gray-400 font-semibold">
              <th className="ps-3 pe-2 py-2 text-center w-8">#</th>
              <th className="pe-3 py-2 text-start">{t('colBarcode')}</th>
              <th className="pe-3 py-2 text-start">{t('colProduct')}</th>
              <th className="pe-3 py-2 text-center w-14">{t('colQty')}</th>
              <th className="pe-3 py-2 text-end">{t('colUnitPrice')}</th>
              <th className="pe-3 py-2 text-end">{t('colLineTotal')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, index) => {
              const selected = index === selectedIndex;
              const lineTotal = Number(item.product.sellingPrice) * item.quantity;

              return (
                <tr
                  key={item.product.id}
                  onClick={() => onSelectRow(index)}
                  className={`cursor-pointer transition-colors ${
                    selected
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  {/* Line number */}
                  <td className={`ps-3 pe-2 py-2 text-center text-xs font-mono tabular-nums ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {index + 1}
                  </td>

                  {/* Barcode */}
                  <td className={`pe-3 py-2 font-mono text-xs ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {item.product.barcode ?? '—'}
                  </td>

                  {/* Product name + SKU */}
                  <td className="pe-3 py-2">
                    <p className={`font-medium leading-tight ${selected ? 'text-white' : 'text-gray-900'}`}>
                      {item.product.name}
                    </p>
                    <p className={`text-xs font-mono mt-0.5 ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                      {item.product.sku}
                    </p>
                  </td>

                  {/* Quantity badge */}
                  <td className="pe-3 py-2 text-center">
                    <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${
                      selected ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-900'
                    }`}>
                      {item.quantity}
                    </span>
                  </td>

                  {/* Unit price */}
                  <td className={`pe-3 py-2 text-end text-xs tabular-nums ${selected ? 'text-indigo-100' : 'text-gray-600'}`}>
                    {formatCurrency(item.product.sellingPrice)}
                  </td>

                  {/* Line total */}
                  <td className={`pe-3 py-2 text-end font-semibold tabular-nums ${selected ? 'text-white' : 'text-gray-900'}`}>
                    {formatCurrency(lineTotal)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Item count footer */}
      <div className="border-t border-gray-100 bg-gray-50 px-3 py-1.5 flex items-center justify-between">
        <span className="text-xs text-gray-400 tabular-nums">
          {t('itemsInCart', { count: items.length })}
        </span>
        <span className="text-xs text-gray-400">
          ↑ ↓ · F4 · Del
        </span>
      </div>
    </div>
  );
}
