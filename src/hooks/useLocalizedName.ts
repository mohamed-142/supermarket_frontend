import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { pickName } from '../utils/localizedName';

/**
 * The name of a category or product in the current language, e.g. `name(p.nameAr, p.nameEn)`.
 * Never render nameAr / nameEn directly — always go through here. Stable until the language changes.
 */
export function useLocalizedName() {
  const { i18n } = useTranslation();
  const language = i18n.language;
  return useCallback(
    (nameAr?: string | null, nameEn?: string | null) => pickName(language, nameAr, nameEn),
    [language],
  );
}
