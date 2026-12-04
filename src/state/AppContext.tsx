import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  DEFAULT_BANNER,
  DEFAULT_CONTACT,
  DEFAULT_READINESS,
  DEFAULT_WA_TEMPLATE,
} from '../data/constants';
import { DEFAULT_MENU } from '../data/menu';
import { MENU_REVISION } from '../data/menuOverrides';
import { localized } from '../lib/format';
import { getMinPickupIso } from '../lib/booking';
import { normalizeContactPhotoUrl } from '../lib/contactPhoto';
import {
  getSetupKey,
  hashPin,
  isSetupKeyConfigured,
  loadPinRecord,
  savePinRecord,
  verifyPin,
  type PinRecord,
} from '../lib/pin';
import { isRecord, readStorage, writeStorage } from '../lib/storage';
import { summarizeCart, type CartSummary } from '../lib/cart';
import { AppContext } from './context';
import type {
  ArtType,
  BannerSettings,
  Cart,
  CategoryId,
  ContactIdentitySettings,
  CustomerDetails,
  DashboardOrder,
  Feast,
  Lang,
  MenuItem,
  OrderLine,
  ReadinessSettings,
  RecurringPreset,
  ToastKind,
  ToastMessage,
} from '../types';

type View = 'store' | 'dashboard';

export interface ManualOrderInput {
  name: string;
  phone: string;
  area: string;
  pickupDate: string;
  pickupTime?: string;
  itemId: string;
  qty: number;
  notes: string;
}

export interface PresetInput {
  title: string;
  customerName: string;
  area: string;
  phone: string;
  itemId: string;
  qty: number;
  notes: string;
}

export interface NewMenuItemInput {
  ar: string;
  en: string;
  category: CategoryId;
  price: number | null;
  unitAr: string;
  unitEn: string;
  available: boolean;
  bestSeller: boolean;
  artType: ArtType;
}

export interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  view: View;
  menu: MenuItem[];
  cart: Cart;
  summary: CartSummary;
  details: CustomerDetails;
  setDetail: <K extends keyof CustomerDetails>(key: K, value: CustomerDetails[K]) => void;
  banner: BannerSettings;
  readiness: ReadinessSettings;
  contact: ContactIdentitySettings;
  waTemplate: string;
  orders: DashboardOrder[];
  presets: RecurringPreset[];
  toasts: ToastMessage[];
  pinConfigured: boolean;
  setupKeyAvailable: boolean;
  addToCart: (itemId: string, qty?: number) => void;
  setQty: (itemId: string, qty: number) => void;
  toggleNuts: (itemId: string) => void;
  clearCart: () => void;
  addFeast: (feast: Feast) => void;
  addBundle: (items: OrderLine[]) => void;
  saveOrderToDashboard: () => void;
  addManualOrder: (input: ManualOrderInput) => void;
  updateOrderStatus: (orderId: string, status: DashboardOrder['status']) => void;
  deleteOrder: (orderId: string) => void;
  createPreset: (input: PresetInput) => void;
  applyPreset: (presetId: string) => void;
  deletePreset: (presetId: string) => void;
  updateMenuItem: (itemId: string, patch: Partial<MenuItem>) => void;
  addMenuItem: (input: NewMenuItemInput) => void;
  deleteCustomItem: (itemId: string) => void;
  saveWaTemplate: (template: string) => void;
  setBanner: (patch: Partial<BannerSettings>) => void;
  setReadiness: (patch: Partial<ReadinessSettings>) => void;
  setContact: (patch: Partial<ContactIdentitySettings>) => void;
  unlockDashboard: (pin: string) => Promise<boolean>;
  setupDashboardPin: (setupKey: string, pin: string) => Promise<boolean>;
  resetDashboardPin: (setupKey: string, pin: string) => Promise<boolean>;
  changeDashboardPin: (currentPin: string, newPin: string) => Promise<boolean>;
  lockDashboard: () => void;
  pushToast: (message: string, kind?: ToastKind) => void;
  dismissToast: (id: number) => void;
}

const KEYS = {
  lang: 'matbakh-deja:v1:lang',
  menu: 'matbakh-deja:v1:menu',
  menuRevision: 'matbakh-deja:v1:menu-revision',
  cart: 'matbakh-deja:v1:cart',
  banner: 'matbakh-deja:v1:banner',
  readiness: 'matbakh-deja:v1:readiness',
  contact: 'matbakh-deja:v1:contact',
  template: 'matbakh-deja:v1:wa-template',
  orders: 'matbakh-deja:v1:orders',
  presets: 'matbakh-deja:v1:presets',
};

const EMPTY_DETAILS: CustomerDetails = {
  name: '',
  area: '',
  phone: '',
  date: '',
  time: '',
  notes: '',
};

function isLang(value: unknown): value is Lang {
  return value === 'ar' || value === 'en';
}

function isMenu(value: unknown): value is MenuItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.id === 'string' &&
        typeof entry.category === 'string' &&
        typeof entry.ar === 'string' &&
        typeof entry.en === 'string' &&
        (entry.price === null || typeof entry.price === 'number') &&
        typeof entry.available === 'boolean',
    )
  );
}

function isCart(value: unknown): value is Cart {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (entry) =>
        isRecord(entry) && typeof entry.qty === 'number' && typeof entry.nuts === 'boolean',
    )
  );
}

function isBanner(value: unknown): value is BannerSettings {
  return isRecord(value) && typeof value.enabled === 'boolean' && typeof value.ar === 'string';
}

function isReadiness(value: unknown): value is ReadinessSettings {
  return isRecord(value) && typeof value.mode === 'string' && typeof value.msgAr === 'string';
}

function isContact(value: unknown): value is ContactIdentitySettings {
  return (
    isRecord(value) &&
    typeof value.photoUrl === 'string' &&
    normalizeContactPhotoUrl(value.photoUrl) !== null &&
    typeof value.nameAr === 'string' &&
    typeof value.nameEn === 'string'
  );
}

function isOrderLine(value: unknown): value is OrderLine {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.qty === 'number' &&
    typeof value.unitPrice === 'number' &&
    typeof value.lineTotal === 'number'
  );
}

function isOrder(value: unknown): value is DashboardOrder {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.customerName === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isOrderLine)
  );
}

function isPreset(value: unknown): value is RecurringPreset {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    Array.isArray(value.items) &&
    value.items.every(isOrderLine)
  );
}

function shortId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase().slice(-7)}`;
}

/**
 * Returning visitors keep their local menu, so new dishes and freshly confirmed
 * prices have to be folded into what they already have saved.
 */
const PRICE_FIXES: Record<string, { from: number; to: number }> = {
  // The sweet & sour kilo went up after the first price list was saved.
  c11: { from: 550, to: 650 },
};

function syncMenuWithDefaults(stored: MenuItem[]): MenuItem[] {
  const defaults = new Map(DEFAULT_MENU.map((entry) => [entry.id, entry]));
  const merged = stored.map((entry) => {
    const fallback = defaults.get(entry.id);
    if (fallback && entry.price === null && fallback.price !== null) {
      return { ...entry, price: fallback.price, unitAr: fallback.unitAr, unitEn: fallback.unitEn };
    }
    const fix = PRICE_FIXES[entry.id];
    if (fix && entry.price === fix.from) {
      return { ...entry, price: fix.to };
    }
    return entry;
  });
  const known = new Set(merged.map((entry) => entry.id));
  return [...merged, ...DEFAULT_MENU.filter((entry) => !known.has(entry.id))];
}

/**
 * Published dashboard edits reach visitors who already have a saved copy by
 * bumping the revision on deploy. Their own added dishes and uploaded photos
 * survive; everything else is refreshed from the published menu.
 */
function hydrateMenu(stored: MenuItem[], storedRevision: string): MenuItem[] {
  if (storedRevision === MENU_REVISION) return syncMenuWithDefaults(stored);

  const photos = new Map(
    stored.flatMap((entry) => (entry.imageUrl ? [[entry.id, entry.imageUrl] as const] : [])),
  );
  const ownDishes = stored.filter(
    (entry) => entry.custom && !DEFAULT_MENU.some((published) => published.id === entry.id),
  );

  return [
    ...DEFAULT_MENU.map((entry) => {
      const imageUrl = photos.get(entry.id);
      return imageUrl ? { ...entry, imageUrl } : entry;
    }),
    ...ownDishes,
  ];
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => readStorage<Lang>(KEYS.lang, 'ar', isLang));
  const [menu, setMenu] = useState<MenuItem[]>(() => {
    const stored = readStorage<MenuItem[]>(KEYS.menu, DEFAULT_MENU, isMenu);
    const revision = readStorage<string>(
      KEYS.menuRevision,
      '',
      (value): value is string => typeof value === 'string',
    );
    return hydrateMenu(stored, revision);
  });
  const [cart, setCart] = useState<Cart>(() => readStorage<Cart>(KEYS.cart, {}, isCart));
  const [banner, setBannerState] = useState<BannerSettings>(() =>
    readStorage<BannerSettings>(KEYS.banner, DEFAULT_BANNER, isBanner),
  );
  const [readiness, setReadinessState] = useState<ReadinessSettings>(() =>
    readStorage<ReadinessSettings>(KEYS.readiness, DEFAULT_READINESS, isReadiness),
  );
  const [contact, setContactState] = useState<ContactIdentitySettings>(() =>
    readStorage<ContactIdentitySettings>(KEYS.contact, DEFAULT_CONTACT, isContact),
  );
  const [waTemplate, setWaTemplateState] = useState<string>(() =>
    readStorage<string>(KEYS.template, DEFAULT_WA_TEMPLATE, (value) => typeof value === 'string'),
  );
  const [orders, setOrders] = useState<DashboardOrder[]>(() =>
    readStorage<DashboardOrder[]>(
      KEYS.orders,
      [],
      (value) => Array.isArray(value) && value.every(isOrder),
    ),
  );
  const [presets, setPresets] = useState<RecurringPreset[]>(() =>
    readStorage<RecurringPreset[]>(
      KEYS.presets,
      [],
      (value) => Array.isArray(value) && value.every(isPreset),
    ),
  );
  const [details, setDetails] = useState<CustomerDetails>(EMPTY_DETAILS);
  const [view, setView] = useState<View>('store');
  const [pinRecord, setPinRecord] = useState<PinRecord | null>(() => loadPinRecord());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastTimers = useRef<number[]>([]);

  useEffect(() => writeStorage(KEYS.lang, lang), [lang]);
  useEffect(() => {
    writeStorage(KEYS.menu, menu);
    writeStorage(KEYS.menuRevision, MENU_REVISION);
  }, [menu]);
  useEffect(() => writeStorage(KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(KEYS.banner, banner), [banner]);
  useEffect(() => writeStorage(KEYS.readiness, readiness), [readiness]);
  useEffect(() => writeStorage(KEYS.contact, contact), [contact]);
  useEffect(() => writeStorage(KEYS.template, waTemplate), [waTemplate]);
  useEffect(() => writeStorage(KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(KEYS.presets, presets), [presets]);
  useEffect(() => savePinRecord(pinRecord), [pinRecord]);
  useEffect(() => () => toastTimers.current.forEach(window.clearTimeout), []);

  const summary = useMemo(() => summarizeCart(menu, cart, lang), [menu, cart, lang]);

  const pushToast = useCallback((message: string, kind: ToastKind = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current, { id, message, kind }]);
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
    toastTimers.current.push(timer);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
  }, []);

  const toggleLang = useCallback(() => setLang(lang === 'ar' ? 'en' : 'ar'), [lang, setLang]);

  const setDetail = useCallback(
    <K extends keyof CustomerDetails>(key: K, value: CustomerDetails[K]) => {
      setDetails((current) => ({ ...current, [key]: value }));
    },
    [],
  );

  const addToCart = useCallback(
    (itemId: string, qty = 1) => {
      const target = menu.find((item) => item.id === itemId);
      if (!target || !target.available || qty <= 0) return;
      setCart((current) => {
        const existing = current[itemId] ?? { qty: 0, nuts: false };
        return {
          ...current,
          [itemId]: {
            qty: Math.min(99, existing.qty + qty),
            nuts: existing.nuts || Boolean(target.hasNutsOption && qty > 0),
          },
        };
      });
      pushToast(
        localized(lang, `تمت إضافة «${target.ar}» إلى السلة`, `Added "${target.en}" to your order`),
      );
    },
    [lang, menu, pushToast],
  );

  const setQty = useCallback((itemId: string, qty: number) => {
    setCart((current) => {
      const next = { ...current };
      if (qty <= 0) delete next[itemId];
      else next[itemId] = { ...(next[itemId] ?? { nuts: false }), qty: Math.min(99, qty) };
      return next;
    });
  }, []);

  const toggleNuts = useCallback((itemId: string) => {
    setCart((current) => {
      const entry = current[itemId];
      if (!entry) return current;
      return { ...current, [itemId]: { ...entry, nuts: !entry.nuts } };
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
    pushToast(localized(lang, 'تم مسح السلة', 'Order cleared'));
  }, [lang, pushToast]);

  const addBundle = useCallback(
    (items: OrderLine[]) => {
      const usable = items.filter((line) =>
        menu.some((item) => item.id === line.id && item.available),
      );
      if (usable.length === 0) {
        pushToast(
          localized(
            lang,
            'الأصناف المقترحة غير متاحة حالياً',
            'The suggested items are currently unavailable',
          ),
          'error',
        );
        return;
      }
      setCart((current) => {
        const next = { ...current };
        for (const line of usable) {
          const existing = next[line.id] ?? { qty: 0, nuts: false };
          next[line.id] = { qty: Math.min(99, existing.qty + line.qty), nuts: existing.nuts };
        }
        return next;
      });
      pushToast(
        localized(lang, 'تمت إضافة الاقتراح للطلب ✓', 'Suggested bundle added to your order ✓'),
      );
    },
    [lang, menu, pushToast],
  );

  const addFeast = useCallback(
    (feast: Feast) => {
      addBundle(
        feast.items.map((line) => ({
          id: line.itemId,
          name: localized(lang, line.labelAr, line.labelEn),
          qty: line.qty,
          unitPrice: 0,
          lineTotal: 0,
          priceOnWa: false,
          nuts: false,
        })),
      );
    },
    [addBundle, lang],
  );

  const saveOrderToDashboard = useCallback(() => {
    const name = details.name.trim();
    if (!name) {
      pushToast(
        localized(
          lang,
          'من فضلك اكتب الاسم والمنطقة الأول',
          'Please enter your name and area first',
        ),
        'error',
      );
      return;
    }
    if (summary.lines.length === 0 && !details.notes.trim()) {
      pushToast(
        localized(
          lang,
          'اختار صنف من المنيو أو اكتب طلبك الخاص الأول',
          'Please select an item or write a custom note first',
        ),
        'error',
      );
      return;
    }

    const lines: OrderLine[] =
      summary.lines.length > 0
        ? summary.lines
        : [
            {
              id: 'custom-note',
              name: details.notes.trim(),
              qty: 1,
              unitPrice: 0,
              lineTotal: 0,
              priceOnWa: true,
              nuts: false,
            },
          ];

    const order: DashboardOrder = {
      id: shortId('ORD'),
      createdAt: new Date().toISOString(),
      customerName: name,
      phone: details.phone.trim(),
      area: details.area.trim() || localized(lang, 'القاهرة', 'Cairo'),
      pickupDate: details.date || getMinPickupIso(),
      pickupTime: details.time || undefined,
      items: lines,
      total: summary.total,
      notes: details.notes.trim(),
      status: 'new',
    };

    setOrders((current) => [order, ...current]);
    setCart({});
    setDetails((current) => ({ ...current, notes: '' }));
    pushToast(
      localized(lang, 'تم تسجيل الطلب في لوحة مريم ✓', 'Order saved to Mariam’s dashboard ✓'),
    );
  }, [details, lang, pushToast, summary]);

  const addManualOrder = useCallback(
    (input: ManualOrderInput) => {
      const name = input.name.trim();
      const target = menu.find((item) => item.id === input.itemId);
      if (!name || !target) {
        pushToast('اكتب اسم العميل واختار صنفاً صحيحاً', 'error');
        return;
      }
      const qty = Math.max(1, Math.floor(input.qty) || 1);
      const unitPrice = target.price ?? 0;
      const order: DashboardOrder = {
        id: shortId('WA'),
        createdAt: new Date().toISOString(),
        customerName: name,
        phone: input.phone.trim(),
        area: input.area.trim() || 'القاهرة',
        pickupDate: input.pickupDate || getMinPickupIso(),
        pickupTime: input.pickupTime || undefined,
        items: [
          {
            id: target.id,
            name: target.ar,
            qty,
            unitPrice,
            lineTotal: unitPrice * qty,
            priceOnWa: target.price === null,
            nuts: false,
          },
        ],
        total: unitPrice * qty,
        notes: input.notes.trim(),
        status: 'new',
      };
      setOrders((current) => [order, ...current]);
      pushToast('تمت إضافة الطلب ✓');
    },
    [menu, pushToast],
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: DashboardOrder['status']) => {
      setOrders((current) =>
        current.map((order) => (order.id === orderId ? { ...order, status } : order)),
      );
      pushToast('تم تحديث حالة الطلب');
    },
    [pushToast],
  );

  const deleteOrder = useCallback(
    (orderId: string) => {
      setOrders((current) => current.filter((order) => order.id !== orderId));
      pushToast('تم حذف الطلب');
    },
    [pushToast],
  );

  const createPreset = useCallback(
    (input: PresetInput) => {
      const title = input.title.trim();
      const target = menu.find((item) => item.id === input.itemId);
      if (!title || !target) {
        pushToast('اكتب اسم الطلب المتكرر واختار صنفاً', 'error');
        return;
      }
      const qty = Math.max(1, Math.floor(input.qty) || 1);
      const unitPrice = target.price ?? 0;
      const preset: RecurringPreset = {
        id: shortId('REC'),
        title,
        customerName: input.customerName.trim() || title,
        area: input.area.trim() || 'القاهرة',
        phone: input.phone.trim(),
        items: [
          {
            id: target.id,
            name: target.ar,
            qty,
            unitPrice,
            lineTotal: unitPrice * qty,
            priceOnWa: target.price === null,
            nuts: false,
          },
        ],
        total: unitPrice * qty,
        notes: input.notes.trim(),
      };
      setPresets((current) => [preset, ...current]);
      pushToast('تم حفظ الطلب المتكرر ✓');
    },
    [menu, pushToast],
  );

  const applyPreset = useCallback(
    (presetId: string) => {
      const preset = presets.find((entry) => entry.id === presetId);
      if (!preset) return;
      const order: DashboardOrder = {
        id: shortId('RORD'),
        createdAt: new Date().toISOString(),
        customerName: preset.customerName,
        phone: preset.phone,
        area: preset.area,
        pickupDate: getMinPickupIso(),
        items: preset.items,
        total: preset.total,
        notes: preset.notes,
        status: 'new',
      };
      setOrders((current) => [order, ...current]);
      pushToast(`تمت إضافة «${preset.title}» إلى الطلبات ✓`);
    },
    [presets, pushToast],
  );

  const deletePreset = useCallback(
    (presetId: string) => {
      setPresets((current) => current.filter((preset) => preset.id !== presetId));
      pushToast('تم حذف القالب المتكرر');
    },
    [pushToast],
  );

  const updateMenuItem = useCallback((itemId: string, patch: Partial<MenuItem>) => {
    setMenu((current) =>
      current.map((item) => (item.id === itemId ? { ...item, ...patch, id: item.id } : item)),
    );
  }, []);

  const addMenuItem = useCallback(
    (input: NewMenuItemInput) => {
      if (!input.ar.trim()) {
        pushToast('اكتب اسم الصنف الأول', 'error');
        return;
      }
      const item: MenuItem = {
        id: `custom-${Date.now()}`,
        category: input.category,
        ar: input.ar.trim(),
        en: input.en.trim() || input.ar.trim(),
        price: input.price,
        unitAr: input.unitAr.trim() || 'صنف',
        unitEn: input.unitEn.trim() || 'Item',
        available: input.available,
        bestSeller: input.bestSeller,
        artType: input.artType,
        custom: true,
      };
      setMenu((current) => [...current, item]);
      pushToast(`تمت إضافة «${item.ar}» ونشره في المنيو ✓`);
    },
    [pushToast],
  );

  const deleteCustomItem = useCallback(
    (itemId: string) => {
      if (!itemId.startsWith('custom-')) return;
      setMenu((current) => current.filter((item) => item.id !== itemId));
      setCart((current) => {
        const next = { ...current };
        delete next[itemId];
        return next;
      });
      pushToast('تم حذف الصنف المضاف');
    },
    [pushToast],
  );

  const saveWaTemplate = useCallback(
    (template: string) => {
      setWaTemplateState(template);
      pushToast('تم حفظ قالب رسالة واتساب ✓');
    },
    [pushToast],
  );

  const setBanner = useCallback((patch: Partial<BannerSettings>) => {
    setBannerState((current) => ({ ...current, ...patch }));
  }, []);

  const setReadiness = useCallback((patch: Partial<ReadinessSettings>) => {
    setReadinessState((current) => ({ ...current, ...patch }));
  }, []);

  const setContact = useCallback((patch: Partial<ContactIdentitySettings>) => {
    setContactState((current) => ({ ...current, ...patch }));
  }, []);

  const unlockDashboard = useCallback(
    async (pin: string) => {
      const valid = await verifyPin(pin.trim(), pinRecord);
      if (valid) {
        setView('dashboard');
        pushToast('أهلاً يا مريم في لوحة التحكم');
      }
      return valid;
    },
    [pinRecord, pushToast],
  );

  const configurePin = useCallback(
    async (setupKey: string, pin: string, requireCurrent: boolean) => {
      const expected = getSetupKey();
      const cleanPin = pin.trim();
      if (!expected || setupKey.trim() !== expected || cleanPin.length < 6) return false;
      if (requireCurrent && (await verifyPin(cleanPin, pinRecord))) return false;
      setPinRecord(await hashPin(cleanPin));
      setView('dashboard');
      pushToast('تم تحديث الرقم السري بنجاح ✓');
      return true;
    },
    [pinRecord, pushToast],
  );

  const setupDashboardPin = useCallback(
    (setupKey: string, pin: string) => configurePin(setupKey, pin, false),
    [configurePin],
  );

  const resetDashboardPin = useCallback(
    (setupKey: string, pin: string) => configurePin(setupKey, pin, true),
    [configurePin],
  );

  const changeDashboardPin = useCallback(
    async (currentPin: string, newPin: string) => {
      if (!(await verifyPin(currentPin.trim(), pinRecord)) || newPin.trim().length < 6)
        return false;
      setPinRecord(await hashPin(newPin.trim()));
      pushToast('تم تغيير الرقم السري ✓');
      return true;
    },
    [pinRecord, pushToast],
  );

  const lockDashboard = useCallback(() => setView('store'), []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      view,
      menu,
      cart,
      summary,
      details,
      setDetail,
      banner,
      readiness,
      contact,
      waTemplate,
      orders,
      presets,
      toasts,
      pinConfigured: Boolean(pinRecord),
      setupKeyAvailable: isSetupKeyConfigured(),
      addToCart,
      setQty,
      toggleNuts,
      clearCart,
      addFeast,
      addBundle,
      saveOrderToDashboard,
      addManualOrder,
      updateOrderStatus,
      deleteOrder,
      createPreset,
      applyPreset,
      deletePreset,
      updateMenuItem,
      addMenuItem,
      deleteCustomItem,
      saveWaTemplate,
      setBanner,
      setReadiness,
      setContact,
      unlockDashboard,
      setupDashboardPin,
      resetDashboardPin,
      changeDashboardPin,
      lockDashboard,
      pushToast,
      dismissToast,
    }),
    [
      lang,
      setLang,
      toggleLang,
      view,
      menu,
      cart,
      summary,
      details,
      setDetail,
      banner,
      readiness,
      contact,
      waTemplate,
      orders,
      presets,
      toasts,
      pinRecord,
      addToCart,
      setQty,
      toggleNuts,
      clearCart,
      addFeast,
      addBundle,
      saveOrderToDashboard,
      addManualOrder,
      updateOrderStatus,
      deleteOrder,
      createPreset,
      applyPreset,
      deletePreset,
      updateMenuItem,
      addMenuItem,
      deleteCustomItem,
      saveWaTemplate,
      setBanner,
      setReadiness,
      setContact,
      unlockDashboard,
      setupDashboardPin,
      resetDashboardPin,
      changeDashboardPin,
      lockDashboard,
      pushToast,
      dismissToast,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
