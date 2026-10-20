import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { errorMessage } from '../api/errorMessage';

/**
 * Turns any failed request into a message that says what went wrong and what to do, in the screen's language.
 * Use it in every catch that shows an error: `setError(apiError(err))`.
 */
export function useApiError() {
  const { t } = useTranslation('common');
  return useCallback((err: unknown) => errorMessage(err, (key) => t(key)), [t]);
}
