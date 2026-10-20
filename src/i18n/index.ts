import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enLayout from './locales/en/layout.json';
import enDashboard from './locales/en/dashboard.json';
import enCategories from './locales/en/categories.json';
import enProducts from './locales/en/products.json';
import enEmployees from './locales/en/employees.json';
import enPos from './locales/en/pos.json';
import enSessions from './locales/en/sessions.json';
import enReports from './locales/en/reports.json';
import enCustomers from './locales/en/customers.json';
import enStock from './locales/en/stock.json';
import enSuppliers from './locales/en/suppliers.json';
import enDeliveries from './locales/en/deliveries.json';

import arCommon from './locales/ar/common.json';
import arAuth from './locales/ar/auth.json';
import arLayout from './locales/ar/layout.json';
import arDashboard from './locales/ar/dashboard.json';
import arCategories from './locales/ar/categories.json';
import arProducts from './locales/ar/products.json';
import arEmployees from './locales/ar/employees.json';
import arPos from './locales/ar/pos.json';
import arSessions from './locales/ar/sessions.json';
import arReports from './locales/ar/reports.json';
import arCustomers from './locales/ar/customers.json';
import arStock from './locales/ar/stock.json';
import arSuppliers from './locales/ar/suppliers.json';
import arDeliveries from './locales/ar/deliveries.json';

export const supportedLngs = ['en', 'ar'] as const;
export type SupportedLanguage = (typeof supportedLngs)[number];

const LANGUAGE_STORAGE_KEY = 'supermarket_lang';

/** The language chosen on the switcher last time; Arabic on a first visit. */
export function initialLanguage(): SupportedLanguage {
  try {
    return localStorage.getItem(LANGUAGE_STORAGE_KEY) === 'en' ? 'en' : 'ar';
  } catch {
    return 'ar';
  }
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    lng: initialLanguage(),
    defaultNS: 'common',
    fallbackLng: 'en',
    supportedLngs,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage'],
      caches: ['localStorage'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
    },
    resources: {
      en: {
        common: enCommon,
        auth: enAuth,
        layout: enLayout,
        dashboard: enDashboard,
        categories: enCategories,
        products: enProducts,
        employees: enEmployees,
        pos: enPos,
        sessions: enSessions,
        reports: enReports,
        customers: enCustomers,
        stock: enStock,
        suppliers: enSuppliers,
        deliveries: enDeliveries,
      },
      ar: {
        common: arCommon,
        auth: arAuth,
        layout: arLayout,
        dashboard: arDashboard,
        categories: arCategories,
        products: arProducts,
        employees: arEmployees,
        pos: arPos,
        sessions: arSessions,
        reports: arReports,
        customers: arCustomers,
        stock: arStock,
        suppliers: arSuppliers,
        deliveries: arDeliveries,
      },
    },
  });

export default i18n;
