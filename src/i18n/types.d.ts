import type enCommon from './locales/en/common.json';
import type enAuth from './locales/en/auth.json';
import type enLayout from './locales/en/layout.json';
import type enDashboard from './locales/en/dashboard.json';
import type enCategories from './locales/en/categories.json';
import type enProducts from './locales/en/products.json';
import type enEmployees from './locales/en/employees.json';
import type enPos from './locales/en/pos.json';
import type enSessions from './locales/en/sessions.json';
import type enReports from './locales/en/reports.json';
import type enCustomers from './locales/en/customers.json';
import type enStock from './locales/en/stock.json';
import type enSuppliers from './locales/en/suppliers.json';
import type enDeliveries from './locales/en/deliveries.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: {
      common: typeof enCommon;
      auth: typeof enAuth;
      layout: typeof enLayout;
      dashboard: typeof enDashboard;
      categories: typeof enCategories;
      products: typeof enProducts;
      employees: typeof enEmployees;
      pos: typeof enPos;
      sessions: typeof enSessions;
      reports: typeof enReports;
      customers: typeof enCustomers;
      stock: typeof enStock;
      suppliers: typeof enSuppliers;
      deliveries: typeof enDeliveries;
    };
  }
}
