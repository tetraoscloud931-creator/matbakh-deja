import { useEffect } from 'react';
import { translate } from '../data/i18n';
import { copyText } from '../lib/clipboard';
import { focusOrderDetails, formatSlotLabel } from '../lib/orderValidation';
import { buildOrderMessage } from '../lib/whatsapp';
import { useApp } from '../state/useApp';
import { CloseIcon, CopyIcon } from './Icons';
import OrderPreview from './OrderPreview';

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  onGoHome?: () => void;
}

export default function OrderDrawer({ open, onClose, onGoHome }: OrderDrawerProps) {
  const { lang, details, summary, waTemplate, clearCart, pushToast } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key, undefined);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const message = buildOrderMessage(summary.lines, details, waTemplate, summary.total, lang);

  const copy = async () => {
    const copied = await copyText(message);
    pushToast(copied ? t('copied') : t('copyFailed'), copied ? 'success' : 'error');
  };

  const continueToDetails = () => {
    onClose();
    onGoHome?.();
    window.requestAnimationFrame(() => focusOrderDetails(details, lang));
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t('receiptTitle')}
    >
      <button
        type="button"
        className="absolute inset-0 bg-espresso-950/80 backdrop-blur-sm"
        onClick={onClose}
        aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
      />

      <aside className="drawer-panel relative flex h-full w-full max-w-[30rem] flex-col border-s border-cream-200/12 bg-espresso-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-cream-200/10 px-5 py-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-widest text-gold-400">
              {t('orderOver')}
            </p>
            <h2 className="font-ruqaa text-2xl text-cream-50">{t('reviewCartTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-200/20 text-cream-200"
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <OrderPreview editable />

          <div className="rounded-2xl bg-espresso-850/70 p-4 text-xs text-cream-200/85">
            <div className="flex items-center justify-between gap-3">
              <span className="font-bold text-cream-100">
                {t('customerLabel')}: {details.name || '—'}
              </span>
              <bdi dir="ltr">{details.phone || '—'}</bdi>
            </div>
            <p className="mt-1 text-cream-200/80">
              {t('areaLabel')}: {details.area || '—'} · {t('pickupLabel')}: {details.date || '—'}
              {details.time ? ` · ${formatSlotLabel(details.time, lang)}` : ''}
            </p>
            {details.notes && <p className="mt-1 text-gold-300">{details.notes}</p>}
          </div>

          <button type="button" onClick={copy} className="ghost-btn w-full">
            <CopyIcon className="h-4 w-4" />
            {t('copySummary')}
          </button>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-bold text-red-300 hover:underline"
          >
            {t('clearCart')}
          </button>
        </div>

        <div className="border-t border-cream-200/10 bg-espresso-950/60 p-4">
          <button type="button" onClick={continueToDetails} className="primary-btn w-full">
            {t('goCheckout')}
          </button>
        </div>
      </aside>
    </div>
  );
}
