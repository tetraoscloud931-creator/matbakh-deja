import type { Feast } from '../types';

export const FEASTS: Feast[] = [
  {
    id: 'family-feast',
    titleAr: 'عزومة العيلة',
    titleEn: 'Family Feast',
    servesAr: '4 – 6 أفراد',
    servesEn: '4 – 6 Persons',
    items: [
      {
        itemId: 'g5',
        qty: 1,
        labelAr: 'فرخة مشوية مندي + أرز بسمتي',
        labelEn: 'Whole Mandi Chicken + Basmati Rice',
        noteAr: '(4 أفراد)',
        noteEn: '(Serves 4)',
      },
      {
        itemId: 'c2',
        qty: 1,
        labelAr: 'طاجن مكرونة بشاميل',
        labelEn: 'Macarona Béchamel Casserole',
        noteAr: '(5 أفراد)',
        noteEn: '(Serves 5)',
      },
    ],
  },
  {
    id: 'meat-feast',
    titleAr: 'عزومة اللحمة',
    titleEn: 'Meat Lovers Feast',
    servesAr: '5 – 6 أفراد',
    servesEn: '5 – 6 Persons',
    items: [
      {
        itemId: 'c3',
        qty: 1,
        labelAr: 'صينية رقاق باللحمة',
        labelEn: 'Meat Roqaq Baked Tray',
        noteAr: '(5–6 أفراد)',
        noteEn: '(5–6 Persons)',
      },
      {
        itemId: 'g7',
        qty: 1,
        labelAr: 'كيلو كفتة حاتي مشوية بالفرن',
        labelEn: '1 Kg Oven-Roasted Hati Kofta',
      },
      { itemId: 'g11', qty: 1, labelAr: 'أرز بسمتي كيلو', labelEn: 'Basmati Rice (1 Kg)' },
    ],
  },
  {
    id: 'grill-feast',
    titleAr: 'عزومة المشويات',
    titleEn: 'Mixed Grill Feast',
    servesAr: '6 – 8 أفراد',
    servesEn: '6 – 8 Persons',
    items: [
      {
        itemId: 'c7',
        qty: 1,
        labelAr: 'كيلو شيش طاووق مستوي',
        labelEn: '1 Kg Cooked Shish Tawook',
      },
      {
        itemId: 'g8',
        qty: 1,
        labelAr: 'كيلو كفتة حاتي على الفحم',
        labelEn: '1 Kg Charcoal-Grilled Hati Kofta',
      },
      { itemId: 'g11', qty: 1, labelAr: 'أرز بسمتي كيلو', labelEn: 'Basmati Rice (1 Kg)' },
    ],
  },
];
