import { BOOKING_WINDOW_HOURS, TIME_SLOTS, type TimeSlotId } from '../data/constants';

const SLOT_HOURS: Record<TimeSlotId, number> = {
  morning: 10,
  afternoon: 13,
  evening: 16,
  night: 19,
};

function addBookingWindow(now: Date): Date {
  return new Date(now.getTime() + BOOKING_WINDOW_HOURS * 60 * 60 * 1000);
}

function toLocalIso(date: Date): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function getMinPickupIso(now = new Date()): string {
  return toLocalIso(addBookingWindow(now));
}

export function isPickupDateValid(date: string, now = new Date()): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= getMinPickupIso(now);
}

export function getPickupSlotDate(date: string, time: string, now = new Date()): Date | null {
  if (!isPickupDateValid(date, now)) return null;
  const hour = SLOT_HOURS[time as TimeSlotId];
  if (hour === undefined) return null;

  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, hour, 0, 0, 0);
}

export function isPickupSlotValid(date: string, time: string, now = new Date()): boolean {
  const slotDate = getPickupSlotDate(date, time, now);
  if (!slotDate) return false;
  return slotDate.getTime() >= addBookingWindow(now).getTime();
}

export function getEarliestAvailableSlot(now = new Date()): { date: string; time: TimeSlotId } {
  const target = addBookingWindow(now);
  const orderedSlots = [...TIME_SLOTS].sort((a, b) => SLOT_HOURS[a.id] - SLOT_HOURS[b.id]);

  for (let dayOffset = 0; dayOffset < 3; dayOffset += 1) {
    for (const slot of orderedSlots) {
      const candidate = new Date(
        target.getFullYear(),
        target.getMonth(),
        target.getDate() + dayOffset,
        SLOT_HOURS[slot.id],
      );
      if (candidate.getTime() >= target.getTime()) {
        return { date: toLocalIso(candidate), time: slot.id };
      }
    }
  }

  return { date: getMinPickupIso(now), time: orderedSlots[0].id };
}
