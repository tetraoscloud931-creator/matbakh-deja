import { useMemo, useState, type ChangeEvent } from 'react';
import { CATEGORIES, DEFAULT_MENU } from '../../data/menu';
import { formatMoney } from '../../lib/format';
import { collectMenuChanges } from '../../lib/menuChanges';
import { fileToMenuPhoto, normalizeMenuPhotoUrl } from '../../lib/menuPhoto';
import { useApp } from '../../state/useApp';
import type { ArtType, CategoryId, MenuItem } from '../../types';
import { CopyIcon, PhotoIcon, PlusIcon, TrashIcon } from '../Icons';
import MenuItemPhoto from '../MenuItemPhoto';

const artTypes: { value: ArtType; label: string }[] = [
  { value: 'mandi', label: 'مندي' },
  { value: 'bechamel', label: 'بشاميل' },
  { value: 'roqaq', label: 'رقاق' },
];

function parsePrice(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
}

function photoErrorMessage(error: unknown) {
  const code = error instanceof Error ? error.message : '';
  if (code === 'TOO_LARGE') return 'الصورة كبيرة أوي — الحد الأقصى 6 ميجا.';
  if (code === 'UNSUPPORTED_TYPE') return 'الصيغة مش مدعومة — JPG أو PNG أو WebP بس.';
  return 'الصورة دي مش مقروءة — جرّب صورة تانية.';
}

const initialForm = {
  ar: '',
  en: '',
  category: 'grills' as CategoryId,
  price: '',
  unitAr: '',
  unitEn: '',
  artType: 'mandi' as ArtType,
  available: true,
  bestSeller: false,
};

export default function MenuEditorPanel() {
  const { menu, updateMenuItem, addMenuItem, deleteCustomItem, lockDashboard, pushToast } =
    useApp();
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(initialForm);
  const [photoEditorId, setPhotoEditorId] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoMessage, setPhotoMessage] = useState('');
  const [photoBusyId, setPhotoBusyId] = useState<string | null>(null);
  const [savingToCode, setSavingToCode] = useState(false);

  const defaultsById = useMemo(() => new Map(DEFAULT_MENU.map((item) => [item.id, item])), []);
  const changes = useMemo(() => collectMenuChanges(menu), [menu]);
  const changedIds = useMemo(() => new Set(changes.map((change) => change.id)), [changes]);
  const photoDrafts = useMemo(
    () => menu.filter((item) => item.imageUrl?.startsWith('data:')),
    [menu],
  );
  const hasPendingWork = changes.length > 0 || photoDrafts.length > 0;
  const pendingLabel = [
    changes.length ? `${changes.length} تعديل` : '',
    photoDrafts.length ? `${photoDrafts.length} صورة` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const togglePhotoEditor = (itemId: string) => {
    setPhotoEditorId((current) => (current === itemId ? null : itemId));
    setPhotoUrl('');
    setPhotoMessage('');
  };

  const handleItemPhotoUpload = async (itemId: string, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPhotoBusyId(itemId);
    setPhotoMessage('');
    try {
      const dataUrl = await fileToMenuPhoto(file);
      updateMenuItem(itemId, { imageUrl: dataUrl });
      setPhotoUrl('');
      setPhotoMessage('تم حفظ صورة الصنف ✓');
      pushToast('تم تحديث صورة الصنف ✓');
    } catch (error) {
      const message = photoErrorMessage(error);
      setPhotoMessage(message);
      pushToast(message, 'error');
    } finally {
      setPhotoBusyId(null);
      event.target.value = '';
    }
  };

  const applyItemPhotoUrl = (itemId: string) => {
    const normalized = normalizeMenuPhotoUrl(photoUrl);
    if (normalized === null) {
      setPhotoMessage('الرابط لازم يبدأ بـ https:// أو يكون مسار داخلي زي /dishes/photo.jpg.');
      return;
    }
    updateMenuItem(itemId, { imageUrl: normalized });
    setPhotoUrl(normalized.startsWith('data:') ? '' : normalized);
    setPhotoMessage(normalized ? 'تم حفظ رابط الصورة ✓' : 'تم مسح صورة الصنف.');
    pushToast(normalized ? 'تم تحديث صورة الصنف ✓' : 'تم مسح صورة الصنف');
  };

  const clearItemPhoto = (itemId: string) => {
    updateMenuItem(itemId, { imageUrl: '' });
    setPhotoUrl('');
    setPhotoMessage('تم مسح صورة الصنف.');
    pushToast('تم مسح صورة الصنف');
  };

  const revertItem = (item: MenuItem) => {
    const original = defaultsById.get(item.id);
    if (!original) return;
    updateMenuItem(item.id, {
      ar: original.ar,
      en: original.en,
      price: original.price,
      unitAr: original.unitAr,
      unitEn: original.unitEn,
      available: original.available,
    });
    pushToast(`تم استرجاع «${original.ar}» زي ما كان`);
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

  const exportPayload = () =>
    JSON.stringify({ exportedAt: new Date().toISOString(), changes }, null, 2);

  const downloadChanges = () => {
    if (changes.length === 0) {
      pushToast('مفيش تعديلات جديدة تتنزّل', 'error');
      return;
    }
    const blob = new Blob([exportPayload()], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `matbakh-deja-menu-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    pushToast('تم تنزيل ملف التعديلات ✓');
  };

  const copyChanges = async () => {
    if (changes.length === 0) {
      pushToast('مفيش تعديلات جديدة تتنقل', 'error');
      return;
    }
    try {
      await navigator.clipboard.writeText(exportPayload());
      pushToast('تم نسخ التعديلات ✓');
    } catch {
      pushToast('النسخ مش متاح هنا — نزّلي الملف بدل منه', 'error');
    }
  };

  const saveToCode = async () => {
    if (!hasPendingWork) {
      pushToast('مفيش تعديلات جديدة تتحفظ', 'error');
      return;
    }
    setSavingToCode(true);
    try {
      const photos = photoDrafts.map((item) => ({
        id: item.id,
        dataUrl: item.imageUrl as string,
      }));
      const response = await fetch('/__menu/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ exportedAt: new Date().toISOString(), changes, photos }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        photos?: { id: string; path: string }[];
      };
      if (!response.ok || !result.ok) throw new Error(result.error ?? 'save failed');
      for (const photo of result.photos ?? []) {
        updateMenuItem(photo.id, { imageUrl: photo.path });
      }
      pushToast('تم حفظ التعديلات والصور في كود الموقع ✓');
    } catch {
      pushToast('الحفظ المباشر شغال على النسخة المحلية بس — نزّلي الملف وابعتهولنا', 'error');
    } finally {
      setSavingToCode(false);
    }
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
      <section className="rounded-2xl border border-gold-400/25 bg-gold-400/5 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-ruqaa text-2xl text-cream-50">تحكم المنيو — اسم وسعر</h3>
            <p className="mt-2 text-xs leading-6 text-cream-200/80">
              عدّلي اسم أي صنف أو سعره أو وصف الوحدة، والتعديل بيتحفظ على الجهاز ده وبيظهر فوراً في
              المنيو عندك. على النسخة المحلية اضغطي «حفظ في الكود» والتعديل بيتكتب في ملف المصدر على
              طول، والصور اللي رفعتيها بتترفع معاه كملفات في الموقع. على الموقع المنشور نزّلي ملف
              التعديلات وابعتهولنا عشان نرفعه.
            </p>
          </div>
          <span className="rounded-full bg-espresso-950/60 px-3 py-1.5 text-[11px] font-extrabold text-gold-300">
            {hasPendingWork ? `${pendingLabel} محفوظ محلياً` : 'مفيش تعديلات'}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={saveToCode}
              disabled={!hasPendingWork || savingToCode}
              className="primary-btn disabled:cursor-not-allowed disabled:opacity-40"
            >
              {savingToCode ? 'بنحفظ…' : 'حفظ في الكود'}
            </button>
          )}
          <button
            type="button"
            onClick={downloadChanges}
            disabled={changes.length === 0}
            className="ghost-btn disabled:cursor-not-allowed disabled:opacity-40"
          >
            تنزيل التعديلات
          </button>
          <button
            type="button"
            onClick={copyChanges}
            disabled={changes.length === 0}
            className="ghost-btn disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CopyIcon className="h-4 w-4" />
            نسخ التعديلات
          </button>
          <button type="button" onClick={lockDashboard} className="ghost-btn">
            شوف المنيو زي ما بقى
          </button>
        </div>
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200/10 pb-3">
          <div>
            <h3 className="font-ruqaa text-xl text-gold-300">+ إضافة صنف جديد</h3>
            <p className="mt-1 text-[11px] text-cream-300/55">
              الصنف بيظهر فوراً في المنيو وقوائم الطلب.
            </p>
          </div>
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
                  dir="rtl"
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
                  dir="ltr"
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
                  تفصيل الوحدة (عربي)
                </span>
                <input
                  className="field"
                  dir="rtl"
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
                  dir="ltr"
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
            <section key={category.id} className="panel p-4 sm:p-5">
              <h4 className="mb-1 border-b border-cream-200/10 pb-2 font-ruqaa text-2xl text-cream-50">
                {category.ar}
              </h4>
              <div className="divide-y divide-cream-200/10">
                {items.map((item) => {
                  const changed = changedIds.has(item.id);
                  const original = defaultsById.get(item.id);
                  return (
                    <div key={item.id} className="py-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <button
                          type="button"
                          onClick={() => togglePhotoEditor(item.id)}
                          aria-expanded={photoEditorId === item.id}
                          aria-label={`${item.imageUrl ? 'تغيير صورة' : 'إضافة صورة'} ${item.ar}`}
                          className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-cream-200/15 transition hover:border-gold-400/50"
                        >
                          <MenuItemPhoto
                            item={item}
                            className="h-full w-full"
                            showPlaceholderLabel={false}
                            decorative
                          />
                          <span className="absolute bottom-1 end-1 flex h-6 w-6 items-center justify-center rounded-full bg-espresso-950/80 text-cream-100 ring-1 ring-cream-200/20">
                            <PhotoIcon className="h-3.5 w-3.5" />
                          </span>
                        </button>

                        <div className="min-w-0 flex-1 space-y-2.5">
                          <div className="grid gap-2 sm:grid-cols-2">
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold text-cream-300/55">
                                الاسم العربي
                              </span>
                              <input
                                className="field"
                                dir="rtl"
                                value={item.ar}
                                onChange={(e) => updateMenuItem(item.id, { ar: e.target.value })}
                                aria-label={`اسم ${item.ar}`}
                              />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold text-cream-300/55">
                                English name
                              </span>
                              <input
                                className="field"
                                dir="ltr"
                                value={item.en}
                                onChange={(e) => updateMenuItem(item.id, { en: e.target.value })}
                                aria-label={`English name for ${item.ar}`}
                              />
                            </label>
                          </div>

                          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold text-cream-300/55">
                                السعر (فارغ = واتساب)
                              </span>
                              <input
                                className="field"
                                type="number"
                                min="0"
                                value={item.price === null ? '' : item.price}
                                onChange={(e) =>
                                  updateMenuItem(item.id, { price: parsePrice(e.target.value) })
                                }
                                aria-label={`سعر ${item.ar}`}
                              />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold text-cream-300/55">
                                الوحدة بالعربي
                              </span>
                              <input
                                className="field"
                                dir="rtl"
                                value={item.unitAr}
                                onChange={(e) =>
                                  updateMenuItem(item.id, { unitAr: e.target.value })
                                }
                                aria-label={`وحدة ${item.ar}`}
                              />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-[10px] font-bold text-cream-300/55">
                                Unit (English)
                              </span>
                              <input
                                className="field"
                                dir="ltr"
                                value={item.unitEn}
                                onChange={(e) =>
                                  updateMenuItem(item.id, { unitEn: e.target.value })
                                }
                                aria-label={`English unit for ${item.ar}`}
                              />
                            </label>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateMenuItem(item.id, { available: !item.available })
                              }
                              className={`rounded-full border px-3 py-1.5 text-[11px] font-extrabold ${
                                item.available
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                  : 'border-red-400/40 bg-red-500/10 text-red-300'
                              }`}
                            >
                              {item.available ? 'متاح' : 'خلصان'}
                            </button>
                            {changed && original && (
                              <button
                                type="button"
                                onClick={() => revertItem(item)}
                                className="rounded-full border border-cream-200/15 px-3 py-1.5 text-[11px] font-extrabold text-cream-300 hover:border-gold-400/40 hover:text-gold-300"
                              >
                                استرجاع الأصلي
                              </button>
                            )}
                            {changed && (
                              <span className="text-[10px] font-bold text-gold-300">معدّل</span>
                            )}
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
                      </div>

                      {photoEditorId === item.id && (
                        <div className="mt-3 rounded-2xl border border-cream-200/10 bg-espresso-900/50 p-3">
                          <div className="flex flex-col gap-3 sm:flex-row">
                            <MenuItemPhoto
                              item={item}
                              className="aspect-[16/10] w-full rounded-xl border border-cream-200/10 sm:w-44"
                              showPlaceholderLabel={false}
                            />
                            <div className="min-w-0 flex-1 space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <label className="ghost-btn cursor-pointer">
                                  {photoBusyId === item.id
                                    ? 'بنجهّز الصورة…'
                                    : item.imageUrl
                                      ? 'استبدال الصورة'
                                      : 'رفع صورة من الجهاز'}
                                  <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="sr-only"
                                    onChange={(event) => handleItemPhotoUpload(item.id, event)}
                                    disabled={photoBusyId === item.id}
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => clearItemPhoto(item.id)}
                                  disabled={!item.imageUrl}
                                  className="ghost-btn disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  إزالة الصورة
                                </button>
                              </div>

                              <form
                                onSubmit={(event) => {
                                  event.preventDefault();
                                  applyItemPhotoUrl(item.id);
                                }}
                                className="flex flex-col gap-2 sm:flex-row"
                              >
                                <label className="min-w-0 flex-1">
                                  <span className="sr-only">رابط صورة {item.ar}</span>
                                  <input
                                    className="field"
                                    dir="ltr"
                                    inputMode="url"
                                    placeholder="https://example.com/dish.jpg"
                                    value={photoUrl}
                                    onChange={(event) => setPhotoUrl(event.target.value)}
                                  />
                                </label>
                                <button type="submit" className="ghost-btn shrink-0">
                                  استخدام الرابط
                                </button>
                              </form>

                              <p className="text-[11px] leading-5 text-cream-300/50">
                                JPG / PNG / WebP — أقل من 6 ميجا. الصورة بتتقص 16:10 وتظهر واضحة في
                                كارت الصنف.
                              </p>
                              {photoMessage && (
                                <p role="status" className="text-xs font-bold text-gold-300">
                                  {photoMessage}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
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
