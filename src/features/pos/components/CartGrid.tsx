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
 * keyboard shortcuts (F4/Delete) per the keyboard-first workflow, so rows
 * carry no inline buttons. Clicking a row only moves keyboard selection.
 */
export default function CartGrid({ items, selectedIndex, onSelectRow }: Props) {
  const { t } = useTranslation('pos');

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col rounded-xl border border-gray-200 overflow-hidden min-h-0 items-center justify-center text-gray-400">
        <svg className="w-16 h-16 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M3 4h2l.4 2M7 4h10l1 5H6.4M7 13h10M9 17h.01M15 17h.01M3 4l1.5 8H18l1.5-8H3z" />
        </svg>
        <p className="text-base">{t('emptyCart')}</p>
        <p className="text-sm mt-1">{t('scanPrompt')}</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col rounded-xl border border-gray-200 overflow-hidden min-h-0">
      <div className="overflow-y-auto flex-1">
        <table className="w-full text-base">
          <thead className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200">
            <tr className="text-xs uppercase tracking-wide text-gray-400 font-semibold">
              <th className="ps-3 pe-3 py-2.5 text-start">{t('colProduct')}</th>
              <th className="pe-3 py-2.5 text-start">{t('colBarcode')}</th>
              <th className="pe-3 py-2.5 text-end">{t('colUnitPrice')}</th>
              <th className="pe-3 py-2.5 text-center">{t('colQty')}</th>
              <th className="pe-3 py-2.5 text-end">{t('colLineTotal')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((item, index) => {
              const selected = index === selectedIndex;
              return (
                <tr
                  key={item.product.id}
                  onClick={() => onSelectRow(index)}
                  className={`cursor-pointer transition-colors ${selected ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-200' : 'hover:bg-gray-50'}`}
                >
                  <td className="py-3 ps-3 pe-3">
                    <p className="font-medium text-gray-900">{item.product.name}</p>
                    <p className="text-xs text-gray-400 font-mono">{item.product.sku}</p>
                  </td>
                  <td className="py-3 pe-3 font-mono text-gray-500 text-sm">
                    {item.product.barcode ?? '—'}
                  </td>
                  <td className="py-3 pe-3 text-end text-gray-700">
                    {formatCurrency(item.product.sellingPrice)}
                  </td>
                  <td className="py-3 pe-3 text-center font-medium text-gray-900">
                    {item.quantity}
                  </td>
                  <td className="py-3 pe-3 text-end font-semibold text-indigo-600">
                    {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
