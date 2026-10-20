import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { useSessionStore } from '../store/session';
import { useFormatCurrency } from '../hooks/useFormatCurrency';
import { useFormatDate } from '../hooks/useFormatDate';
import LanguageToggle from './LanguageToggle';
import Modal from './Modal';
import { useEnumLabels } from '../hooks/useEnumLabels';
import * as sessionsApi from '../api/sessions';
import { useApiError } from '../hooks/useApiError';

export default function Layout() {
  const { t } = useTranslation('layout');
  const apiError = useApiError();
  const { t: ts } = useTranslation('sessions');
  const { roleName } = useEnumLabels();
  const { user, logout } = useAuthStore();
  const { formatCurrency, language } = useFormatCurrency();
  const { formatTime } = useFormatDate();
  const navigate = useNavigate();
  const isRTL = language === 'ar';

  const [sidebarOpen, setSidebarOpen] = useState(() => localStorage.getItem('sidebar_open') !== 'false');

  const activeSession = useSessionStore((s) => s.session);
  const fetchActive = useSessionStore((s) => s.fetchActive);
  const [modal, setModal] = useState<'open' | 'close' | null>(null);
  const [openingCash, setOpeningCash] = useState('0');
  const [closingCash, setClosingCash] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    localStorage.setItem('sidebar_open', String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => { void fetchActive(); }, [fetchActive]);

  const handleOpen = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await sessionsApi.openSession(parseFloat(openingCash));
      setModal(null);
      void fetchActive();
    } catch (err: unknown) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleClose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;
    if (closingCash.trim() === '') {
      setError(ts('closingCashRequired'));
      return;
    }
    setSaving(true);
    setError('');
    try {
      await sessionsApi.closeSession(activeSession.id, parseFloat(closingCash));
      setModal(null);
      void fetchActive();
    } catch (err: unknown) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  interface NavItem {
    to: string;
    label: string;
    icon: React.ReactNode;
    adminOnly?: boolean;
  }

  const navItems: NavItem[] = [
    {
      to: '/',
      label: t('dashboard'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      to: '/pos',
      label: t('pointOfSale'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      to: '/categories',
      label: t('categories'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      ),
    },
    {
      to: '/products',
      label: t('products'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      to: '/deliveries',
      label: t('deliveries'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0zM13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
        </svg>
      ),
    },
    {
      to: '/suppliers',
      label: t('suppliers'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      to: '/employees',
      label: t('employees'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
    {
      to: '/sessions',
      label: t('sessions'),
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      to: '/reports',
      label: t('reports'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      to: '/customers',
      label: t('customers'),
      adminOnly: true,
      icon: (
        <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  const visibleItems = navItems.filter((item) => !item.adminOnly || user?.role === 'ADMIN');

  // Chevron points inward (toward content) when open, outward when closed.
  // chevron-left (←) is default; rotate-180 when: LTR+closed or RTL+open
  const flipChevron = isRTL === sidebarOpen;

  return (
    <div className="flex h-screen bg-gray-50">

      {/* Sidebar wrapper — drives the width transition and hosts the floating toggle */}
      <div
        className={`no-print relative shrink-0 transition-all duration-300 ease-in-out ${sidebarOpen ? 'w-64' : 'w-16'}`}
      >
        <aside className="h-full bg-white border-e border-gray-200 flex flex-col overflow-hidden w-full">

          {/* Header */}
          <div className={`border-b border-gray-100 transition-all duration-300 ${sidebarOpen ? 'p-5 space-y-4' : 'p-3'}`}>
            <div className={`flex items-center gap-3 ${!sidebarOpen ? 'justify-center' : ''}`}>
              <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              {sidebarOpen && (
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 text-base truncate">{t('appName')}</p>
                  <p className="text-sm text-gray-500 truncate">{t('appSubtitle')}</p>
                </div>
              )}
            </div>
            {sidebarOpen && <LanguageToggle />}
          </div>

          {/* Navigation */}
          <nav className={`flex-1 overflow-y-auto space-y-1 transition-all duration-300 ${sidebarOpen ? 'p-4' : 'p-2'}`}>
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                title={!sidebarOpen ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-lg text-base transition-colors ${
                    sidebarOpen ? 'gap-3 px-3 py-2' : 'justify-center py-2.5'
                  } ${
                    isActive
                      ? 'bg-indigo-100 text-indigo-800 font-semibold'
                      : 'font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                {item.icon}
                {sidebarOpen && item.label}
              </NavLink>
            ))}
          </nav>

          {/* Bottom: user + session + actions */}
          <div className={`border-t border-gray-100 transition-all duration-300 ${sidebarOpen ? 'p-4 space-y-3' : 'p-3 space-y-2'}`}>

            {/* User avatar */}
            <div className={`flex items-center gap-3 ${sidebarOpen ? 'px-1' : 'justify-center'}`}>
              <div
                className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center shrink-0"
                title={!sidebarOpen ? user?.username : undefined}
              >
                <span className="text-sm font-semibold text-gray-600">
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              </div>
              {sidebarOpen && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{user?.username}</p>
                  <p className="text-xs text-gray-500">{user ? roleName(user.role) : null}</p>
                </div>
              )}
            </div>

            {/* Active session info — only visible when expanded */}
            {sidebarOpen && activeSession && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shrink-0" />
                  <span className="text-sm font-semibold text-green-800 truncate">{activeSession.employeeFullName}</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-green-500">{ts('openedAtLabel')}</p>
                    <p className="text-sm font-semibold text-green-800">{formatTime(activeSession.openedAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-green-500">{ts('openingCashLabel')}</p>
                    <p className="text-sm font-semibold text-green-800">{formatCurrency(activeSession.openingCash)}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Till button */}
            {!activeSession ? (
              <button
                onClick={() => { setOpeningCash('0'); setError(''); setModal('open'); }}
                className={`flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:scale-95 text-white font-semibold rounded-xl transition-all shadow-sm ${
                  sidebarOpen ? 'w-full px-4 py-2.5 text-sm' : 'w-10 h-10 mx-auto rounded-full'
                }`}
                title={!sidebarOpen ? ts('startTill') : undefined}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
                {sidebarOpen && ts('startTill')}
              </button>
            ) : (
              <button
                onClick={() => { setClosingCash(''); setError(''); setModal('close'); }}
                className={`flex items-center justify-center gap-2 bg-red-500 hover:bg-red-600 active:scale-95 text-white font-semibold rounded-xl transition-all shadow-sm ${
                  sidebarOpen ? 'w-full px-4 py-2.5 text-sm' : 'w-10 h-10 mx-auto rounded-full'
                }`}
                title={!sidebarOpen ? ts('closeTill') : undefined}
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                {sidebarOpen && ts('closeTill')}
              </button>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className={`flex items-center text-sm font-medium text-red-600 hover:bg-red-50 transition-colors rounded-lg ${
                sidebarOpen ? 'w-full gap-3 px-3 py-2' : 'justify-center w-10 h-10 mx-auto'
              }`}
              title={!sidebarOpen ? t('logout') : undefined}
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {sidebarOpen && t('logout')}
            </button>
          </div>
        </aside>

        {/* Floating toggle button — sits on the outer edge of the sidebar */}
        <button
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          className={`absolute top-7 z-50 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:bg-gray-50 transition-all duration-200 ${
            isRTL ? '-left-3' : '-right-3'
          }`}
        >
          {/* chevron-left (←); rotate-180 flips to chevron-right (→) */}
          <svg
            className={`w-3 h-3 text-gray-500 transition-transform duration-300 ${flipChevron ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Session modals */}
      {modal === 'open' && (
        <Modal title={ts('openSession')} onClose={() => setModal(null)} size="sm">
          <form onSubmit={handleOpen} className="space-y-4">
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{ts('fieldOpeningCash')} *</label>
              <input type="number" step="0.01" min="0" value={openingCash} onChange={(e) => setOpeningCash(e.target.value)} onFocus={(e) => e.target.select()} required autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-base text-gray-600">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? ts('opening') : ts('openSession')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'close' && activeSession && (
        <Modal title={ts('closeSession')} onClose={() => setModal(null)} size="sm">
          <form onSubmit={handleClose} noValidate className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-3 text-base space-y-1">
              <div className="flex justify-between"><span className="text-gray-500">{ts('openingCashLabel')}</span><span className="font-medium">{formatCurrency(activeSession.openingCash)}</span></div>
            </div>
            <div>
              <label className="block text-base font-medium text-gray-700 mb-1">{ts('fieldClosingCash')} *</label>
              <input type="number" step="0.01" min="0" value={closingCash} onChange={(e) => setClosingCash(e.target.value)} autoFocus className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0.00" />
            </div>
            {error && <p className="text-base text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-2 text-base text-gray-600">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-base font-medium rounded-lg disabled:opacity-60">
                {saving ? ts('closing') : ts('closeSession')}
              </button>
            </div>
          </form>
        </Modal>
      )}

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
