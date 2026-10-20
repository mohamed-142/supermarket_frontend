import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as suppliersApi from '../../api/suppliers';
import type { SupplierResponse } from '../../types';
import { useLocalizedName } from '../../hooks/useLocalizedName';
import { useApiError } from '../../hooks/useApiError';

interface Props {
  value: SupplierResponse | null;
  onChange: (supplier: SupplierResponse) => void;
  /** Leave a supplier out, e.g. the one a delivery is moved away from. */
  exclude?: (supplier: SupplierResponse) => boolean;
  autoFocus?: boolean;
}

/**
 * Searchable list of active suppliers. "New external supplier" is always offered first, for goods from someone
 * not saved yet.
 */
export default function SupplierPicker({ value, onChange, exclude, autoFocus }: Props) {
  const { t } = useTranslation('deliveries');
  const localizedName = useLocalizedName();
  const apiError = useApiError();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<SupplierResponse[]>([]);
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = (text: string) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      suppliersApi.getAll({ search: text || undefined, activeOnly: true, size: 20 })
        .then((res) => {
          const found = res.data.data.items.filter((s) => !exclude?.(s));
          // the built-in supplier first, then by name
          setOptions([...found.filter((s) => s.isPlaceholder), ...found.filter((s) => !s.isPlaceholder)]);
          setError('');
        })
        .catch((err) => setError(apiError(err)));
    }, 250);
  };

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const choose = (supplier: SupplierResponse) => {
    onChange(supplier);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        autoFocus={autoFocus}
        value={open ? query : value ? localizedName(value.nameAr, value.nameEn) : ''}
        placeholder={t('supplierSearch')}
        onFocus={() => { setOpen(true); search(query); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
      />
      {open && (
        <ul className="absolute z-20 mt-1 w-full max-h-64 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg">
          {error && <li className="px-3 py-2 text-base text-red-600">{error}</li>}
          {!error && options.length === 0 && <li className="px-3 py-2 text-base text-gray-500">{t('noSupplierMatch')}</li>}
          {options.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(s)}
                className={`w-full text-start px-3 py-2 hover:bg-indigo-50 ${s.isPlaceholder ? 'text-amber-700' : 'text-gray-900'}`}
              >
                <span className="font-medium">{localizedName(s.nameAr, s.nameEn)}</span>
                {(s.companyName || s.mobile) && (
                  <span className="ms-2 text-sm text-gray-500"><bdi>{[s.companyName, s.mobile].filter(Boolean).join(' · ')}</bdi></span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
