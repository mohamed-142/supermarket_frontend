import { create } from 'zustand';
import i18n, { initialLanguage } from '../i18n';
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
  language: initialLanguage(),
  setLanguage: (lang) => {
    void i18n.changeLanguage(lang);
    applyDirection(lang);
    set({ language: lang });
  },
}));

applyDirection(initialLanguage());
