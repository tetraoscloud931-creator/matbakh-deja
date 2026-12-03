import { useState } from 'react';
import { translate } from '../data/i18n';
import { getMinPickupIso, isPickupSlotValid } from '../lib/booking';
import { formatPickupDate, localized } from '../lib/format';
import { formatSlotLabel } from '../lib/orderValidation';
import { useApp } from '../state/useApp';
import { ArrowIcon, CalendarIcon, CheckIcon, ClockIcon } from './Icons';

type Extras = 'none' | 'nuts' | 'custom';

export default function BookingSection() {
  const { lang, details, setDetail, readiness } = useApp();
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const minDate = getMinPickupIso();
  const [extras, setExtras] = useState<Extras>('none');
  const slotValid = Boolean(
    details.date && details.time && isPickupSlotValid(details.date, details.time),
  );

  const changeExtras = (next: Extras) => {
    setExtras(next);
    const message = next === 'nuts' ? t('bookNuts') : next === 'custom' ? t('bookCustom') : '';
    setDetail('notes', message);
  };

  const readinessLabel =
    readiness.mode === 'full'
      ? t('readinessFull')
      : readiness.mode === 'limited'
        ? t('readinessLimited')
        : t('readinessOpen');

  return (
    <section
      id="policies"
      className="scroll-mt-24 border-y border-cream-200/10 bg-espresso-900/50 py-16"
    >
      <div className="shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-extrabold text-gold-300">
            <ClockIcon className="h-3.5 w-3.5" />
            {t('bookBadge')}
          </span>
          <h2 className="mt-4 font-ruqaa text-3xl text-cream-50 sm:text-4xl">{t('bookTitle')}</h2>
          <p className="mt-3 max-w-lg text-sm leading-8 text-cream-200/90">{t('bookDesc')}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-cream-200/10 bg-espresso-850/70 px-4 py-3 text-xs">
            <span className="flex items-center gap-2 font-bold text-cream-200">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  readiness.mode === 'full'
                    ? 'bg-red-400'
                    : readiness.mode === 'limited'
                      ? 'bg-gold-400'
                      : 'bg-emerald-400'
                }`}
              />
              {t('readinessLabel')}
            </span>
            <span className="text-gold-300">{readinessLabel}</span>
          </div>
          <p className="mt-2 text-xs text-cream-200/80">
            {localized(lang, readiness.msgAr, readiness.msgEn)}
          </p>
        </div>

        <div className="panel p-5 sm:p-7">
          <label className="block">
            <span className="mb-2 block text-xs font-extrabold text-cream-200">
              {t('bookExtrasLabel')}
            </span>
            <select
              value={extras}
              onChange={(event) => changeExtras(event.target.value as Extras)}
              className="field"
            >
              <option value="none">{t('bookNone')}</option>
              <option value="nuts">{t('bookNuts')}</option>
              <option value="custom">{t('bookCustom')}</option>
            </select>
          </label>

          <div className="mt-5 rounded-2xl border border-cream-200/12 bg-espresso-950/45 p-4">
            <div className="flex items-start gap-3">
              <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-cream-200/85">{t('dateLabel')}</p>
                <p className="mt-0.5 text-sm font-extrabold text-cream-100">
                  {details.date ? formatPickupDate(details.date, lang) : t('bookChooseDate')}
                </p>
              </div>
            </div>
            <div className="mt-3 flex items-start gap-3 border-t border-cream-200/10 pt-3">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-cream-200/85">{t('timeLabel')}</p>
                <p className="mt-0.5 text-sm font-extrabold text-cream-100">
                  {details.time ? formatSlotLabel(details.time, lang) : t('bookChooseTime')}
                </p>
              </div>
            </div>
          </div>

          <div
            className={`mt-5 flex items-start gap-2 rounded-2xl px-4 py-3 text-xs font-bold ${
              slotValid ? 'bg-emerald-500/10 text-emerald-300' : 'bg-gold-400/10 text-gold-300'
            }`}
          >
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {slotValid ? t('bookOk') : t('bookWarn', { date: formatPickupDate(minDate, lang) })}
          </div>

          <a href="#order" className="primary-btn mt-6 w-full sm:w-auto">
            {t('bookGoOrder')}
            <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
          </a>
        </div>
      </div>
    </section>
  );
}
