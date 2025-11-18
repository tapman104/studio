import { format, getWeek, getYear } from 'date-fns';

/**
 * Returns the IDs for daily, weekly, monthly, and yearly summary documents.
 * @param {Date} date The date of the transaction.
 * @return {{daily: string, weekly: string, monthly: string, yearly: string}}
 */
export function getPeriodIdsForDate(date: Date) {
    return {
      daily: `daily-${format(date, 'yyyy-MM-dd')}`,
      weekly: `weekly-${getYear(date)}-${getWeek(date, { weekStartsOn: 1 })}`, // ISO week
      monthly: `monthly-${format(date, 'yyyy-MM')}`,
      yearly: `yearly-${format(date, 'yyyy')}`,
    };
}
