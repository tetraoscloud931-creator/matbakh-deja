import { useState } from 'react';
import { translate } from '../data/i18n';
import { getMinPickupIso, isPickupDateValid } from '../lib/booking';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import { ArrowIcon, CalendarIcon, CheckIcon, ClockIcon } from './Icons';
import TimeSlotPicker from './TimeSlotPicker';

type Extras = 'none' | 'nuts' | 'custom';

export default function BookingSection() {
  const { lang, details, setDetail, readiness } = useApp();
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const minDate = getMinPickupIso();
  const [extras, setExtras] = useState<Extras>('none');
  const dateValid = details.date ? isPickupDateValid(details.date) : false;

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
      id="booking"
      className="scroll-mt-24 border-y border-cream-200/10 bg-espresso-900/50 py-16"
    >
      <div className="shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-extrabold text-gold-300">
            <ClockIcon className="h-3.5 w-3.5" />
            {t('bookBadge')}
          </span>
          <h2 className="mt-4 font-ruqaa text-3xl text-cream-50 sm:text-4xl">{t('bookTitle')}</h2>
          <p className="mt-3 max-w-lg text-sm leading-8 text-cream-300/70">{t('bookDesc')}</p>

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
          <p className="mt-2 text-xs text-cream-300/55">
            {localized(lang, readiness.msgAr, readiness.msgEn)}
          </p>
        </div>

        <div className="panel p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-xs font-extrabold text-cream-200">
                <CalendarIcon className="h-4 w-4 text-gold-300" />
                {t('bookDateLabel')}
              </span>
              <input
                type="date"
                min={minDate}
                value={details.date}
                onChange={(event) => setDetail('date', event.target.value)}
                className="field"
              />
            </label>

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
          </div>

          <TimeSlotPicker />

          <div
            className={`mt-5 flex items-start gap-2 rounded-2xl px-4 py-3 text-xs font-bold ${
              dateValid ? 'bg-emerald-500/10 text-emerald-300' : 'bg-gold-400/10 text-gold-300'
            }`}
          >
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {dateValid ? t('bookOk') : t('bookWarn', { date: minDate })}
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
