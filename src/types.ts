export type Lang = 'ar' | 'en';

export type CategoryId = 'grills' | 'casseroles' | 'frozen' | 'cooking' | 'desserts';

export type ArtType = 'mandi' | 'bechamel' | 'roqaq';
export type PrepStatus = 'ready' | 'frozen' | 'service';

export interface Category {
  id: CategoryId;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
}

export interface MenuItem {
  id: string;
  category: CategoryId;
  ar: string;
  en: string;
  unitAr: string;
  unitEn: string;
  /** null means the price is confirmed on WhatsApp. */
  price: number | null;
  available: boolean;
  bestSeller: boolean;
  artType?: ArtType;
  descAr?: string;
  descEn?: string;
  prep?: PrepStatus;
  imageUrl?: string;
  hasNutsOption?: boolean;
  custom?: boolean;
}

export interface CartEntry {
  qty: number;
  nuts: boolean;
}

export type Cart = Record<string, CartEntry>;

export interface OrderLine {
  id: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  priceOnWa: boolean;
  nuts: boolean;
}

export type OrderStatus = 'new' | 'prep' | 'done';

export interface DashboardOrder {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  area: string;
  pickupDate: string;
  pickupTime?: string;
  items: OrderLine[];
  total: number;
  notes: string;
  status: OrderStatus;
}

export interface RecurringPreset {
  id: string;
  title: string;
  customerName: string;
  area: string;
  phone: string;
  items: OrderLine[];
  total: number;
  notes: string;
}

export interface BannerSettings {
  enabled: boolean;
  ar: string;
  en: string;
}

export type ReadinessMode = 'open48' | 'limited' | 'full';

export interface ReadinessSettings {
  mode: ReadinessMode;
  msgAr: string;
  msgEn: string;
}

export interface ContactIdentitySettings {
  photoUrl: string;
  nameAr: string;
  nameEn: string;
}

export interface CustomerDetails {
  name: string;
  area: string;
  phone: string;
  date: string;
  time: string;
  notes: string;
}

export interface FeastItem {
  itemId: string;
  qty: number;
  labelAr: string;
  labelEn: string;
  noteAr?: string;
  noteEn?: string;
}

export interface Feast {
  id: string;
  titleAr: string;
  titleEn: string;
  servesAr: string;
  servesEn: string;
  items: FeastItem[];
}

export interface FaqItem {
  qAr: string;
  aAr: string;
  qEn: string;
  aEn: string;
}

export type ToastKind = 'success' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  kind: ToastKind;
}
