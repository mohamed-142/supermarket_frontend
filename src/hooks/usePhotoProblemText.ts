import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { PhotoProblem } from '../utils/deliveryDraft';
import { useFormatCurrency } from './useFormatCurrency';

/** What is wrong with a photo and what to do, in the screen's language. */
export function usePhotoProblemText() {
  const { t } = useTranslation('common');
  const { localizeDigits } = useFormatCurrency();
  return useCallback((problem: PhotoProblem): string => {
    switch (problem.kind) {
      case 'tooMany': return t('photos.tooMany', { max: localizeDigits(String(problem.max)) });
      case 'notImage': return t('photos.notImage', { name: problem.name });
      case 'tooLarge': return t('photos.tooLarge', { name: problem.name, megabytes: localizeDigits(String(problem.megabytes)) });
    }
  }, [t, localizeDigits]);
}
