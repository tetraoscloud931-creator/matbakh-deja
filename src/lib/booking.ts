import { BOOKING_WINDOW_HOURS } from '../data/constants';

export function getMinPickupIso(now = new Date()): string {
  const minDate = new Date(now.getTime() + BOOKING_WINDOW_HOURS * 60 * 60 * 1000);
  const local = new Date(minDate.getTime() - minDate.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function isPickupDateValid(date: string, now = new Date()): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= getMinPickupIso(now);
}
