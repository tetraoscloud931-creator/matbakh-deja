import { useState } from 'react';
import { CATEGORIES } from '../../data/menu';
import { formatMoney } from '../../lib/format';
import { useApp } from '../../state/useApp';
import type { ArtType, CategoryId } from '../../types';
import { PlusIcon, TrashIcon } from '../Icons';

interface Draft {
  price: string;
  available: boolean;
}

const artTypes: { value: ArtType; label: string }[] = [
  { value: 'mandi', label: 'مندي' },
  { value: 'bechamel', label: 'بشاميل' },
  { value: 'roqaq', label: 'رقاق' },
];

export default function MenuEditorPanel() {
  const { menu, updateMenuItem, addMenuItem, deleteCustomItem, pushToast } = useApp();
  const [search, setSearch] = useState('');
  const [overrides, setOverrides] = useState<Record<string, Partial<Draft>>>({});
  const [form, setForm] = useState({
    ar: '',
    en: '',
    category: 'grills' as CategoryId,
    price: '',
    unitAr: '',
    unitEn: '',
    artType: 'mandi' as ArtType,
    available: true,
    bestSeller: false,
  });

  const draftFor = (item: (typeof menu)[number]): Draft => ({
    price: overrides[item.id]?.price ?? (item.price === null ? '' : String(item.price)),
    available: overrides[item.id]?.available ?? item.available,
  });

  const parsePrice = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const value = Number(trimmed);
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
  };

  const publish = () => {
    for (const item of menu) {
      const draft = draftFor(item);
      updateMenuItem(item.id, { price: parsePrice(draft.price), available: draft.available });
    }
    pushToast('تم نشر الأسعار وحالة الأصناف على الموقع ✓');
  };

  const addItem = () => {
    addMenuItem({
      ar: form.ar,
      en: form.en,
      category: form.category,
      price: parsePrice(form.price),
      unitAr: form.unitAr,
      unitEn: form.unitEn,
      artType: form.artType,
      available: form.available,
      bestSeller: form.bestSeller,
    });
    setForm((current) => ({
      ...current,
      ar: '',
      en: '',
      price: '',
      unitAr: '',
      unitEn: '',
      bestSeller: false,
    }));
  };

  const normalizedSearch = search.trim().toLowerCase();
  const filtered = menu.filter(
    (item) =>
      !normalizedSearch ||
      item.ar.toLowerCase().includes(normalizedSearch) ||
      item.en.toLowerCase().includes(normalizedSearch) ||
      item.category.toLowerCase().includes(normalizedSearch),
  );

  const previewPrice = parsePrice(form.price);
  const previewCategory = CATEGORIES.find((category) => category.id === form.category);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-cream-200/10 bg-espresso-850 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-xs leading-6 text-cream-200/75">
          عدّلي أي سعر أو خلّي الصنف «خلصان»، ثم دوسي «نشر على الموقع». اتركي السعر فارغاً لو السعر على
          واتساب.
        </p>
        <button type="button" onClick={publish} className="primary-btn shrink-0">
          ✓ نشر على الموقع
        </button>
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200/10 pb-3">
          <div>
            <h3 className="font-ruqaa text-xl text-gold-300">+ إضافة صنف جديد</h3>
            <p className="mt-1 text-[11px] text-cream-300/55">
              الصنف بيظهر فوراً في المنيو وقوائم الطلب.
            </p>
          </div>
          <span className="rounded-full bg-cream-200/10 px-3 py-1 text-[10px] font-bold text-cream-200">
            معاينة فورية
          </span>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">
                  اسم الصنف (عربي) *
                </span>
                <input
                  className="field"
                  value={form.ar}
                  onChange={(e) => setForm({ ...form, ar: e.target.value })}
                  placeholder="مثال: طاجن عكاوي بالبصل"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">
                  Item name (English)
                </span>
                <input
                  className="field"
                  value={form.en}
                  onChange={(e) => setForm({ ...form, en: e.target.value })}
                  placeholder="e.g. Akkawi Beef Tagine"
                />
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">القسم</span>
                <select
                  className="field"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as CategoryId })}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.ar}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">
                  السعر (فارغ = واتساب)
                </span>
                <input
                  className="field"
                  type="number"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="480"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">
                  تفصيل إضافي (عربي)
                </span>
                <input
                  className="field"
                  value={form.unitAr}
                  onChange={(e) => setForm({ ...form, unitAr: e.target.value })}
                  placeholder="يكفي 4 أفراد"
                />
              </label>
              <label>
                <span className="mb-1 block text-[11px] font-bold text-cream-300/75">
                  Unit (English)
                </span>
                <input
                  className="field"
                  value={form.unitEn}
                  onChange={(e) => setForm({ ...form, unitEn: e.target.value })}
                  placeholder="Serves 4"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-cream-200">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-emerald-500"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                  />
                  متاح للطلب
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-gold-400"
                    checked={form.bestSeller}
                    onChange={(e) => setForm({ ...form, bestSeller: e.target.checked })}
                  />
                  الأكثر طلباً
                </label>
                <label className="flex items-center gap-2">
                  <span>النوع</span>
                  <select
                    className="field w-auto py-1"
                    value={form.artType}
                    onChange={(e) => setForm({ ...form, artType: e.target.value as ArtType })}
                  >
                    {artTypes.map((art) => (
                      <option key={art.value} value={art.value}>
                        {art.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="button" onClick={addItem} className="primary-btn">
                <PlusIcon className="h-4 w-4" />
                إضافة الصنف
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-cream-200/10 bg-espresso-900/70 p-4">
            <div className="flex items-center justify-between text-[11px] text-cream-300/60">
              <span>شكل الصنف في المنيو</span>
              <span className="font-bold text-gold-300">{previewCategory?.ar}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-cream-200/12 bg-espresso-850 p-4">
              <div className="min-w-0">
                <strong className="text-sm text-cream-50">{form.ar || 'اسم الصنف الجديد'}</strong>
                <p className="mt-1 text-[11px] text-cream-300/55">
                  {form.unitAr || 'يظهر هنا الوصف أو عدد الأفراد'}
                </p>
              </div>
              <div className="text-end">
                <span
                  className={`block text-sm font-extrabold ${previewPrice === null ? 'text-gold-300' : 'text-emerald-400'}`}
                >
                  {previewPrice === null ? 'السعر على واتساب' : formatMoney(previewPrice, 'ar')}
                </span>
                <span className="mt-1 block text-[10px] font-bold text-cream-300/50">
                  {form.available ? 'متاح' : 'خلصان'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <input
        className="field"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="دوّري على صنف..."
        aria-label="البحث في المنيو"
      />

      {filtered.length === 0 ? (
        <div className="panel p-8 text-center text-sm text-cream-300/60">لا توجد أصناف مطابقة.</div>
      ) : (
        CATEGORIES.map((category) => {
          const items = filtered.filter((item) => item.category === category.id);
          if (items.length === 0) return null;
          return (
            <section key={category.id} className="panel p-5">
              <h4 className="mb-3 border-b border-cream-200/10 pb-2 font-ruqaa text-2xl text-cream-50">
                {category.ar}
              </h4>
              <div className="divide-y divide-cream-200/10">
                {items.map((item) => {
                  const draft = draftFor(item);
                  return (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <strong className="text-sm text-cream-50">{item.ar}</strong>
                        <p className="text-[11px] text-cream-300/50">{item.unitAr}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          className="field w-24 py-1.5 text-center"
                          type="number"
                          min="0"
                          value={draft.price}
                          onChange={(e) =>
                            setOverrides((current) => ({
                              ...current,
                              [item.id]: { ...draft, price: e.target.value },
                            }))
                          }
                          aria-label={`سعر ${item.ar}`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setOverrides((current) => ({
                              ...current,
                              [item.id]: { ...draft, available: !draft.available },
                            }))
                          }
                          className={`rounded-full border px-3 py-1.5 text-[11px] font-extrabold ${
                            draft.available
                              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                              : 'border-red-400/40 bg-red-500/10 text-red-300'
                          }`}
                        >
                          {draft.available ? 'متاح' : 'خلصان'}
                        </button>
                        {item.custom && (
                          <button
                            type="button"
                            onClick={() => deleteCustomItem(item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-red-300 hover:bg-red-500/10"
                            aria-label={`حذف ${item.ar}`}
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
