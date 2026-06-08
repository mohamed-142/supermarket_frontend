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
 * keyboard shortcuts (F3/Delete) per the keyboard-first workflow, so rows
 * carry no inline buttons. Clicking a row only moves keyboard selection.
 */
export default function CartGrid({ items, selectedIndex, onSelectRow }: Props) {
  const { t } = useTranslation('pos');

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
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
    <div className="flex-1 overflow-y-auto">
      <table className="w-full text-base">
        <thead>
          <tr className="text-sm text-gray-500 border-b border-gray-200">
            <th className="pb-2 text-start font-medium">{t('colProduct')}</th>
            <th className="pb-2 text-start font-medium">{t('colBarcode')}</th>
            <th className="pb-2 text-end font-medium">{t('colUnitPrice')}</th>
            <th className="pb-2 text-center font-medium">{t('colQty')}</th>
            <th className="pb-2 text-end font-medium">{t('colLineTotal')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((item, index) => {
            const selected = index === selectedIndex;
            return (
              <tr
                key={item.product.id}
                onClick={() => onSelectRow(index)}
                className={`cursor-pointer transition-colors ${selected ? 'bg-indigo-50 ring-1 ring-inset ring-indigo-300' : 'hover:bg-gray-50'}`}
              >
                <td className="py-2.5 ps-2 pe-3">
                  <p className="font-medium text-gray-900">{item.product.name}</p>
                  <p className="text-sm text-gray-400 font-mono">{item.product.sku}</p>
                </td>
                <td className="py-2.5 pe-3 font-mono text-gray-500 text-sm">
                  {item.product.barcode ?? '—'}
                </td>
                <td className="py-2.5 pe-3 text-end text-gray-700">
                  {formatCurrency(item.product.sellingPrice)}
                </td>
                <td className="py-2.5 pe-3 text-center font-medium text-gray-900">
                  {item.quantity}
                </td>
                <td className="py-2.5 pe-2 text-end font-semibold text-indigo-600">
                  {formatCurrency(Number(item.product.sellingPrice) * item.quantity)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
