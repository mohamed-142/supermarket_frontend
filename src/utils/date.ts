const toLocale = (lang: string) =>
  lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US';

const dateOpts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };
const timeOpts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
const timeSecOpts: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
const dateLongOpts: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };

const parse = (date: string | Date) => (typeof date === 'string' ? new Date(date) : date);

export const formatDate = (date: string | Date, lang: string) =>
  parse(date).toLocaleDateString(toLocale(lang), dateOpts);

export const formatTime = (date: string | Date, lang: string) =>
  parse(date).toLocaleTimeString(toLocale(lang), timeOpts);

export const formatTimeWithSeconds = (date: string | Date, lang: string) =>
  parse(date).toLocaleTimeString(toLocale(lang), timeSecOpts);

export const formatDateTime = (date: string | Date, lang: string) => {
  const d = parse(date);
  const locale = toLocale(lang);
  return `${d.toLocaleDateString(locale, dateOpts)}, ${d.toLocaleTimeString(locale, timeOpts)}`;
};

export const formatDateLong = (date: string | Date, lang: string) =>
  parse(date).toLocaleDateString(toLocale(lang), dateLongOpts);
