import { applyMenuOverrides } from '../../data/menu';
import { collectMenuChanges } from '../menuChanges';
import type { MenuItem } from '../../types';

function dish(overrides: Partial<MenuItem> & { id: string }): MenuItem {
  return {
    category: 'grills',
    ar: 'صنف',
    en: 'Dish',
    unitAr: 'وجبة',
    unitEn: 'Meal',
    price: 100,
    available: true,
    bestSeller: false,
    descAr: 'وصف الصنف',
    descEn: 'Dish description',
    ...overrides,
  };
}

describe('collectMenuChanges', () => {
  it('returns nothing when the menu still matches what was published', () => {
    const base = [dish({ id: 'g1' }), dish({ id: 'g2', price: 250 })];

    expect(collectMenuChanges(base, base)).toEqual([]);
  });

  it('captures a renamed dish and its new price with everything needed to apply it', () => {
    const base = [dish({ id: 'g1', ar: 'كبسة لحم', price: 400 })];
    const edited = [{ ...base[0], ar: 'كبسة لحم بلدي', price: 450 }];

    expect(collectMenuChanges(edited, base)).toEqual([
      {
        id: 'g1',
        category: 'grills',
        ar: 'كبسة لحم بلدي',
        en: 'Dish',
        price: 450,
        unitAr: 'وجبة',
        unitEn: 'Meal',
        available: true,
        bestSeller: false,
      },
    ]);
  });

  it('includes dishes added from the dashboard', () => {
    const base = [dish({ id: 'g1' })];
    const custom = dish({ id: 'custom-1', ar: 'طاجن عكاوي', custom: true, artType: 'bechamel' });

    const changes = collectMenuChanges([...base, custom], base);

    expect(changes).toHaveLength(1);
    expect(changes[0]).toMatchObject({
      id: 'custom-1',
      ar: 'طاجن عكاوي',
      custom: true,
      artType: 'bechamel',
    });
  });
});

describe('applyMenuOverrides', () => {
  it('updates a published dish without dropping its description or art', () => {
    const base = [dish({ id: 'g1', ar: 'كبسة لحم', price: 400, artType: 'mandi' })];

    const [updated] = applyMenuOverrides(base, [{ id: 'g1', ar: 'كبسة لحم بلدي', price: 450 }]);

    expect(updated).toMatchObject({
      id: 'g1',
      ar: 'كبسة لحم بلدي',
      price: 450,
      artType: 'mandi',
      descAr: 'وصف الصنف',
    });
  });

  it('appends a dish that was added from the dashboard', () => {
    const base = [dish({ id: 'g1' })];
    const result = applyMenuOverrides(base, [
      {
        id: 'custom-9',
        category: 'desserts',
        ar: 'أم علي',
        en: 'Umm Ali',
        price: 75,
        unitAr: 'فرد واحد',
        unitEn: '1 Person',
        available: true,
        bestSeller: false,
        custom: true,
      },
    ]);

    expect(result).toHaveLength(2);
    expect(result[1]).toMatchObject({
      id: 'custom-9',
      category: 'desserts',
      ar: 'أم علي',
      price: 75,
      custom: true,
      descAr: 'حلويات منزلية تُحضّر بالطلب',
    });
  });

  it('leaves the shipped menu untouched when there are no changes', () => {
    const base = [dish({ id: 'g1' })];

    expect(applyMenuOverrides(base, [])).toEqual(base);
  });
});
