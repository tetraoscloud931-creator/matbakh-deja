import { useState, type FormEvent } from 'react';
import { useApp } from '../../state/useApp';

export default function SettingsPanel() {
  const {
    banner,
    setBanner,
    readiness,
    setReadiness,
    setupKeyAvailable,
    changeDashboardPin,
    resetDashboardPin,
  } = useApp();
  const [pinForm, setPinForm] = useState({ current: '', next: '', confirm: '' });
  const [resetForm, setResetForm] = useState({ setupKey: '', next: '' });
  const [message, setMessage] = useState('');

  const changePin = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (pinForm.next.length < 6 || pinForm.next !== pinForm.confirm) {
      setMessage('الرقم الجديد يجب أن يكون 6 أحرف على الأقل ومطابقاً للتأكيد.');
      return;
    }
    const ok = await changeDashboardPin(pinForm.current, pinForm.next);
    setMessage(ok ? 'تم تغيير الرقم السري ✓' : 'الرقم الحالي غير صحيح.');
    if (ok) setPinForm({ current: '', next: '', confirm: '' });
  };

  const resetPin = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    const ok = await resetDashboardPin(resetForm.setupKey, resetForm.next);
    setMessage(
      ok ? 'تم إعادة تعيين الرقم السري ✓' : 'مفتاح التفعيل غير صحيح أو الرقم أقل من 6 أحرف.',
    );
    if (ok) setResetForm({ setupKey: '', next: '' });
  };

  return (
    <div className="grid max-w-4xl gap-5 lg:grid-cols-2">
      <section className="panel space-y-4 p-5 sm:p-6">
        <h3 className="font-ruqaa text-2xl text-cream-50">إعلان الموقع</h3>
        <label className="flex items-center gap-3 text-sm font-bold text-cream-100">
          <input
            type="checkbox"
            className="h-5 w-5 accent-emerald-500"
            checked={banner.enabled}
            onChange={(e) => setBanner({ enabled: e.target.checked })}
          />
          إظهار الإعلان في أول الموقع
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-cream-300/75">النص بالعربي</span>
          <input
            className="field"
            value={banner.ar}
            onChange={(e) => setBanner({ ar: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-cream-300/75">النص بالإنجليزي</span>
          <input
            className="field"
            dir="ltr"
            value={banner.en}
            onChange={(e) => setBanner({ en: e.target.value })}
          />
        </label>

        <div className="border-t border-cream-200/10 pt-4">
          <h4 className="mb-3 text-sm font-extrabold text-gold-300">مؤشر جاهزية المطبخ</h4>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">الحالة</span>
            <select
              className="field"
              value={readiness.mode}
              onChange={(e) => setReadiness({ mode: e.target.value as typeof readiness.mode })}
            >
              <option value="open48">الحجز متاح بعد 48 ساعة</option>
              <option value="limited">أيام محدودة متاحة — احجز بدري</option>
              <option value="full">مكتمل مؤقتاً — اسأل على واتساب</option>
            </select>
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">الرسالة بالعربي</span>
            <input
              className="field"
              value={readiness.msgAr}
              onChange={(e) => setReadiness({ msgAr: e.target.value })}
            />
          </label>
          <label className="mt-3 block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">
              الرسالة بالإنجليزي
            </span>
            <input
              className="field"
              dir="ltr"
              value={readiness.msgEn}
              onChange={(e) => setReadiness({ msgEn: e.target.value })}
            />
          </label>
        </div>
      </section>

      <section className="panel space-y-4 p-5 sm:p-6">
        <h3 className="font-ruqaa text-2xl text-cream-50">الرقم السري للوحة التحكم</h3>
        <p className="text-xs leading-6 text-cream-300/60">
          الرقم السري مخزّن كمعرّف مشفّر (<bdi dir="ltr">SHA-256</bdi>) في المتصفح، وليس كنص صريح.
        </p>

        <form onSubmit={changePin} className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">الرقم الحالي</span>
            <input
              type="password"
              className="field"
              value={pinForm.current}
              onChange={(e) => setPinForm({ ...pinForm, current: e.target.value })}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">
              الرقم الجديد (6 أحرف أو أكثر)
            </span>
            <input
              type="password"
              className="field"
              value={pinForm.next}
              onChange={(e) => setPinForm({ ...pinForm, next: e.target.value })}
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">
              تأكيد الرقم الجديد
            </span>
            <input
              type="password"
              className="field"
              value={pinForm.confirm}
              onChange={(e) => setPinForm({ ...pinForm, confirm: e.target.value })}
              required
            />
          </label>
          <button type="submit" className="primary-btn w-full">
            تحديث الرقم السري
          </button>
        </form>

        <div className="border-t border-cream-200/10 pt-4">
          <h4 className="mb-2 text-sm font-extrabold text-gold-300">نسيتِ الرقم؟</h4>
          {setupKeyAvailable ? (
            <form onSubmit={resetPin} className="space-y-3">
              <input
                className="field"
                type="password"
                placeholder="مفتاح التفعيل"
                value={resetForm.setupKey}
                onChange={(e) => setResetForm({ ...resetForm, setupKey: e.target.value })}
                aria-label="مفتاح التفعيل"
                required
              />
              <input
                className="field"
                type="password"
                placeholder="رقم سري جديد"
                value={resetForm.next}
                onChange={(e) => setResetForm({ ...resetForm, next: e.target.value })}
                aria-label="رقم سري جديد"
                required
              />
              <button type="submit" className="ghost-btn w-full">
                إعادة التعيين بمفتاح التفعيل
              </button>
            </form>
          ) : (
            <p className="text-xs text-red-300">
              اضبطي <bdi dir="ltr">VITE_DASHBOARD_SETUP_KEY</bdi> في ملف{' '}
              <bdi dir="ltr">.env.local</bdi> لتفعيل إعادة التعيين.
            </p>
          )}
        </div>

        {message && (
          <p className="rounded-xl bg-espresso-800 px-3 py-2 text-xs font-bold text-gold-300">
            {message}
          </p>
        )}
      </section>
    </div>
  );
}
