export interface MenuChangeRecord {
  id: string;
  category: string;
  ar: string;
  en: string;
  price: number | null;
  unitAr: string;
  unitEn: string;
  available: boolean;
  bestSeller: boolean;
  artType?: string;
  custom?: boolean;
}

export const CATEGORY_IDS: Set<string>;

export function validateMenuChanges(payload: unknown): MenuChangeRecord[];

export function writeMenuOverrides(
  root: string,
  changes: MenuChangeRecord[],
  revision: string,
): Promise<string>;
