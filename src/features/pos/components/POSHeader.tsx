import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { CashierSessionResponse } from '../../../types';

interface Props {
  session: CashierSessionResponse | null;
  heldCount: number;
}

export default function POSHeader({ session, heldCount }: Props) {
  const { t } = useTranslation('pos');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="h-11 shrink-0 bg-gray-900 flex items-center px-4 gap-5 border-b border-gray-800">

      {/* Brand mark */}
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-6 h-6 bg-indigo-500 rounded-md flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>
        <span className="text-sm font-bold text-white tracking-widest uppercase">POS</span>
      </div>

      <div className="w-px h-5 bg-gray-700 shrink-0" />

      {/* Session info */}
      <div className="flex-1 flex items-center gap-5 text-xs min-w-0">
        {session ? (
          <>
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
              <span className="text-gray-500 shrink-0">{t('sessionCashier')}</span>
              <span className="font-semibold text-white truncate">{session.employeeFullName}</span>
            </span>
            <span className="w-px h-3.5 bg-gray-700 shrink-0" />
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="text-gray-500">{t('sessionNumber')}</span>
              <span className="font-semibold text-white">#{session.id}</span>
            </span>
            <span className="w-px h-3.5 bg-gray-700 shrink-0" />
            <span className="flex items-center gap-1.5 shrink-0">
              <span className="text-gray-500">{t('sessionOpened')}</span>
              <span className="font-semibold text-white">
                {new Date(session.openedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </span>
          </>
        ) : (
          <span className="font-semibold text-red-400 text-xs">{t('noSession')}</span>
        )}
      </div>

      {/* Right: held counter + live clock */}
      <div className="flex items-center gap-4 shrink-0">
        {heldCount > 0 && (
          <span className="inline-flex items-center gap-1 bg-amber-400 text-amber-950 text-xs font-bold px-2.5 py-0.5 rounded-full leading-none">
            {t('heldCounter', { count: heldCount })}
          </span>
        )}
        <div className="text-end leading-tight">
          <p className="text-xs font-bold text-white tabular-nums">
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </p>
          <p className="text-[10px] text-gray-500">
            {now.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
        </div>
      </div>
    </header>
  );
}
