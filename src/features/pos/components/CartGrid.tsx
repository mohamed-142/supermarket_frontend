import { useTranslation } from 'react-i18next';
import type { CartItem } from '../../../types';
import { useFormatCurrency } from '../../../hooks/useFormatCurrency';
import { useFormatQuantity } from '../../../hooks/useFormatQuantity';
import { useLocalizedName } from '../../../hooks/useLocalizedName';
import { lineTotal as computeLineTotal } from '../../../utils/quantity';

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
  const localizedName = useLocalizedName();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatQuantity } = useFormatQuantity();

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col rounded-xl border-2 border-dashed border-gray-200 overflow-hidden min-h-0 items-center justify-center bg-white gap-0">
        {/* Barcode scanner icon — large and styled */}
        <div className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center mb-5">
          <svg className="w-10 h-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.25}
              d="M3 9V5a2 2 0 012-2h3M3 15v4a2 2 0 002 2h3m9-18h3a2 2 0 012 2v4m0 6v4a2 2 0 01-2 2h-3M8 7v10M12 7v10M16 7v10" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-600 mb-1">{t('readyToScan')}</h3>
        <p className="text-sm text-gray-400 text-center max-w-[220px] leading-relaxed mb-5">
          {t('scanPrompt')}
        </p>
        {/* F2 focus hint */}
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2">
          <kbd className="px-2 py-0.5 bg-white border border-gray-300 rounded text-sm font-mono font-bold text-indigo-700 shadow-sm">
            F2
          </kbd>
          <span className="text-sm text-gray-400">{t('shortcutFocusBarcode')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col rounded-xl border border-gray-200 overflow-hidden min-h-0 bg-white">
      <div className="overflow-y-auto flex-1">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200">
            <tr className="text-xs uppercase tracking-wide text-gray-500 font-semibold">
              <th className="ps-3 pe-2 py-2.5 text-center w-8">#</th>
              <th className="pe-3 py-2.5 text-start">{t('colBarcode')}</th>
              <th className="pe-3 py-2.5 text-start">{t('colProduct')}</th>
              <th className="pe-3 py-2.5 text-center w-14">{t('colQty')}</th>
              <th className="pe-3 py-2.5 text-end">{t('colUnitPrice')}</th>
              <th className="pe-3 py-2.5 text-end">{t('colLineTotal')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, index) => {
              const selected = index === selectedIndex;
              const lineTotal = computeLineTotal(Number(item.product.sellingPrice), item.quantity);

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
                  <td className={`ps-3 pe-2 py-2.5 text-center text-xs font-mono tabular-nums ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {localizeDigits(String(index + 1))}
                  </td>

                  {/* Barcode */}
                  <td className={`pe-3 py-2.5 font-mono text-xs ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {item.product.barcode ?? '—'}
                  </td>

                  {/* Product name + SKU */}
                  <td className="pe-3 py-2.5">
                    <p className={`text-sm font-semibold leading-tight ${selected ? 'text-white' : 'text-gray-900'}`}>
                      {localizedName(item.product.nameAr, item.product.nameEn)}
                    </p>
                    <p className={`text-xs font-mono mt-0.5 ${selected ? 'text-indigo-200' : 'text-gray-400'}`}>
                      {item.product.sku}
                    </p>
                  </td>

                  {/* Quantity badge */}
                  <td className="pe-3 py-2.5 text-center">
                    <span className={`inline-flex items-center justify-center min-w-8 h-8 px-2 rounded-full text-sm font-bold tabular-nums whitespace-nowrap ${
                      selected ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-900'
                    }`}>
                      {formatQuantity(item.quantity, item.product.unitOfMeasure)}
                    </span>
                    {item.manualWeight && (
                      <span className={`block mt-0.5 text-[10px] font-semibold uppercase ${selected ? 'text-amber-200' : 'text-amber-600'}`}>
                        {t('manualWeightBadge')}
                      </span>
                    )}
                  </td>

                  {/* Unit price */}
                  <td className={`pe-3 py-2.5 text-end text-sm tabular-nums ${selected ? 'text-indigo-100' : 'text-gray-600'}`}>
                    {formatCurrency(item.product.sellingPrice)}
                  </td>

                  {/* Line total */}
                  <td className={`pe-3 py-2.5 text-end text-sm font-semibold tabular-nums ${selected ? 'text-white' : 'text-gray-900'}`}>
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
