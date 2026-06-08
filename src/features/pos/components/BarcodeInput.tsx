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
      <label className="block text-base font-medium text-gray-700 mb-1">{t('barcodeLabel')}</label>
      <input
        ref={setRefs}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t('barcodePlaceholder')}
        disabled={disabled}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono tracking-wider disabled:bg-gray-50 placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-gray-400"
        autoComplete="off"
      />
      {error && (
        <p className="mt-2 text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}
    </form>
  );
});

BarcodeInput.displayName = 'BarcodeInput';

export default BarcodeInput;
