import type { Category, CategoryId, MenuItem, PrepStatus } from '../types';
import { MENU_OVERRIDES } from './menuOverrides';

export const CATEGORIES: Category[] = [
  {
    id: 'grills',
    ar: 'الوجبات الجاهزة والمشويات',
    en: 'Ready Meals & Charcoal Grills',
    descAr: 'وجبات مشبعة ومشويات متبلة على أصولها — جاهزة للتقديم الساخن.',
    descEn: 'Hearty individual meals, charcoal grills, and family platters.',
  },
  {
    id: 'casseroles',
    ar: 'الطواجن والصواني والأطباق الرئيسية',
    en: 'Casseroles, Baked Trays & Main Dishes',
    descAr: 'طواجن وصواني بيتي وأطباق رئيسية مطهوة بالكامل من اللحوم البلدي والدجاج الفريش.',
    descEn: 'Fully cooked homemade casseroles, stuffed pastries, and main dishes.',
  },
  {
    id: 'frozen',
    ar: 'المجمدات والتتبيلات الجاهزة',
    en: 'Frozen & Marinated Ready-to-Cook',
    descAr: 'لحوم بلدي ودجاج فريش متبلة ومجهزة على التسوية مباشرة.',
    descEn: 'Baladi meats and fresh chicken, pre-marinated and ready to cook.',
  },
  {
    id: 'cooking',
    ar: 'خدمات التسوية',
    en: 'Home Cooking Services',
    descAr: 'نستلم منك ونقوم بالتسوية الاحترافية بحجز مسبق 48 ساعة على الأقل.',
    descEn: 'Expert roasting services with at least 48 hours advance booking.',
  },
  {
    id: 'desserts',
    ar: 'الحلويات المنزلية',
    en: 'Signature Homemade Desserts',
    descAr: 'حلويات مطبخ ديجا الشهيرة — تُحضّر طازجة بالطلب.',
    descEn: "Matbkh Deja's signature desserts, baked fresh to order.",
  },
];

export const CATEGORY_IDS: CategoryId[] = CATEGORIES.map((category) => category.id);

const categoryCopy: Record<CategoryId, { descAr: string; descEn: string; prep: PrepStatus }> = {
  grills: {
    descAr: 'مشويات ووجبات مطهية جاهزة للتقديم الساخن',
    descEn: 'Charcoal grills and cooked meals, ready to serve hot',
    prep: 'ready',
  },
  casseroles: {
    descAr: 'طواجن وصواني بيتي مطهية بالكامل',
    descEn: 'Homemade casseroles and baked trays, fully cooked',
    prep: 'ready',
  },
  frozen: {
    descAr: 'متبل ومجهز للتسوية في البيت',
    descEn: 'Marinated and portioned, ready to cook at home',
    prep: 'frozen',
  },
  cooking: {
    descAr: 'تسوية بطلبك بحجز مسبق 48 ساعة',
    descEn: 'Cooked to order with 48h advance booking',
    prep: 'service',
  },
  desserts: {
    descAr: 'حلويات منزلية تُحضّر بالطلب',
    descEn: 'Homemade desserts prepared to order',
    prep: 'ready',
  },
};

export function itemCopy(category: CategoryId) {
  return categoryCopy[category];
}

function item(
  id: string,
  category: CategoryId,
  ar: string,
  en: string,
  price: number | null,
  unitAr: string,
  unitEn: string,
  extra: Partial<MenuItem> = {},
): MenuItem {
  const copy = categoryCopy[category];
  return {
    id,
    category,
    ar,
    en,
    price,
    unitAr,
    unitEn,
    available: true,
    bestSeller: false,
    descAr: copy.descAr,
    descEn: copy.descEn,
    prep: copy.prep,
    ...extra,
  };
}

/** The shipped price list, before Mariam's published dashboard edits. */
const BASE_MENU: MenuItem[] = [
  item(
    'g1',
    'grills',
    'وجبة أرز بسمتي + ربع فرخة',
    'Basmati Rice Meal + Quarter Chicken',
    110,
    'وجبة فردية',
    'Single Meal',
    { imageUrl: '/dishes/g1.jpg' },
  ),
  item(
    'g2',
    'grills',
    'أرز بسمتي + كفتة',
    'Basmati Rice + Kofta Meal',
    150,
    'وجبة فردية',
    'Single Meal',
  ),
  item(
    'g3',
    'grills',
    'نص فرخة مندي + أرز بسمتي',
    'Half Mandi Chicken + Basmati Rice',
    270,
    'وجبة',
    'Platter',
  ),
  item(
    'g4',
    'grills',
    'نص فرخة تكا على الفحم + أرز بسمتي',
    'Half Charcoal Tikka Chicken + Basmati Rice',
    270,
    'وجبة',
    'Platter',
  ),
  item(
    'g5',
    'grills',
    'فرخة مشوية مندي + أرز بسمتي',
    'Whole Roasted Mandi Chicken + Basmati Rice',
    550,
    'تكفي 4 أفراد',
    'Serves 4',
    { bestSeller: true },
  ),
  item(
    'g6',
    'grills',
    'فرخة تكا على الفحم',
    'Whole Charcoal Tikka Chicken',
    400,
    'فرخة كاملة',
    'Whole Chicken',
  ),
  item(
    'g7',
    'grills',
    'كيلو كفتة حاتي مشوية بالفرن',
    '1 Kg Oven-Roasted Hati Kofta',
    520,
    'كيلو',
    '1 Kg',
  ),
  item(
    'g8',
    'grills',
    'كيلو كفتة حاتي على الفحم',
    '1 Kg Charcoal-Grilled Hati Kofta',
    640,
    'كيلو',
    '1 Kg',
  ),
  item('g9', 'grills', 'رغيف حواوشي + طحينة', 'Hawawshi Loaf + Tahini', 110, 'رغيف', '1 Loaf'),
  item('g10', 'grills', 'كيلو حواوشي مستوي', '1 Kg Cooked Hawawshi', 600, '6 أرغفة', '6 Loaves'),
  item('g11', 'grills', 'أرز بسمتي (كيلو)', 'Basmati Rice (1 Kg)', 220, 'كيلو', '1 Kg', {
    hasNutsOption: true,
  }),
  item('g12', 'grills', 'كبسة لحم', 'Lamb Kabsa', 400, 'تكفي فردين', 'Serves 2', {
    descAr: 'كبسة لحم تكفي فردين وبيجي معاها دقوس.',
    descEn: 'Lamb kabsa for two, served with daqoos on the side.',
  }),
  item('g13', 'grills', 'ريب آي ستيك', 'Rib Eye Steak', null, 'وجبة', 'Meal', {
    descAr: 'ريب آي بيجي معاه سماش بوتيتو أو رز أبيض.',
    descEn: 'Rib eye served with smashed potato or white rice.',
  }),
  item(
    'g14',
    'grills',
    'مقلوبة خضار ودجاج',
    'Vegetable & Chicken Maqluba',
    100,
    'وجبة فردية',
    'Single Meal',
  ),

  item(
    'c1',
    'casseroles',
    'طاجن مكرونة بشاميل',
    'Macarona Béchamel Casserole',
    120,
    'فرد واحد',
    '1 Person',
    {
      bestSeller: true,
    },
  ),
  item(
    'c2',
    'casseroles',
    'طاجن مكرونة بشاميل',
    'Macarona Béchamel Casserole',
    500,
    'يكفي 5 أفراد',
    'Serves 5',
  ),
  item(
    'c3',
    'casseroles',
    'صينية رقاق باللحمة',
    'Meat Roqaq Baked Tray',
    450,
    '5–6 أفراد',
    '5–6 Persons',
    {
      bestSeller: true,
    },
  ),
  item(
    'c4',
    'casseroles',
    'صينية جلاش باللحمة',
    'Meat Goulash Baked Tray',
    500,
    '5–6 أفراد',
    '5–6 Persons',
  ),
  item(
    'c5',
    'casseroles',
    'كيلو كبدة إسكندراني بالخلطة',
    '1 Kg Spiced Alexandrian Liver',
    650,
    'كيلو',
    '1 Kg',
  ),
  item('c6', 'casseroles', 'كيلو سجق بالخلطة', '1 Kg Spiced Baladi Sausage', 620, 'كيلو', '1 Kg'),
  item('c7', 'casseroles', 'كيلو شيش طاووق مستوي', '1 Kg Cooked Shish Tawook', 550, 'كيلو', '1 Kg'),
  item(
    'c8',
    'casseroles',
    'كيلو شاورما فراخ مستوي',
    '1 Kg Cooked Chicken Shawarma',
    550,
    'كيلو',
    '1 Kg',
  ),
  item(
    'c9',
    'casseroles',
    'كيلو شاورما لحم مستوي',
    '1 Kg Cooked Beef Shawarma',
    650,
    'كيلو',
    '1 Kg',
  ),
  item(
    'c10',
    'casseroles',
    'كيلو بيكاتا فراخ بالمشروم',
    '1 Kg Chicken Mushroom Piccata',
    550,
    'يكفي 5 أفراد',
    'Serves 5',
  ),
  item(
    'c11',
    'casseroles',
    'كيلو دجاج سويت أند ساور',
    '1 Kg Sweet & Sour Chicken',
    650,
    'كيلو',
    '1 Kg',
  ),
  item('c12', 'casseroles', 'كيلو كباب حلة لحمة', '1 Kg Beef Kebab Halla', 650, 'كيلو', '1 Kg'),
  item(
    'c13',
    'casseroles',
    'كيلو داوود باشا مستوي',
    '1 Kg Cooked Dawood Basha Meatballs',
    670,
    'كيلو',
    '1 Kg',
  ),
  item(
    'c14',
    'casseroles',
    'صينية رقاق باللحمة (تكفي فردين)',
    'Meat Roqaq Tray (Serves 2)',
    300,
    'يكفي فردين',
    'Serves 2',
  ),
  item(
    'c15',
    'casseroles',
    'طاجن مكرونة بشاميل (تكفي فردين)',
    'Macarona Béchamel (Serves 2)',
    300,
    'يكفي فردين',
    'Serves 2',
  ),
  item('c16', 'casseroles', 'رولز مسخن', 'Musakhan Chicken Rolls', 400, 'طبق', 'Platter'),
  item(
    'c17',
    'casseroles',
    'فراخ دبس الرمان',
    'Chicken in Pomegranate Molasses',
    650,
    'كيلو',
    '1 Kg',
  ),
  item('c18', 'casseroles', 'حمام بالجوز', 'Pigeon with Walnuts', 600, 'وجبة', 'Meal'),
  item('c19', 'casseroles', 'موغوليان بيف', 'Mongolian Beef', 100, 'وجبة فردية', 'Single Meal'),

  item(
    'f1',
    'frozen',
    'فرخة متبلة بلدي للسلق',
    'Marinated Baladi Chicken for Boiling',
    380,
    'فرخة بلدي',
    'Whole Baladi',
  ),
  item(
    'f2',
    'frozen',
    'فرخة متبلة للشوي مندي',
    'Marinated Chicken for Mandi Roasting',
    300,
    'فرخة',
    'Whole Chicken',
  ),
  item(
    'f3',
    'frozen',
    'بانيه متبل للشوي',
    'Marinated Chicken Pane for Grilling',
    360,
    'كيلو',
    '1 Kg',
  ),
  item('f4', 'frozen', 'بانيه متبل للقلي', 'Seasoned Chicken Pane for Frying', 380, 'كيلو', '1 Kg'),
  item(
    'f5',
    'frozen',
    'وراك متبلة للشوي',
    'Marinated Chicken Thighs for Grilling',
    180,
    'كيلو',
    '1 Kg',
  ),
  item(
    'f6',
    'frozen',
    'دبابيس متبلة شوي',
    'Marinated Chicken Drumsticks for Grilling',
    200,
    'كيلو',
    '1 Kg',
  ),
  item('f7', 'frozen', 'شاورما دجاج متبلة', 'Marinated Raw Chicken Shawarma', 400, 'كيلو', '1 Kg'),
  item('f8', 'frozen', 'شاورما لحم متبلة', 'Marinated Raw Beef Shawarma', 580, 'كيلو', '1 Kg'),
  item('f9', 'frozen', 'شيش طاووق وراك متبل', 'Marinated Thighs Shish Tawook', 380, 'كيلو', '1 Kg'),
  item(
    'f10',
    'frozen',
    'حمام محشي جامبو',
    'Jumbo Stuffed Pigeons',
    450,
    'جوز حمام جامبو',
    '2 Jumbo Pigeons',
  ),
  item('f11', 'frozen', 'برجر لحمة بلدي', 'Baladi Beef Burgers', 460, 'كيلو', '1 Kg'),
  item('f12', 'frozen', 'برجر دجاج', 'Fresh Chicken Burgers', 400, 'كيلو', '1 Kg'),
  item(
    'f13',
    'frozen',
    'كفتة حاتي بلدي',
    'Baladi Hati Kofta (Ready to Grill)',
    460,
    'كيلو',
    '1 Kg',
  ),
  item('f14', 'frozen', 'كفتة دجاج', 'Chicken Kofta (Ready to Grill)', 400, 'كيلو', '1 Kg'),
  item(
    'f15',
    'frozen',
    'كفتة داوود باشا',
    'Dawood Basha Meatballs (Ready to Cook)',
    500,
    'كيلو',
    '1 Kg',
  ),
  item('f16', 'frozen', 'سجق بقري بلدي', 'Baladi Beef Sausage', 460, 'كيلو', '1 Kg'),
  item('f17', 'frozen', 'حواوشي بلدي', 'Baladi Hawawshi (Ready to Bake)', 420, 'كيلو', '1 Kg'),
  item('f18', 'frozen', 'ممبار', 'Stuffed Mombar', 330, 'كيلو', '1 Kg'),
  item('f19', 'frozen', 'كفتة أرز', 'Egyptian Rice Kofta', 420, 'كيلو', '1 Kg'),
  item(
    'f20',
    'frozen',
    'بفتيك جاهز للقلي',
    'Breaded Beef Escalope (Ready to Fry)',
    570,
    'كيلو',
    '1 Kg',
  ),
  item('f21', 'frozen', 'سامبوسك جبنة', 'Cheese Sambousek', 340, 'كيلو', '1 Kg'),
  item('f22', 'frozen', 'سامبوسك لحمة', 'Minced Beef Sambousek', 420, 'كيلو', '1 Kg'),
  item('f23', 'frozen', 'كبيبة شامي نصف مقلية', 'Half-Fried Syrian Kobeba', 440, 'كيلو', '1 Kg'),
  item('f24', 'frozen', 'محشي مشكل', 'Mixed Stuffed Vegetables (Mahshi)', 220, 'كيلو', '1 Kg'),
  item('f25', 'frozen', 'محشي كرنب', 'Stuffed Cabbage Rolls', 210, 'كيلو', '1 Kg'),
  item('f26', 'frozen', 'محشي ورق عنب', 'Stuffed Vine Leaves (Warak Enab)', 240, 'كيلو', '1 Kg'),

  item(
    's1',
    'cooking',
    'تسوية بط / رومي / ضاني (بالكيلو)',
    'Roasting Service: Duck / Turkey / Lamb (Per Kg)',
    100,
    'بالكيلو',
    'Per Kg',
  ),
  item('s2', 'cooking', 'تسوية كيلو محشي', 'Cooking Service: 1 Kg Mahshi', 50, 'كيلو', '1 Kg'),
  item(
    's3',
    'cooking',
    'تسوية كيلو مقليات',
    'Frying Service: 1 Kg Fried Items',
    60,
    'كيلو',
    '1 Kg',
  ),

  item(
    'd1',
    'desserts',
    'براونيز الشوكولاتة الداكنة',
    'Dark Chocolate Brownies',
    null,
    'بوكس طازج',
    'Fresh Box',
  ),
  item(
    'd2',
    'desserts',
    'تيراميسو كلاسيك',
    'Classic Espresso Tiramisu',
    350,
    'يكفي فردين',
    'Serves 2',
  ),
  item('d3', 'desserts', 'أم علي', 'Umm Ali', 75, 'فرد واحد', '1 Person'),
  item('d4', 'desserts', 'إنجلش كيك برتقال', 'Orange English Cake', 200, 'كيكة', 'Cake'),
  item('d5', 'desserts', 'سينابون', 'Cinnamon Bun', 120, 'قطعة', 'Piece'),
  item('d6', 'desserts', 'تشيز كيك', 'Cheesecake', 800, 'تكفي 6 أفراد', 'Serves 6'),
];

/**
 * Folds the exported dashboard changes into the shipped list. Known dishes keep
 * their description, art and photo; brand-new dishes are appended as custom.
 */
export function applyMenuOverrides(
  base: MenuItem[],
  overrides: Array<Partial<MenuItem> & { id: string }> = MENU_OVERRIDES,
): MenuItem[] {
  const publishedIds = new Set(base.map((entry) => entry.id));
  const overrideById = new Map(overrides.map((entry) => [entry.id, entry]));

  const merged = base.map((entry) => {
    const override = overrideById.get(entry.id);
    return override ? { ...entry, ...override, id: entry.id } : entry;
  });

  const added = overrides.flatMap((override) => {
    if (publishedIds.has(override.id) || !override.ar || !override.category) return [];
    return [
      item(
        override.id,
        override.category,
        override.ar,
        override.en || override.ar,
        override.price === undefined ? null : override.price,
        override.unitAr || 'صنف',
        override.unitEn || 'Item',
        {
          available: override.available ?? true,
          bestSeller: override.bestSeller ?? false,
          ...(override.artType ? { artType: override.artType } : {}),
          ...(override.descAr ? { descAr: override.descAr } : {}),
          ...(override.descEn ? { descEn: override.descEn } : {}),
          custom: true,
        },
      ),
    ];
  });

  return [...merged, ...added];
}

export const DEFAULT_MENU: MenuItem[] = applyMenuOverrides(BASE_MENU);
