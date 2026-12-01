import { useState } from 'react';
import { formatNumber } from '../../lib/format';
import { useApp } from '../../state/useApp';
import { LockIcon } from '../Icons';
import MenuEditorPanel from './MenuEditorPanel';
import OrdersPanel from './OrdersPanel';
import RecurringPanel from './RecurringPanel';
import SettingsPanel from './SettingsPanel';
import TemplatesPanel from './TemplatesPanel';

type Tab = 'orders' | 'recurring' | 'prices' | 'templates' | 'settings';

const tabs: { id: Tab; label: string }[] = [
  { id: 'orders', label: 'الطلبات' },
  { id: 'recurring', label: 'طلباتي المتكررة' },
  { id: 'prices', label: 'الأسعار والأصناف' },
  { id: 'templates', label: 'الرسائل الجاهزة' },
  { id: 'settings', label: 'الإعلان والإعدادات' },
];

export default function Dashboard() {
  const { orders, lockDashboard } = useApp();
  const [tab, setTab] = useState<Tab>('orders');

  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const todayOrders = orders.filter((order) => order.createdAt.slice(0, 10) === today);
  const todaySales = todayOrders.reduce((sum, order) => sum + order.total, 0);
  const weekOrders = orders.filter((order) => order.createdAt.slice(0, 10) >= sevenDaysAgo);
  const pending = orders.filter((order) => order.status !== 'done');

  const kpis = [
    { label: 'طلبات النهاردة', value: String(todayOrders.length), tone: 'text-cream-50' },
    { label: 'مبيعات النهاردة', value: formatNumber(todaySales), tone: 'text-emerald-400' },
    { label: 'طلبات آخر 7 أيام', value: String(weekOrders.length), tone: 'text-cream-50' },
    { label: 'لسه محتاجة تتحضر', value: String(pending.length), tone: 'text-gold-300' },
  ];

  return (
    <div className="min-h-screen bg-espresso-950 pb-16">
      <div className="shell pt-7">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-gold-400">
              مطبخ ديجا · مساحة إدارة خاصة بمريم
            </p>
            <h1 className="mt-1 font-ruqaa text-3xl text-cream-50 sm:text-4xl">داشبورد مريم</h1>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={lockDashboard} className="ghost-btn">
              العودة للموقع
            </button>
            <span
              className="hidden h-10 w-10 items-center justify-center rounded-full bg-gold-400/10 text-gold-300 sm:flex"
              aria-hidden="true"
            >
              <LockIcon className="h-5 w-5" />
            </span>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-2xl border border-cream-200/10 bg-espresso-850 p-4 sm:p-5"
            >
              <p className="text-[11px] text-cream-300/60">{kpi.label}</p>
              <p className={`mt-1 text-2xl font-extrabold sm:text-3xl ${kpi.tone}`}>{kpi.value}</p>
            </div>
          ))}
        </div>

        <div className="no-scrollbar mb-7 flex gap-2 overflow-x-auto border-b border-cream-200/10 pb-4">
          {tabs.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setTab(entry.id)}
              className={`chip ${tab === entry.id ? 'chip-active' : ''}`}
            >
              {entry.label}
            </button>
          ))}
        </div>

        {tab === 'orders' && <OrdersPanel />}
        {tab === 'recurring' && <RecurringPanel />}
        {tab === 'prices' && <MenuEditorPanel />}
        {tab === 'templates' && <TemplatesPanel />}
        {tab === 'settings' && <SettingsPanel />}
      </div>
    </div>
  );
}
