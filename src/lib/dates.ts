import type { YearMonth } from './types.js';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export function ym(year: number, month: number): YearMonth {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parts(value: YearMonth): { year: number; month: number } {
  const [year, month] = value.split('-').map(Number);
  return { year, month };
}

/** "2028-05" becomes "May 2028". */
export function formatMonth(value: YearMonth): string {
  const { year, month } = parts(value);
  return `${MONTHS[month - 1]} ${year}`;
}

/** Months from `a` to `b`. Positive when `b` is later. */
export function monthsBetween(a: YearMonth, b: YearMonth): number {
  const from = parts(a);
  const to = parts(b);
  return (to.year - from.year) * 12 + (to.month - from.month);
}

export function isYearMonth(value: unknown): value is YearMonth {
  return typeof value === 'string' && /^20\d{2}-(0[1-9]|1[0-2])$/.test(value);
}

/** "1 month", "7 months", "1 year", "1 year and 2 months". */
export function formatSpan(months: number): string {
  const total = Math.abs(months);
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const y = years ? `${years} year${years === 1 ? '' : 's'}` : '';
  const m = rest ? `${rest} month${rest === 1 ? '' : 's'}` : '';
  return [y, m].filter(Boolean).join(' and ') || '0 months';
}
