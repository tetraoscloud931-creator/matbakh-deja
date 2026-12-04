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
  imageUrl?: string;
}

export interface MenuPhotoRecord {
  id: string;
  dataUrl: string;
}

export interface SavedPhoto {
  id: string;
  path: string;
}

export const CATEGORY_IDS: Set<string>;

export function validateMenuChanges(payload: unknown): MenuChangeRecord[];

export function validateMenuPhotos(payload: unknown): MenuPhotoRecord[];

export function writeMenuOverrides(
  root: string,
  changes: MenuChangeRecord[],
  revision: string,
  photos?: MenuPhotoRecord[],
): Promise<{ target: string; photos: SavedPhoto[] }>;
