import { PHONE_DISPLAY, CAIRO_AREAS } from '../data/constants';
import { translate } from '../data/i18n';
import { getMinPickupIso, isPickupDateValid } from '../lib/booking';
import { copyText } from '../lib/clipboard';
import { buildOrderMessage, whatsappLink } from '../lib/whatsapp';
import { useApp } from '../state/useApp';
import { CopyIcon, WhatsAppIcon } from './Icons';

import TimeSlotPicker from './TimeSlotPicker';

export default function CheckoutSection() {
  const { lang, details, setDetail, summary, waTemplate, pushToast } = useApp();
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const minPickupDate = getMinPickupIso();

  const message = buildOrderMessage(summary.lines, details, waTemplate, summary.total, lang);

  const sendWhatsApp = () => {
    if (
      !details.name.trim() ||
      !details.area.trim() ||
      (details.date && !isPickupDateValid(details.date)) ||
      (summary.lines.length === 0 && !details.notes.trim())
    ) {
      pushToast(t('needDetails'), 'error');
      return;
    }
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
  };

  const copySummary = async () => {
    const copied = await copyText(message);
    pushToast(copied ? t('copied') : t('copyFailed'), copied ? 'success' : 'error');
  };

  return (
    <section id="order" className="scroll-mt-24 py-16 sm:py-20">
      <div className="shell">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('orderOver')}</p>
          <h2 className="mt-2 font-ruqaa text-4xl text-cream-50 sm:text-5xl">{t('orderTitle')}</h2>
          <p className="mt-3 text-sm leading-8 text-cream-300/70">{t('orderDesc')}</p>
        </div>

        <div className="panel p-5 sm:p-6">
          <h3 className="mb-5 font-ruqaa text-2xl text-cream-50">{t('previewTitle')}</h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-extrabold text-cream-200">
                {t('nameLabel')}
              </span>
              <input
                value={details.name}
                onChange={(event) => setDetail('name', event.target.value)}
                className="field"
                autoComplete="name"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-extrabold text-cream-200">
                {t('phoneLabel')}
              </span>
              <input
                type="tel"
                value={details.phone}
                onChange={(event) => setDetail('phone', event.target.value)}
                className="field"
                dir="ltr"
                autoComplete="tel"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-extrabold text-cream-200">
                {t('dateLabel')}
              </span>
              <input
                type="date"
                min={minPickupDate}
                value={details.date}
                onChange={(event) => setDetail('date', event.target.value)}
                className="field"
              />
              <span className="mt-1.5 block text-[11px] font-bold text-gold-300">
                {t('dateMinHint', { date: minPickupDate })}
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-extrabold text-cream-200">
                {t('areaLabel')}
              </span>
              <input
                list="cairo-areas"
                value={details.area}
                onChange={(event) => setDetail('area', event.target.value)}
                className="field"
                autoComplete="address-level2"
              />
              <datalist id="cairo-areas">
                {CAIRO_AREAS.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
            </label>
          </div>

          <TimeSlotPicker />

          <label className="mt-4 block">
            <span className="mb-2 block text-xs font-extrabold text-cream-200">
              {t('notesFieldLabel')}
            </span>
            <textarea
              value={details.notes}
              onChange={(event) => setDetail('notes', event.target.value)}
              rows={3}
              className="field resize-y"
            />
          </label>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={sendWhatsApp} className="primary-btn flex-1">
              <WhatsAppIcon className="h-4 w-4" />
              {t('sendWa')}
            </button>
            <button type="button" onClick={copySummary} className="ghost-btn">
              <CopyIcon className="h-4 w-4" />
              {t('copySummary')}
            </button>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-cream-300/50">
            {t('waFallback')} {PHONE_DISPLAY}
          </p>

          <details className="mt-5 group rounded-2xl border border-cream-200/10 bg-espresso-950/40 p-4">
            <summary className="cursor-pointer text-xs font-extrabold text-gold-300">
              {lang === 'ar' ? 'عرض النص الذي سيُرساله' : 'Preview the exact WhatsApp message'}
            </summary>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-[11px] leading-6 text-cream-200/75">
              {message}
            </pre>
          </details>
        </div>
      </div>
    </section>
  );
}
