import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/auth';
import { useSessionStore } from '../store/session';
import * as productsApi from '../api/products';
import * as categoriesApi from '../api/categories';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import ErrorBanner from '../components/ErrorBanner';
import { useApiError } from '../hooks/useApiError';

export default function Dashboard() {
  const { t } = useTranslation('dashboard');
  const apiError = useApiError();
  const { formatCurrency, localizeDigits } = useFormatCurrency();
  const { formatTime } = useFormatDate();
  const user = useAuthStore((s) => s.user);
  const activeSession = useSessionStore((s) => s.session);
  const [productCount, setProductCount] = useState(0);
  const [categoryCount, setCategoryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productsApi.getAll(),
          categoriesApi.getAll(),
        ]);
        setProductCount(prodRes.data.data.meta.totalElements);
        setCategoryCount(catRes.data.data.meta.totalElements);
      } catch (err) {
        setLoadError(apiError(err));
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [apiError]);

  const stats = [
    {
      label: t('products'),
      value: localizeDigits(String(productCount)),
      color: 'bg-blue-500',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      label: t('categories'),
      value: localizeDigits(String(categoryCount)),
      color: 'bg-purple-500',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
    },
    {
      label: t('sessionStatus'),
      value: activeSession ? t('active') : t('noSession'),
      color: activeSession ? 'bg-green-500' : 'bg-gray-400',
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          {t('welcome')} {user?.username}
        </h1>
        <p className="text-gray-500 mt-1">{t('subtitle')}</p>
      </div>

      {loadError && <ErrorBanner message={loadError} onRetry={() => window.location.reload()} />}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center gap-4">
              <div className={`${stat.color} p-3 rounded-xl text-white shrink-0`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-base text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSession && (
        <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
          <h2 className="text-base font-semibold text-green-800 mb-2">{t('activeSession')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-base">
            <div>
              <p className="text-green-600">{t('openedAt')}</p>
              <p className="font-medium text-green-900">{formatTime(activeSession.openedAt)}</p>
            </div>
            <div>
              <p className="text-green-600">{t('openingCash')}</p>
              <p className="font-medium text-green-900">{formatCurrency(activeSession.openingCash)}</p>
            </div>
            <div>
              <p className="text-green-600">{t('cashier')}</p>
              <p className="font-medium text-green-900">{activeSession.employeeUsername}</p>
            </div>
            <div>
              <p className="text-green-600">{t('sessionId')}</p>
              <p className="font-medium text-green-900">#{localizeDigits(String(activeSession.id))}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
