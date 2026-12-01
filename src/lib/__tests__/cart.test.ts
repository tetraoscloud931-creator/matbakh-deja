import { describe, expect, it } from 'vitest';
import { summarizeCart } from '../cart';

const items = [
  {
    id: 'g1',
    category: 'grills' as const,
    ar: 'أرز',
    en: 'Rice',
    unitAr: 'وجبة',
    unitEn: 'Meal',
    price: 110,
    available: true,
    bestSeller: false,
    artType: 'mandi' as const,
  },
  {
    id: 'd1',
    category: 'desserts' as const,
    ar: 'براونيز',
    en: 'Brownies',
    unitAr: 'بوكس',
    unitEn: 'Box',
    price: null,
    available: true,
    bestSeller: false,
    artType: 'mandi' as const,
  },
  {
    id: 'gone',
    category: 'grills' as const,
    ar: 'خلصان',
    en: 'Sold out',
    unitAr: 'وجبة',
    unitEn: 'Meal',
    price: 500,
    available: false,
    bestSeller: false,
    artType: 'mandi' as const,
  },
];

describe('summarizeCart', () => {
  it('totals priced items and flags quote-only items', () => {
    const summary = summarizeCart(
      items,
      { g1: { qty: 2, nuts: false }, d1: { qty: 1, nuts: true }, gone: { qty: 3, nuts: false } },
      'en',
    );

    expect(summary.count).toBe(3);
    expect(summary.total).toBe(220);
    expect(summary.hasQuoteItems).toBe(true);
    expect(summary.lines).toHaveLength(2);
    expect(summary.lines[1]).toMatchObject({ name: 'Brownies', priceOnWa: true, nuts: true });
  });

  it('returns an empty summary for an empty cart', () => {
    expect(summarizeCart(items, {}, 'ar')).toEqual({
      lines: [],
      count: 0,
      total: 0,
      hasQuoteItems: false,
    });
  });
});
