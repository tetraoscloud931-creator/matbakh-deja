import { describe, expect, it } from 'vitest';
import {
  getEarliestAvailableSlot,
  getMinPickupIso,
  getPickupSlotDate,
  isPickupDateValid,
  isPickupSlotValid,
} from '../booking';

const now = new Date(2026, 11, 1, 10, 0, 0);

describe('booking window', () => {
  it('requires 48 hours advance notice', () => {
    expect(getMinPickupIso(now)).toBe('2026-12-03');
    expect(isPickupDateValid('2026-12-02', now)).toBe(false);
    expect(isPickupDateValid('2026-12-03', now)).toBe(true);
    expect(isPickupDateValid('not-a-date', now)).toBe(false);
  });

  it('checks the selected slot as well as the date', () => {
    expect(isPickupSlotValid('2026-12-03', 'morning', now)).toBe(true);
    expect(isPickupSlotValid('2026-12-03', 'afternoon', now)).toBe(true);
    expect(isPickupSlotValid('2026-12-02', 'night', now)).toBe(false);
    expect(isPickupSlotValid('not-a-date', 'morning', now)).toBe(false);
    expect(isPickupSlotValid('2026-12-03', 'unknown', now)).toBe(false);
  });

  it('builds a local slot date from the date and slot id', () => {
    expect(getPickupSlotDate('2026-12-03', 'evening', now)?.getHours()).toBe(16);
  });

  it('finds the first slot after the 48 hour boundary', () => {
    expect(getEarliestAvailableSlot(now)).toEqual({ date: '2026-12-03', time: 'morning' });
    expect(getEarliestAvailableSlot(new Date(2026, 11, 1, 14, 0, 0))).toEqual({
      date: '2026-12-03',
      time: 'evening',
    });
  });
});
