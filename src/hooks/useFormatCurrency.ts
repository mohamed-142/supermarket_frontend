import { useLanguageStore } from '../store/language';
import { formatCurrency, localizeDigits } from '../utils/currency';

export function useFormatCurrency() {
  const { language } = useLanguageStore();
  return {
    formatCurrency: (value: number | string) => formatCurrency(value, language),
    localizeDigits: (text: string) => localizeDigits(text, language),
    language,
  };
}
