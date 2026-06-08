import { useTranslation } from 'react-i18next';
import { useLanguageStore } from '../store/language';
import type { SupportedLanguage } from '../i18n';

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const toggle = () => {
    const next: SupportedLanguage = i18n.language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
  };

  const isAr = i18n.language === 'ar';

  return (
    <button
      onClick={toggle}
      title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
      className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-semibold text-gray-600 transition-colors hover:border-indigo-300 hover:text-indigo-600"
    >
      <span className="text-base leading-none">{isAr ? '🇺🇸' : '🇸🇦'}</span>
      <span>{isAr ? 'EN' : 'ع'}</span>
    </button>
  );
}
