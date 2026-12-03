import type { ContactIdentitySettings } from '../types';

export const WHATSAPP_NUMBER = '201038856644';
export const PHONE_DISPLAY = '01038856644';
export const INSTAGRAM_URL = 'https://www.instagram.com/matbkhdeja_2000';
export const TIKTOK_URL = 'https://www.tiktok.com/@mariamelsayed5099';
export const BOOKING_WINDOW_HOURS = 48;

export const TIME_SLOTS = [
  {
    id: 'morning',
    ar: 'الصباح',
    en: 'Morning',
    rangeAr: '10 ص – 1 م',
    rangeEn: '10am – 1pm',
    icon: 'sun',
  },
  {
    id: 'afternoon',
    ar: 'الظهر',
    en: 'Afternoon',
    rangeAr: '1 م – 4 م',
    rangeEn: '1pm – 4pm',
    icon: 'sun',
  },
  {
    id: 'evening',
    ar: 'المساء',
    en: 'Evening',
    rangeAr: '4 م – 7 م',
    rangeEn: '4pm – 7pm',
    icon: 'moon',
  },
  {
    id: 'night',
    ar: 'الليل',
    en: 'Night',
    rangeAr: '7 م – 10 م',
    rangeEn: '7pm – 10pm',
    icon: 'moon',
  },
] as const;

export type TimeSlotId = (typeof TIME_SLOTS)[number]['id'];

export const DEFAULT_WA_TEMPLATE = `أهلاً يا {name} 🌸
تم استلام طلبك من مطبخ ديجا (Matbkh Deja):

{items}

سعر الأصناف: {total} جنيه
ميعاد الاستلام: {date}

مريم هتتواصل معاكي حالاً لتأكيد الطلب والتوصيل ❤️`;

export const DEFAULT_BANNER = {
  enabled: false,
  ar: 'الجمعة: العزومة بسعر خاص — احجز قبلها بـ 48 ساعة!',
  en: 'Friday Feast Special — Book 48 hours in advance!',
};

export const DEFAULT_READINESS = {
  mode: 'open48' as const,
  msgAr: 'التحضير طازة بلحوم بلدي ودجاج فريش — يُرجى الحجز قبل الميعاد بـ 48 ساعة على الأقل.',
  msgEn: 'Freshly prepared with baladi meat and fresh poultry — please book at least 48h ahead.',
};

export const DEFAULT_CONTACT: ContactIdentitySettings = {
  photoUrl: '',
  nameAr: 'مطبخ ديجا',
  nameEn: 'Matbkh Deja',
};

export const CAIRO_AREAS = [
  'مدينة نصر (Nasr City)',
  'مصر الجديدة (Heliopolis)',
  'التجمع / القاهرة الجديدة (New Cairo)',
  'المعادي (Maadi)',
  'الزمالك / الدقي / المهندسين',
  'الشيخ زايد / 6 أكتوبر',
  'منطقة أخرى بالقاهرة',
];
