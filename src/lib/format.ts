import { translate } from '../data/i18n';
import type { Lang } from '../types';

export function localized(lang: Lang, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatMoney(value: number, lang: Lang): string {
  return `${formatNumber(value)} ${translate(lang, 'currency')}`;
}

export function formatSummaryTotal(
  total: number,
  lines: { priceOnWa: boolean }[],
  lang: Lang,
): string {
  if (lines.length === 0 || lines.every((line) => line.priceOnWa)) {
    return translate(lang, 'priceOnWhatsapp');
  }
  return formatMoney(total, lang);
}

export function todayIso(now = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function formatPickupDate(iso: string, lang: Lang): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}
