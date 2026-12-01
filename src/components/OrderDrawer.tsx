import { useEffect } from 'react';
import { PHONE_DISPLAY, TIME_SLOTS } from '../data/constants';
import { translate } from '../data/i18n';
import { copyText } from '../lib/clipboard';
import { buildOrderMessage, whatsappLink } from '../lib/whatsapp';
import { useApp } from '../state/useApp';
import { CloseIcon, CopyIcon, WhatsAppIcon } from './Icons';
import OrderPreview from './OrderPreview';

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
}

export default function OrderDrawer({ open, onClose }: OrderDrawerProps) {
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

  const send = () => {
    if (!details.name.trim() || !details.area.trim()) {
      pushToast(t('needDetails'), 'error');
      return;
    }
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
  };

  const copy = async () => {
    const copied = await copyText(message);
    pushToast(copied ? t('copied') : t('copyFailed'), copied ? 'success' : 'error');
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
        aria-label="إغلاق"
      />

      <aside className="drawer-panel relative flex h-full w-full max-w-[30rem] flex-col border-s border-cream-200/12 bg-espresso-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-cream-200/10 px-5 py-4">
          <div>
            <p className="text-[10px] font-extrabold tracking-widest text-gold-400">
              {t('orderOver')}
            </p>
            <h2 className="font-ruqaa text-2xl text-cream-50">{t('receiptTitle')}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-200/20 text-cream-200"
            aria-label="إغلاق"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {!details.name || !details.area ? (
            <div className="rounded-2xl border border-gold-400/25 bg-gold-400/5 p-4 text-xs leading-relaxed text-cream-200/75">
              <strong className="text-gold-300">{t('needDetails')}</strong>
              <p className="mt-1">
                {lang === 'ar'
                  ? 'اكتب الاسم والمنطقة في قسم الطلب قبل الإرسال.'
                  : 'Add your name and area in the order section before sending.'}
              </p>
            </div>
          ) : null}

          <OrderPreview editable />

          <div className="rounded-2xl bg-espresso-850/70 p-4 text-xs text-cream-200/75">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cream-100">
                {t('customerLabel')}: {details.name || '—'}
              </span>
              <span>{details.phone || '—'}</span>
            </div>
            <p className="mt-1 text-cream-300/60">
              {t('areaLabel')}: {details.area || '—'} · {t('pickupLabel')}: {details.date || '—'}
              {details.time
                ? ` · ${TIME_SLOTS.find((slot) => slot.id === details.time)?.ar ?? details.time}`
                : ''}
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

        <div className="grid gap-2 border-t border-cream-200/10 bg-espresso-950/60 p-4 sm:grid-cols-2">
          <button type="button" onClick={send} className="primary-btn">
            <WhatsAppIcon className="h-4 w-4" />
            {t('sendWa')}
          </button>
          <p className="col-span-full text-center text-[10px] text-cream-300/45">
            {t('waFallback')} {PHONE_DISPLAY}
          </p>
        </div>
      </aside>
    </div>
  );
}
