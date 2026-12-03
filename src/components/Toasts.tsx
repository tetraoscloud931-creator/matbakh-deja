import { useLayoutEffect, useRef } from 'react';
import { useApp } from '../state/useApp';
import { CheckIcon, CloseIcon } from './Icons';

export default function Toasts() {
  const { toasts, dismissToast, lang } = useApp();
  const toastsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = toastsRef.current;
    if (!element || toasts.length === 0) {
      document.documentElement.style.setProperty('--toast-height', '0px');
      return;
    }

    const updateToastHeight = () => {
      document.documentElement.style.setProperty('--toast-height', `${element.offsetHeight}px`);
    };

    updateToastHeight();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateToastHeight) : null;
    observer?.observe(element);

    return () => {
      observer?.disconnect();
      document.documentElement.style.setProperty('--toast-height', '0px');
    };
  }, [toasts]);

  return (
    <div
      ref={toastsRef}
      className="pointer-events-none fixed top-20 z-[100] flex w-[min(22rem,calc(100%-2rem))] flex-col gap-2"
      style={{ [lang === 'ar' ? 'left' : 'right']: '1rem' }}
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm shadow-2xl backdrop-blur-xl ${
            toast.kind === 'error'
              ? 'border-red-400/40 bg-red-950/90 text-red-100'
              : 'border-emerald-400/30 bg-espresso-900/95 text-cream-100'
          }`}
        >
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
              toast.kind === 'error'
                ? 'bg-red-500/20 text-red-300'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            <CheckIcon className="h-3 w-3" />
          </span>
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-cream-300/70 transition hover:text-cream-100"
            aria-label={lang === 'ar' ? 'إغلاق التنبيه' : 'Dismiss notification'}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
