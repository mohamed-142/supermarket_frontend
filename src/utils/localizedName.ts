/**
 * Categories and products have an Arabic and an English name. Records from before Arabic names existed only
 * have English, and new ones may only have Arabic, so a screen shows its language's name or else the other.
 */
export function pickName(language: string, nameAr?: string | null, nameEn?: string | null): string {
  const [preferred, other] = language === 'ar' ? [nameAr, nameEn] : [nameEn, nameAr];
  return preferred || other || '';
}

/** Lists are sorted by the name in the screen's language. */
export function nameSort(language: string): string {
  return language === 'ar' ? 'nameAr,asc' : 'nameEn,asc';
}
