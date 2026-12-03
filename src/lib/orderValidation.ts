import { TIME_SLOTS } from '../data/constants';
import { translate } from '../data/i18n';
import type { CustomerDetails, Lang } from '../types';
import {
  getEarliestAvailableSlot,
  getMinPickupIso,
  isPickupDateValid,
  isPickupSlotValid,
} from './booking';
import { formatPickupDate } from './format';

export type RequiredOrderField = 'name' | 'area' | 'date' | 'time';

export type OrderFieldErrors = Partial<Record<RequiredOrderField, string>>;

const fieldOrder: RequiredOrderField[] = ['name', 'area', 'date', 'time'];

export function formatSlotLabel(slotId: string, lang: Lang): string {
  const slot = TIME_SLOTS.find((entry) => entry.id === slotId);
  if (!slot) return slotId;
  return lang === 'ar' ? `${slot.ar} (${slot.rangeAr})` : `${slot.en} (${slot.rangeEn})`;
}

export function getOrderFieldErrors(
  details: CustomerDetails,
  lang: Lang,
  now = new Date(),
): OrderFieldErrors {
  const errors: OrderFieldErrors = {};

  if (!details.name.trim()) errors.name = translate(lang, 'errorName');
  if (!details.area.trim()) errors.area = translate(lang, 'errorArea');

  if (!details.date) {
    errors.date = translate(lang, 'errorDate');
  } else if (!isPickupDateValid(details.date, now)) {
    errors.date = translate(lang, 'errorDateSoon', {
      date: formatPickupDate(getMinPickupIso(now), lang),
    });
  }

  if (!details.time) {
    errors.time = translate(lang, 'errorTime');
  } else if (
    !isPickupDateValid(details.date, now) ||
    !isPickupSlotValid(details.date, details.time, now)
  ) {
    const earliest = getEarliestAvailableSlot(now);
    errors.time = translate(lang, 'errorTimeSoon', {
      slot: `${formatPickupDate(earliest.date, lang)} — ${formatSlotLabel(earliest.time as string, lang)}`,
    });
  }

  return errors;
}

export function getFirstInvalidField(errors: OrderFieldErrors): RequiredOrderField | null {
  return fieldOrder.find((field) => Boolean(errors[field])) ?? null;
}

export function hasOrderDetailsErrors(
  details: CustomerDetails,
  lang: Lang,
  now = new Date(),
): boolean {
  return Object.keys(getOrderFieldErrors(details, lang, now)).length > 0;
}

export function focusOrderDetails(details: CustomerDetails, lang: Lang): void {
  if (typeof document === 'undefined') return;

  document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const firstInvalid = getFirstInvalidField(getOrderFieldErrors(details, lang));
  const targetId = firstInvalid ? `detail-${firstInvalid}` : 'wa-send';

  window.requestAnimationFrame(() => {
    document.getElementById(targetId)?.focus({ preventScroll: true });
  });
}
