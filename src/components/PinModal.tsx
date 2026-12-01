import { useEffect, useState, type FormEvent } from 'react';
import { useApp } from '../state/useApp';
import { CloseIcon, LockIcon } from './Icons';

type Mode = 'unlock' | 'create' | 'reset';

interface PinModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PinModal({ open, onClose }: PinModalProps) {
  const {
    lang,
    pinConfigured,
    setupKeyAvailable,
    unlockDashboard,
    setupDashboardPin,
    resetDashboardPin,
  } = useApp();
  const [mode, setMode] = useState<Mode>(pinConfigured ? 'unlock' : 'create');
  const [pin, setPin] = useState('');
  const [setupKey, setSetupKey] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setPending(true);
    let ok = false;

    if (mode === 'unlock') ok = await unlockDashboard(pin);
    else if (mode === 'create') ok = await setupDashboardPin(setupKey, pin);
    else ok = await resetDashboardPin(setupKey, pin);

    setPending(false);
    if (ok) {
      onClose();
      return;
    }
    setError(
      lang === 'ar'
        ? mode === 'unlock'
          ? 'الرقم السري غير صحيح.'
          : 'المفتاح أو الرقم السري غير صالح. استخدمي مفتاح تفعيل صحيحاً ورقماً من 6 أحرف على الأقل.'
        : mode === 'unlock'
          ? 'Incorrect PIN.'
          : 'Invalid setup key or PIN. Use a valid setup key and at least 6 characters.',
    );
    setPin('');
  };

  const title =
    mode === 'unlock'
      ? 'دخول لوحة مريم'
      : mode === 'create'
        ? 'تفعيل لوحة التحكم'
        : 'إعادة تعيين الرقم السري';
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        className="absolute inset-0 bg-espresso-950/85 backdrop-blur-md"
        onClick={onClose}
        aria-label="إغلاق"
      />
      <form onSubmit={submit} className="panel relative w-full max-w-md p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/15 text-cream-300"
          aria-label="إغلاق"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-400/10 text-gold-300">
          <LockIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-ruqaa text-3xl text-cream-50">{title}</h2>
        <p className="mt-2 text-xs leading-6 text-cream-300/65">
          {mode === 'unlock'
            ? 'هذه المساحة الخاصة بمريم فقط.'
            : 'أدخلي مفتاح التفعيل ثم اختاري رقماً سرياً جديداً من 6 أحرف على الأقل.'}
        </p>

        {(mode === 'create' || mode === 'reset') && (
          <label className="mt-5 block">
            <span className="mb-2 block text-xs font-extrabold text-cream-200">مفتاح التفعيل</span>
            <input
              type="password"
              value={setupKey}
              onChange={(event) => setSetupKey(event.target.value)}
              className="field"
              autoComplete="off"
              required
            />
            {!setupKeyAvailable && (
              <span className="mt-1 block text-[10px] text-red-300">
                يجب ضبط VITE_DASHBOARD_SETUP_KEY في ملف .env.local لتفعيل الدخول في الإنتاج.
              </span>
            )}
          </label>
        )}

        <label className="mt-4 block">
          <span className="mb-2 block text-xs font-extrabold text-cream-200">
            {mode === 'unlock' ? 'الرقم السري' : 'الرقم السري الجديد'}
          </span>
          <input
            type="password"
            value={pin}
            onChange={(event) => setPin(event.target.value)}
            className="field"
            autoComplete="current-password"
            required
          />
        </label>

        {error && (
          <p className="mt-3 rounded-xl bg-red-500/10 px-3 py-2 text-xs font-bold text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="primary-btn mt-6 w-full disabled:opacity-50"
        >
          {pending ? '...جارٍ التحقق' : mode === 'unlock' ? 'دخول' : 'حفظ وتفعيل'}
        </button>

        {pinConfigured && mode === 'unlock' && (
          <button
            type="button"
            onClick={() => {
              setMode('reset');
              setPin('');
              setSetupKey('');
              setError('');
            }}
            className="mt-4 w-full text-xs font-bold text-gold-300 hover:underline"
          >
            نسيت الرقم السري؟ إعادة التعيين بمفتاح التفعيل
          </button>
        )}
        {mode !== 'unlock' && (
          <button
            type="button"
            onClick={() => {
              setMode(pinConfigured ? 'unlock' : 'create');
              setError('');
            }}
            className="mt-3 w-full text-xs font-bold text-cream-300/60 hover:underline"
          >
            رجوع
          </button>
        )}
      </form>
    </div>
  );
}
