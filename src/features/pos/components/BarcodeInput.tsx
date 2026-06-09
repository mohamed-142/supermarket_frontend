import { forwardRef, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { POS_SHORTCUTS } from '../posShortcuts';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

/**
 * Always-visible scanner input — the anchor of the keyboard-first workflow.
 * USB barcode scanners behave like fast keyboard typists followed by Enter,
 * so a plain controlled text input wired to onSubmit handles them natively.
 */
const BarcodeInput = forwardRef<HTMLInputElement, Props>(({ value, onChange, onSubmit, disabled, error }, ref) => {
  const { t } = useTranslation('pos');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === POS_SHORTCUTS.FOCUS_BARCODE && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('barcodeLabel')}</label>
      <div className="relative">
        <span className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-gray-400">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5h1.5v15h-1.5V4.5zm3 0h.75v15h-.75V4.5zm2.25 0h1.5v15h-1.5V4.5zm3 0h.75v15H12V4.5zm2.25 0h1.5v15h-1.5V4.5zm3 0h.75v15h-.75V4.5zm2.25 0h1.5v15h-1.5V4.5z" />
          </svg>
        </span>
        <input
          ref={setRefs}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('barcodePlaceholder')}
          disabled={disabled}
          className="w-full ps-10 pe-10 py-3 border border-gray-200 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-mono tracking-wider disabled:bg-gray-50 placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-gray-400 transition-colors"
          autoComplete="off"
        />
        {disabled ? (
          <span className="absolute inset-y-0 end-0 flex items-center pe-3 pointer-events-none">
            <svg className="animate-spin w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          </span>
        ) : (
          <kbd className="absolute end-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-gray-500">
            {POS_SHORTCUTS.FOCUS_BARCODE}
          </kbd>
        )}
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{error}</p>
      )}
    </form>
  );
});

BarcodeInput.displayName = 'BarcodeInput';

export default BarcodeInput;
