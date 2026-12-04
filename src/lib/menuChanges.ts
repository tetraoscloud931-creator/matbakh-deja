import type { ArtType, CategoryId, MenuItem } from '../types';
import { DEFAULT_MENU } from '../data/menu';

export interface MenuChange {
  id: string;
  category: CategoryId;
  ar: string;
  en: string;
  price: number | null;
  unitAr: string;
  unitEn: string;
  available: boolean;
  bestSeller: boolean;
  artType?: ArtType;
  custom?: boolean;
}

const COMPARED_FIELDS = ['ar', 'en', 'price', 'unitAr', 'unitEn', 'available'] as const;

function toChange(item: MenuItem): MenuChange {
  return {
    id: item.id,
    category: item.category,
    ar: item.ar,
    en: item.en,
    price: item.price,
    unitAr: item.unitAr,
    unitEn: item.unitEn,
    available: item.available,
    bestSeller: item.bestSeller,
    ...(item.artType ? { artType: item.artType } : {}),
    ...(item.custom ? { custom: true } : {}),
  };
}

/**
 * Everything Mariam changed in the dashboard compared with the published menu.
 * Applied back with `npm run menu:apply`, so the exported file is the hand-off.
 */
export function collectMenuChanges(
  menu: MenuItem[],
  defaults: MenuItem[] = DEFAULT_MENU,
): MenuChange[] {
  const publishedById = new Map(defaults.map((item) => [item.id, item]));

  return menu.flatMap((item) => {
    const published = publishedById.get(item.id);
    const edited = !published || COMPARED_FIELDS.some((field) => item[field] !== published[field]);
    return edited ? [toChange(item)] : [];
  });
}
