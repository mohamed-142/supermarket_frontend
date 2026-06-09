import { useTranslation } from 'react-i18next';

export default function NoSessionOverlay() {
  const { t } = useTranslation('pos');

  return (
    <div className="absolute inset-0 z-40 bg-gray-950/80 backdrop-blur-sm flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-2xl p-10 max-w-sm w-full mx-4 text-center">

        <div className="mx-auto mb-5 w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('noSessionTitle')}</h2>
        <p className="text-sm text-gray-500 leading-relaxed">{t('noSessionDesc')}</p>
      </div>
    </div>
  );
}
