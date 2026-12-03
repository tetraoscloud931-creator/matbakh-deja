import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { fileToContactPhoto, normalizeContactPhotoUrl } from '../../lib/contactPhoto';
import { useApp } from '../../state/useApp';
import ContactAvatar from '../ContactAvatar';

export default function SettingsPanel() {
  const {
    banner,
    setBanner,
    readiness,
    setReadiness,
    contact,
    setContact,
    setupKeyAvailable,
    changeDashboardPin,
    resetDashboardPin,
    pushToast,
  } = useApp();
  const [pinForm, setPinForm] = useState({ current: '', next: '', confirm: '' });
  const [resetForm, setResetForm] = useState({ setupKey: '', next: '' });
  const [message, setMessage] = useState('');
  const [photoUrl, setPhotoUrl] = useState(() =>
    contact.photoUrl.startsWith('data:') ? '' : contact.photoUrl,
  );
  const [photoMessage, setPhotoMessage] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInput = useRef<HTMLInputElement>(null);

  const photoErrorMessage = (error: unknown) => {
    const code = error instanceof Error ? error.message : '';
    if (code === 'TOO_LARGE') return 'الصورة كبيرة أوي — اختاري صورة أقل من 6 ميجا.';
    if (code === 'UNSUPPORTED_TYPE') return 'الصيغة مش مدعومة — JPG أو PNG أو WebP بس.';
    return 'مش قادرة أقرأ الصورة دي. جرّبي صورة تانية.';
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setPhotoMessage('');
    try {
      const dataUrl = await fileToContactPhoto(file);
      setContact({ photoUrl: dataUrl });
      setPhotoUrl('');
      setPhotoMessage('تم حفظ الصورة ✓');
      pushToast('تم تحديث صورة واتساب ✓');
    } catch (error) {
      setPhotoMessage(photoErrorMessage(error));
      pushToast(photoErrorMessage(error), 'error');
    } finally {
      setUploadingPhoto(false);
      event.target.value = '';
    }
  };

  const applyPhotoUrl = () => {
    const normalized = normalizeContactPhotoUrl(photoUrl);
    if (normalized === null) {
      setPhotoMessage('الرابط لازم يبدأ بـ https:// أو يكون مسار داخلي زي /photo.jpg.');
      return;
    }
    setContact({ photoUrl: normalized });
    setPhotoUrl(normalized.startsWith('data:') ? '' : normalized);
    setPhotoMessage(normalized ? 'تم حفظ رابط الصورة ✓' : 'تم مسح الصورة.');
    pushToast(normalized ? 'تم تحديث صورة واتساب ✓' : 'تم مسح صورة واتساب');
  };

  const clearPhoto = () => {
    setContact({ photoUrl: '' });
    setPhotoUrl('');
    setPhotoMessage('تم مسح الصورة.');
    if (photoInput.current) photoInput.current.value = '';
    pushToast('تم مسح صورة واتساب');
  };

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

      <section className="panel space-y-4 p-5 sm:p-6 lg:col-span-2">
        <div>
          <h3 className="font-ruqaa text-2xl text-cream-50">صورة واتساب</h3>
          <p className="mt-1 text-xs leading-6 text-cream-300/60">
            الصورة دي بتظهر جنب رقمك في خانة <bdi dir="ltr">Order Now</bdi> في أول الموقع، علشان
            الناس تعرف مين اللي بترد عليها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-cream-200/10 bg-espresso-900/60 p-3">
          <ContactAvatar photoUrl={contact.photoUrl} name={contact.nameAr} className="h-14 w-14" />
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-cream-300/60">المعاينة</p>
            <p className="truncate text-sm font-extrabold text-cream-50">
              {contact.nameAr || 'مطبخ ديجا'}
            </p>
            <p className="mt-0.5 text-[11px] text-cream-300/60">
              {contact.photoUrl ? 'الصورة ظاهرة في الخانة.' : 'مفيش صورة — بيظهر حرف الاسم.'}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">الاسم بالعربي</span>
            <input
              className="field"
              value={contact.nameAr}
              onChange={(event) => setContact({ nameAr: event.target.value })}
              placeholder="مريم"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold text-cream-300/75">الاسم بالإنجليزي</span>
            <input
              className="field"
              dir="ltr"
              value={contact.nameEn}
              onChange={(event) => setContact({ nameEn: event.target.value })}
              placeholder="Mariam"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="ghost-btn cursor-pointer">
            {uploadingPhoto ? 'بجهّز الصورة…' : 'ارفعي صورة من الجهاز'}
            <input
              ref={photoInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handlePhotoUpload}
              disabled={uploadingPhoto}
            />
          </label>
          <button
            type="button"
            onClick={clearPhoto}
            disabled={!contact.photoUrl}
            className="ghost-btn disabled:cursor-not-allowed disabled:opacity-40"
          >
            إزالة الصورة
          </button>
          <span className="text-[11px] text-cream-300/50">JPG / PNG / WebP — أقل من 6 ميجا</span>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            applyPhotoUrl();
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">رابط صورة واتساب</span>
            <input
              className="field"
              dir="ltr"
              inputMode="url"
              placeholder="https://example.com/mariam.jpg"
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
            />
          </label>
          <button type="submit" className="ghost-btn shrink-0">
            استخدمي الرابط
          </button>
        </form>

        {photoMessage && (
          <p role="status" className="text-xs font-bold text-gold-300">
            {photoMessage}
          </p>
        )}
      </section>
    </div>
  );
}
