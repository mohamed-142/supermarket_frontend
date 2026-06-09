import { useLanguageStore } from '../store/language';
import { formatDate, formatTime, formatTimeWithSeconds, formatDateTime, formatDateLong } from '../utils/date';

export function useFormatDate() {
  const { language } = useLanguageStore();
  return {
    formatDate: (date: string | Date) => formatDate(date, language),
    formatTime: (date: string | Date) => formatTime(date, language),
    formatTimeWithSeconds: (date: string | Date) => formatTimeWithSeconds(date, language),
    formatDateTime: (date: string | Date) => formatDateTime(date, language),
    formatDateLong: (date: string | Date) => formatDateLong(date, language),
  };
}
