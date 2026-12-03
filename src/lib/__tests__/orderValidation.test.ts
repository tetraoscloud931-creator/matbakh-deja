import { describe, expect, it } from 'vitest';
import type { CustomerDetails } from '../../types';
import {
  getFirstInvalidField,
  getOrderFieldErrors,
  hasOrderDetailsErrors,
} from '../orderValidation';

const now = new Date(2026, 11, 1, 10, 0, 0);

const emptyDetails: CustomerDetails = {
  name: '',
  area: '',
  phone: '',
  date: '',
  time: '',
  notes: '',
};

const validDetails: CustomerDetails = {
  ...emptyDetails,
  name: 'مريم',
  area: 'مدينة نصر',
  date: '2026-12-04',
  time: 'morning',
};

describe('order detail validation', () => {
  it('reports every missing required field', () => {
    const errors = getOrderFieldErrors(emptyDetails, 'ar', now);

    expect(Object.keys(errors).sort()).toEqual(['area', 'date', 'name', 'time']);
    expect(getFirstInvalidField(errors)).toBe('name');
    expect(hasOrderDetailsErrors(emptyDetails, 'ar', now)).toBe(true);
  });

  it('accepts a complete order after the 48 hour window', () => {
    expect(getOrderFieldErrors(validDetails, 'ar', now)).toEqual({});
    expect(hasOrderDetailsErrors(validDetails, 'en', now)).toBe(false);
  });

  it('rejects a valid date whose slot is still inside the 48 hour window', () => {
    const laterNow = new Date(2026, 11, 1, 18, 0, 0);
    const errors = getOrderFieldErrors(
      { ...validDetails, date: '2026-12-03', time: 'morning' },
      'ar',
      laterNow,
    );

    expect(errors.time).toMatch(/48 ساعة/);
    expect(getFirstInvalidField(errors)).toBe('time');
  });

  it('keeps area validation independent of the optional phone number', () => {
    const errors = getOrderFieldErrors({ ...validDetails, phone: '' }, 'ar', now);

    expect(errors).toEqual({});
  });
});
