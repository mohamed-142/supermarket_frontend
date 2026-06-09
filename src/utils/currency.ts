const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export const localizeDigits = (text: string, lang: string): string =>
  lang === 'ar' ? text.replace(/\d/g, (d) => AR_DIGITS[+d]) : text;

const trimDecimals = (value: number | string): string => {
  const n = Number(value);
  const fixed = parseFloat(n.toFixed(2));
  return fixed % 1 === 0 ? String(fixed) : fixed.toFixed(2).replace(/0+$/, '');
};

export const formatCurrency = (value: number | string, lang = 'en'): string =>
  localizeDigits(`${trimDecimals(value)} ${lang === 'ar' ? 'ج' : 'EGP'}`, lang);
