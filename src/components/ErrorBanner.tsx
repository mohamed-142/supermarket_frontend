import { useTranslation } from 'react-i18next';

interface Props {
  /** Says what went wrong and what to do (see useApiError). */
  message: string;
  onRetry?: () => void;
}

/** Shown in place of content that could not load, so an empty list is never mistaken for "no data". */
export default function ErrorBanner({ message, onRetry }: Props) {
  const { t } = useTranslation('common');
  return (
    <div role="alert" className="mb-4 flex items-center justify-between gap-4 rounded-lg bg-red-50 px-4 py-3 text-base text-red-700">
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-medium text-red-700 hover:bg-red-100"
        >
          {t('tryAgain')}
        </button>
      )}
    </div>
  );
}
