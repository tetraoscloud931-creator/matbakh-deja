import { useState } from 'react';
import { formatNumber } from '../../lib/format';
import { useApp } from '../../state/useApp';
import { TrashIcon } from '../Icons';

export default function RecurringPanel() {
  const { menu, presets, createPreset, applyPreset, deletePreset } = useApp();
  const [form, setForm] = useState({
    title: '',
    customerName: '',
    area: '',
    phone: '',
    itemId: '',
    qty: '1',
    notes: '',
  });

  const setField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = () => {
    createPreset({ ...form, itemId: form.itemId || menu[0]?.id || '', qty: Number(form.qty) });
    setForm((current) => ({ ...current, title: '', customerName: '', notes: '', qty: '1' }));
  };

  return (
    <div className="space-y-6">
      <section className="panel p-5 sm:p-6">
        <h3 className="font-ruqaa text-2xl text-cream-50">+ حفظ طلب متكرر</h3>
        <p className="mt-1 text-xs text-cream-300/60">
          احفظي طلبات العملاء الدائمين والتجهيزات الثابتة لإضافتها بنقرة واحدة.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="field"
            placeholder="اسم القالب *"
            value={form.title}
            onChange={(e) => setField('title', e.target.value)}
            aria-label="اسم القالب"
          />
          <input
            className="field"
            placeholder="اسم العميل"
            value={form.customerName}
            onChange={(e) => setField('customerName', e.target.value)}
            aria-label="اسم العميل"
          />
          <input
            className="field"
            placeholder="المنطقة"
            value={form.area}
            onChange={(e) => setField('area', e.target.value)}
            aria-label="المنطقة"
          />
          <input
            className="field"
            placeholder="رقم الموبايل"
            dir="ltr"
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            aria-label="رقم الموبايل"
          />
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-12">
          <select
            className="field sm:col-span-5"
            value={form.itemId}
            onChange={(e) => setField('itemId', e.target.value)}
            aria-label="الصنف"
          >
            {menu.map((item) => (
              <option key={item.id} value={item.id}>
                {item.ar}
              </option>
            ))}
          </select>
          <input
            className="field sm:col-span-2"
            type="number"
            min="1"
            max="99"
            value={form.qty}
            onChange={(e) => setField('qty', e.target.value)}
            aria-label="الكمية"
          />
          <input
            className="field sm:col-span-3"
            placeholder="ملاحظات ثابتة"
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
            aria-label="ملاحظات"
          />
          <button type="button" onClick={save} className="primary-btn sm:col-span-2">
            حفظ المتكرر
          </button>
        </div>
      </section>

      {presets.length === 0 ? (
        <div className="panel p-8 text-center text-sm text-cream-300/60">
          لا توجد طلبات متكررة محفوظة حتى الآن.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {presets.map((preset) => (
            <article key={preset.id} className="panel flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <strong className="text-cream-50">{preset.title}</strong>
                <span className="text-sm font-extrabold text-emerald-400">
                  {formatNumber(preset.total)} جنيه
                </span>
              </div>
              <p className="mt-2 text-xs text-cream-200/75">
                {preset.items.map((line) => `${line.name} × ${line.qty}`).join('، ')}
              </p>
              <p className="mt-1 text-[11px] text-cream-300/55">
                {preset.customerName} · {preset.area} {preset.phone ? `· ${preset.phone}` : ''}
              </p>
              {preset.notes && <p className="mt-1 text-[11px] text-gold-300">{preset.notes}</p>}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream-200/10 pt-3">
                <button
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-extrabold text-espresso-950"
                >
                  + إرسال للطلبات
                </button>
                <button
                  type="button"
                  onClick={() => deletePreset(preset.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-red-300 hover:bg-red-500/10"
                  aria-label="حذف القالب"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
