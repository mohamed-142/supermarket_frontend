import { useTranslation } from 'react-i18next';
import type { PageMeta } from '../types';
import { PAGE_SIZE_OPTIONS } from '../constants/pagination';

interface Props {
  meta: PageMeta;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  pageSizeOptions?: readonly number[];
}

export default function Pagination({
  meta,
  onPageChange,
  onSizeChange,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
}: Props) {
  const { t } = useTranslation('common');
  const { page, size, totalElements, totalPages } = meta;

  const from = totalElements === 0 ? 0 : page * size + 1;
  const to = Math.min((page + 1) * size, totalElements);

  const canPrev = page > 0;
  const canNext = page < totalPages - 1;

  const visiblePages = buildPageWindow(page, totalPages);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-gray-100 bg-white">
      {/* Left: record range */}
      <div className="flex items-center gap-3 text-sm text-gray-500">
        <span>
          {totalElements === 0
            ? t('pagination.noRecords', 'No records')
            : t('pagination.showing', {
                from,
                to,
                total: totalElements.toLocaleString(),
                defaultValue: `Showing {{from}}–{{to}} of {{total}}`,
              })}
        </span>
        <select
          value={size}
          onChange={(e) => { onSizeChange(Number(e.target.value)); }}
          className="border border-gray-300 rounded px-2 py-1 text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
          aria-label={t('pagination.rowsPerPage', 'Rows per page')}
        >
          {pageSizeOptions.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Right: page buttons */}
      <div className="flex items-center gap-1">
        <NavBtn onClick={() => onPageChange(0)} disabled={!canPrev} label={t('pagination.first', 'First')}>
          «
        </NavBtn>
        <NavBtn onClick={() => onPageChange(page - 1)} disabled={!canPrev} label={t('pagination.prev', 'Previous')}>
          ‹
        </NavBtn>

        {visiblePages.map((p, i) =>
          p === null ? (
            <span key={`ellipsis-${i}`} className="px-2 py-1 text-gray-400 select-none">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`min-w-[32px] px-2 py-1 rounded text-sm font-medium transition-colors ${
                p === page
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p + 1}
            </button>
          )
        )}

        <NavBtn onClick={() => onPageChange(page + 1)} disabled={!canNext} label={t('pagination.next', 'Next')}>
          ›
        </NavBtn>
        <NavBtn onClick={() => onPageChange(totalPages - 1)} disabled={!canNext} label={t('pagination.last', 'Last')}>
          »
        </NavBtn>
      </div>
    </div>
  );
}

function NavBtn({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="min-w-[32px] px-2 py-1 rounded text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}

function buildPageWindow(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const pages: (number | null)[] = [];
  const addRange = (start: number, end: number) => {
    for (let i = start; i <= end; i++) pages.push(i);
  };
  pages.push(0);
  if (current > 3) pages.push(null);
  const lo = Math.max(1, current - 1);
  const hi = Math.min(total - 2, current + 1);
  addRange(lo, hi);
  if (current < total - 4) pages.push(null);
  pages.push(total - 1);
  return pages;
}
