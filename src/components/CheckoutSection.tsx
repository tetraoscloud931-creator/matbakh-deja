import { CAIRO_AREAS, PHONE_DISPLAY } from '../data/constants';
import { translate, type TranslationKey } from '../data/i18n';
import { getMinPickupIso } from '../lib/booking';
import { copyText } from '../lib/clipboard';
import { formatPickupDate } from '../lib/format';
import { getFirstInvalidField, getOrderFieldErrors } from '../lib/orderValidation';
import { buildOrderMessage, whatsappLink } from '../lib/whatsapp';
import { useApp } from '../state/useApp';
import { CopyIcon, WhatsAppIcon } from './Icons';
import OrderPreview from './OrderPreview';
import TimeSlotPicker from './TimeSlotPicker';

const steps: TranslationKey[] = ['orderStep1', 'orderStep2', 'orderStep3', 'orderStep4'];

export default function CheckoutSection() {
  const { lang, details, setDetail, summary, waTemplate, pushToast } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const minPickupDate = getMinPickupIso();
  const errors = getOrderFieldErrors(details, lang);
  const firstInvalid = getFirstInvalidField(errors);
  const hasContent = summary.lines.length > 0 || Boolean(details.notes.trim());
  const canSend = !firstInvalid && hasContent;
  const currentStep = !hasContent ? 0 : firstInvalid ? 2 : 3;
  const message = buildOrderMessage(summary.lines, details, waTemplate, summary.total, lang);

  const sendWhatsApp = () => {
    if (!canSend) return;
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer');
  };

  const copySummary = async () => {
    const copied = await copyText(message);
    pushToast(copied ? t('copied') : t('copyFailed'), copied ? 'success' : 'error');
  };

  const fieldError = (field: keyof typeof errors) =>
    errors[field] ? (
      <span
        id={`error-${field}`}
        className="mt-1.5 block text-[11px] font-bold text-red-300"
        role="alert"
      >
        {errors[field]}
      </span>
    ) : null;

  const describedBy = (field: keyof typeof errors, extra?: string) =>
    [errors[field] ? `error-${field}` : '', extra].filter(Boolean).join(' ') || undefined;

  return (
    <section id="order" className="scroll-mt-24 py-16 sm:py-20">
      <div className="shell">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('orderOver')}</p>
          <h2 className="mt-2 font-ruqaa text-4xl text-cream-50 sm:text-5xl">{t('orderTitle')}</h2>
          <p className="mt-3 text-sm leading-8 text-cream-200/90">{t('orderDesc')}</p>
        </div>

        <ol
          className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1"
          aria-label={t('orderTitle')}
        >
          {steps.map((step, index) => {
            const state =
              index < currentStep || (index === 1 && hasContent)
                ? 'done'
                : index === currentStep
                  ? 'current'
                  : 'upcoming';
            return (
              <li
                key={step}
                aria-current={state === 'current' ? 'step' : undefined}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-extrabold ${
                  state === 'done'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                    : state === 'current'
                      ? 'border-gold-400/60 bg-gold-400/15 text-gold-200'
                      : 'border-cream-200/15 bg-cream-200/5 text-cream-200/85'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${
                    state === 'done'
                      ? 'bg-emerald-500 text-espresso-950'
                      : state === 'current'
                        ? 'bg-gold-400 text-espresso-950'
                        : 'bg-cream-200/15 text-cream-100'
                  }`}
                  aria-hidden="true"
                >
                  {state === 'done' ? '✓' : index + 1}
                </span>
                {t(step)}
              </li>
            );
          })}
        </ol>

        <div className="panel p-5 sm:p-6">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('orderStep2')}</p>
          <h3 className="mb-4 mt-1 font-ruqaa text-2xl text-cream-50">{t('previewTitle')}</h3>
          <OrderPreview />

          <div className="mt-6 border-t border-cream-200/10 pt-6">
            <p className="mb-4 text-xs font-extrabold tracking-widest text-gold-400">
              {t('orderStep3')}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs font-extrabold text-cream-100">
                  {t('nameFieldLabel')}
                </span>
                <input
                  id="detail-name"
                  value={details.name}
                  onChange={(event) => setDetail('name', event.target.value)}
                  className="field"
                  autoComplete="name"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={describedBy('name')}
                />
                {fieldError('name')}
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-extrabold text-cream-100">
                  {t('phoneFieldLabel')}
                </span>
                <input
                  id="detail-phone"
                  type="tel"
                  value={details.phone}
                  onChange={(event) => setDetail('phone', event.target.value)}
                  className="field"
                  dir="ltr"
                  autoComplete="tel"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-extrabold text-cream-100">
                  {t('dateFieldLabel')}
                </span>
                <input
                  id="detail-date"
                  type="date"
                  min={minPickupDate}
                  value={details.date}
                  onChange={(event) => setDetail('date', event.target.value)}
                  className="field"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={describedBy('date', 'date-hint')}
                />
                <span id="date-hint" className="mt-1.5 block text-[11px] font-bold text-gold-300">
                  {t('dateMinHint', { date: formatPickupDate(minPickupDate, lang) })}
                </span>
                {fieldError('date')}
              </label>

              <label className="block">
                <span className="mb-2 block text-xs font-extrabold text-cream-100">
                  {t('areaFieldLabel')}
                </span>
                <input
                  id="detail-area"
                  list="cairo-areas"
                  value={details.area}
                  onChange={(event) => setDetail('area', event.target.value)}
                  className="field"
                  autoComplete="address-level2"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.area)}
                  aria-describedby={describedBy('area')}
                />
                <datalist id="cairo-areas">
                  {CAIRO_AREAS.map((area) => (
                    <option key={area} value={area} />
                  ))}
                </datalist>
                {fieldError('area')}
              </label>
            </div>

            <TimeSlotPicker describedBy={errors.time ? 'error-time' : undefined} />
            {fieldError('time')}

            <label className="mt-4 block">
              <span className="mb-2 block text-xs font-extrabold text-cream-100">
                {t('notesFieldLabel')}
              </span>
              <textarea
                id="detail-notes"
                value={details.notes}
                onChange={(event) => setDetail('notes', event.target.value)}
                rows={3}
                className="field resize-y"
              />
            </label>
            {!hasContent && (
              <p className="mt-1.5 text-[11px] font-bold text-gold-300" role="alert">
                {t('errorItems')}
              </p>
            )}

            <p className="mt-6 text-xs font-extrabold tracking-widest text-gold-400">
              {t('orderStep4')}
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <button
                id="wa-send"
                type="button"
                onClick={sendWhatsApp}
                disabled={!canSend}
                className="primary-btn flex-1 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {t('sendWa')}
              </button>
              <button type="button" onClick={copySummary} className="ghost-btn">
                <CopyIcon className="h-4 w-4" />
                {t('copySummary')}
              </button>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-cream-200/85">
              {t('waFallback')} <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
            </p>

            <details
              id="wa-preview"
              className="mt-5 group rounded-2xl border border-cream-200/15 bg-espresso-950/50 p-4"
            >
              <summary className="cursor-pointer text-xs font-extrabold text-gold-300">
                {t('previewWa')}
              </summary>
              <pre
                id="wa-preview-message"
                className="mt-3 whitespace-pre-wrap break-words font-sans text-[11px] leading-6 text-cream-200/90"
              >
                {message}
              </pre>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}
