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

export function todayIso(now = new Date()): string {
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}
