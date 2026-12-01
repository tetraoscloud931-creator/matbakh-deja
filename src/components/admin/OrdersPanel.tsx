import { useState } from 'react';
import { TIME_SLOTS } from '../../data/constants';
import { getMinPickupIso } from '../../lib/booking';
import { buildOrderMessage, normalizeEgyptianPhone, whatsappLink } from '../../lib/whatsapp';
import { formatNumber, localized } from '../../lib/format';
import { useApp } from '../../state/useApp';
import type { DashboardOrder } from '../../types';
import { TrashIcon, WhatsAppIcon } from '../Icons';

type StatusFilter = 'all' | DashboardOrder['status'];

export default function OrdersPanel() {
  const { orders, menu, waTemplate, addManualOrder, updateOrderStatus, deleteOrder, lang } =
    useApp();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    area: '',
    pickupDate: '',
    pickupTime: '',
    itemId: '',
    qty: '1',
    notes: '',
  });
  const [filter, setFilter] = useState<StatusFilter>('all');

  const setField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const addOrder = () => {
    addManualOrder({ ...form, itemId: form.itemId || menu[0]?.id || '', qty: Number(form.qty) });
    setForm((current) => ({ ...current, name: '', phone: '', notes: '', qty: '1' }));
  };

  const cutoff = new Date().getTime() + 48 * 60 * 60 * 1000;
  const urgent = orders.filter((order) => {
    if (order.status === 'done' || !order.pickupDate) return false;
    const pickup = new Date(`${order.pickupDate}T23:59:59`).getTime();
    return !Number.isNaN(pickup) && pickup <= cutoff;
  });

  const filtered = filter === 'all' ? orders : orders.filter((order) => order.status === filter);

  const topItems = Object.entries(
    orders.reduce<Record<string, number>>((counts, order) => {
      for (const line of order.items) counts[line.name] = (counts[line.name] ?? 0) + line.qty;
      return counts;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  let prepCount = 0;
  let readyCount = 0;
  for (const order of orders) {
    for (const line of order.items) {
      const matched = menu.find(
        (item) => item.id === line.id || item.ar === line.name || item.en === line.name,
      );
      if (matched && (matched.category === 'frozen' || matched.category === 'cooking'))
        prepCount += line.qty;
      else readyCount += line.qty;
    }
  }

  const messageCustomer = (order: DashboardOrder) => {
    const message = buildOrderMessage(
      order.items,
      {
        name: order.customerName,
        phone: order.phone,
        area: order.area,
        date: order.pickupDate,
        time: order.pickupTime ?? '',
        notes: order.notes,
      },
      waTemplate,
      order.total,
      'ar',
    );
    const phone = normalizeEgyptianPhone(order.phone);
    window.open(
      phone ? whatsappLink(message, phone) : whatsappLink(message),
      '_blank',
      'noopener,noreferrer',
    );
  };

  const statusLabels: Record<DashboardOrder['status'], string> = {
    new: 'جديد',
    prep: 'بيتحضر',
    done: 'تم التسليم',
  };

  return (
    <div className="space-y-7">
      <section className="rounded-3xl border border-gold-400/25 bg-gold-400/5 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-gold-300">تنبيهات الاستلام خلال 48 ساعة</h3>
          <span className="rounded-full bg-gold-400/15 px-3 py-1 text-xs font-extrabold text-gold-300">
            {urgent.length} {urgent.length === 1 ? 'طلب' : 'طلبات'}
          </span>
        </div>
        {urgent.length === 0 ? (
          <p className="mt-3 text-xs text-cream-300/60">لا توجد طلبات قريبة خلال 48 ساعة حالياً.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {urgent.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-400/15 bg-espresso-900/70 px-3 py-2 text-xs"
              >
                <span>
                  <strong className="text-cream-50">{order.customerName}</strong> —{' '}
                  {order.items.map((line) => `${line.name} × ${line.qty}`).join('، ')}
                </span>
                <span className="font-bold text-gold-300">
                  استلام: {order.pickupDate}
                  {order.pickupTime
                    ? ` — ${TIME_SLOTS.find((slot) => slot.id === order.pickupTime)?.ar ?? order.pickupTime}`
                    : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-ruqaa text-2xl text-cream-50">+ طلب جديد من واتساب أو التليفون</h3>
          <span className="text-[11px] text-cream-300/50">تسجيل سريع للطلبات الواردة</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            className="field"
            placeholder="الاسم *"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            aria-label="اسم العميل"
          />
          <input
            className="field"
            placeholder="رقم الموبايل"
            dir="ltr"
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            aria-label="رقم الموبايل"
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
            type="date"
            min={getMinPickupIso()}
            value={form.pickupDate}
            onChange={(e) => setField('pickupDate', e.target.value)}
            aria-label="تاريخ الاستلام"
          />
          <select
            className="field"
            value={form.pickupTime}
            onChange={(e) => setField('pickupTime', e.target.value)}
            aria-label="وقت الاستلام"
          >
            <option value="">بدون تحديد وقت</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot.id} value={slot.id}>
                {slot.ar} ({slot.rangeAr})
              </option>
            ))}
          </select>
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
                {item.ar} ({item.price === null ? 'واتساب' : `${item.price} جنيه`})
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
            placeholder="ملاحظات"
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
            aria-label="ملاحظات"
          />
          <button type="button" onClick={addOrder} className="primary-btn sm:col-span-2">
            إضافة الطلب
          </button>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-ruqaa text-2xl text-cream-50">الطلبات المسجلة</h3>
            <select
              className="field w-auto"
              value={filter}
              onChange={(e) => setFilter(e.target.value as StatusFilter)}
              aria-label="تصفية الطلبات"
            >
              <option value="all">كل الحالات</option>
              <option value="new">جديد</option>
              <option value="prep">بيتحضر</option>
              <option value="done">تم التسليم</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="panel p-8 text-center text-sm text-cream-300/60">
              لا توجد طلبات مسجلة حتى الآن.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((order) => (
                <article key={order.id} className="panel p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <strong className="text-cream-50">{order.customerName}</strong>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          order.status === 'done'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : order.status === 'prep'
                              ? 'bg-gold-400/15 text-gold-300'
                              : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {statusLabels[order.status]}
                      </span>
                    </div>
                    <span className="text-[11px] text-cream-300/50">
                      {order.id} · {order.pickupDate}
                      {order.pickupTime
                        ? ` · ${TIME_SLOTS.find((slot) => slot.id === order.pickupTime)?.ar ?? order.pickupTime}`
                        : ''}
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-6 text-cream-200/80">
                    {order.items
                      .map((line) => `${localized(lang, line.name, line.name)} × ${line.qty}`)
                      .join('، ')}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-cream-300/60">
                    <span>
                      {order.area} {order.phone ? `· ${order.phone}` : ''}
                    </span>
                    <strong className="text-emerald-400">{formatNumber(order.total)} جنيه</strong>
                  </div>
                  {order.notes && (
                    <p className="mt-2 rounded-xl bg-espresso-950/60 px-3 py-2 text-[11px] text-gold-300">
                      ملاحظات: {order.notes}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cream-200/10 pt-3">
                    <div className="flex gap-1.5">
                      {(Object.keys(statusLabels) as DashboardOrder['status'][]).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateOrderStatus(order.id, status)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                            order.status === status
                              ? 'bg-gold-400 text-espresso-950'
                              : 'bg-espresso-800 text-cream-200'
                          }`}
                        >
                          {statusLabels[status]}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => messageCustomer(order)}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-extrabold text-espresso-950"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        رسالة للعميل
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteOrder(order.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-red-300 hover:bg-red-500/10"
                        aria-label="حذف الطلب"
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="panel h-fit p-5">
          <h3 className="mb-4 font-ruqaa text-xl text-cream-50">الأكثر طلباً</h3>
          {topItems.length === 0 ? (
            <p className="text-xs text-cream-300/55">لا توجد بيانات كافية بعد.</p>
          ) : (
            <ul className="space-y-2">
              {topItems.map(([name, count], index) => (
                <li
                  key={name}
                  className="flex items-center justify-between rounded-xl bg-espresso-800/70 px-3 py-2 text-xs"
                >
                  <span className="text-cream-100">
                    {index + 1}. {name}
                  </span>
                  <strong className="text-gold-300">{count}×</strong>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-cream-200/10 pt-4">
            <h4 className="mb-3 text-xs font-extrabold text-gold-300">أولوية التحضير</h4>
            <div className="flex items-center justify-between rounded-xl bg-gold-400/10 px-3 py-2 text-xs text-gold-300">
              <span>تسويات ومجمدات</span>
              <strong>{prepCount}</strong>
            </div>
            <div className="mt-2 flex items-center justify-between rounded-xl bg-espresso-800/70 px-3 py-2 text-xs text-emerald-300">
              <span>وجبات جاهزة ومشويات</span>
              <strong>{readyCount}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
