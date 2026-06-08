import { useTranslation } from 'react-i18next';
import { useLanguageStore } from '../store/language';
import type { SupportedLanguage } from '../i18n';

export default function LanguageToggle() {
  const { i18n } = useTranslation();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  const isAr = i18n.language === 'ar';

  const select = (lang: SupportedLanguage) => {
    if (lang !== i18n.language) setLanguage(lang);
  };

  return (
    <div
      role="radiogroup"
      aria-label={isAr ? 'اللغة' : 'Language'}
      className="inline-flex items-center gap-1 rounded-full bg-gray-100 p-1 text-sm font-semibold"
    >
      <button
        type="button"
        role="radio"
        aria-checked={!isAr}
        onClick={() => select('en')}
        className={`rounded-full px-3 py-1.5 transition-colors ${
          !isAr ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        English
      </button>
      <button
        type="button"
        role="radio"
        aria-checked={isAr}
        onClick={() => select('ar')}
        className={`rounded-full px-3 py-1.5 transition-colors ${
          isAr ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        العربية
      </button>
    </div>
  );
}
