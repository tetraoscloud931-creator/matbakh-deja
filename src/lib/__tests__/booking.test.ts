import { describe, expect, it } from 'vitest';
import { getMinPickupIso, isPickupDateValid } from '../booking';

const now = new Date('2026-12-01T10:00:00Z');

describe('booking window', () => {
  it('requires 48 hours advance notice', () => {
    expect(getMinPickupIso(now)).toBe('2026-12-03');
    expect(isPickupDateValid('2026-12-02', now)).toBe(false);
    expect(isPickupDateValid('2026-12-03', now)).toBe(true);
    expect(isPickupDateValid('not-a-date', now)).toBe(false);
  });
});
