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
 * Always-visible, auto-focused scanner input — the anchor of the keyboard-first workflow.
 * USB barcode scanners behave like fast keyboard typists followed by Enter,
 * so a plain controlled text input wired to onSubmit handles them natively.
 */
const BarcodeInput = forwardRef<HTMLInputElement, Props>(({ value, onChange, onSubmit, disabled, error }, ref) => {
  const { t } = useTranslation('pos');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const setRefs = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === POS_SHORTCUTS.FOCUS_BARCODE && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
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
    <form onSubmit={handleSubmit} className="shrink-0">
      <div className="relative">
        {/* Barcode icon */}
        <span className="absolute inset-y-0 start-0 flex items-center ps-3.5 pointer-events-none text-gray-400">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M3.75 4.5h1.5v15h-1.5V4.5zm3 0h.75v15h-.75V4.5zm2.25 0h1.5v15h-1.5V4.5zm3 0h.75v15H12V4.5zm2.25 0h1.5v15h-1.5V4.5zm3 0h.75v15h-.75V4.5zm2.25 0h1.5v15h-1.5V4.5z" />
          </svg>
        </span>

        <input
          ref={setRefs}
          id="barcode-input"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t('barcodePlaceholder')}
          disabled={disabled}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className={`w-full ps-11 pe-20 py-3.5 border rounded-xl text-base font-mono tracking-widest outline-none transition-all disabled:bg-gray-50 placeholder:font-sans placeholder:tracking-normal placeholder:text-gray-400 ${
            error
              ? 'border-red-300 bg-red-50 focus:ring-2 focus:ring-red-400 focus:border-red-400'
              : 'border-gray-200 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500'
          }`}
        />

        {/* Right-side status */}
        <span className="absolute inset-y-0 end-0 flex items-center pe-3 gap-2">
          {disabled ? (
            <svg className="animate-spin w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          ) : (
            <kbd className="text-xs font-mono font-bold bg-gray-100 border border-gray-200 rounded px-1.5 py-0.5 text-gray-500">
              {POS_SHORTCUTS.FOCUS_BARCODE}
            </kbd>
          )}
        </span>
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </form>
  );
});

BarcodeInput.displayName = 'BarcodeInput';

export default BarcodeInput;
