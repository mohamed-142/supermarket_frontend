import { create } from 'zustand';
import i18n from '../i18n';
import type { SupportedLanguage } from '../i18n';

interface LanguageState {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
}

function applyDirection(lang: SupportedLanguage): void {
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', lang);
}

export const useLanguageStore = create<LanguageState>((set) => ({
  language: (localStorage.getItem('supermarket_lang') as SupportedLanguage) ?? 'en',
  setLanguage: (lang) => {
    void i18n.changeLanguage(lang);
    applyDirection(lang);
    set({ language: lang });
  },
}));

applyDirection(
  (localStorage.getItem('supermarket_lang') as SupportedLanguage) ?? 'en',
);
