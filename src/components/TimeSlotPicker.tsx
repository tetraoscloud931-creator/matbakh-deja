import { TIME_SLOTS } from '../data/constants';
import { translate } from '../data/i18n';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import { CheckIcon, ClockIcon } from './Icons';

export default function TimeSlotPicker() {
  const { lang, details, setDetail } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <fieldset className="mt-6">
      <legend className="mb-1 flex items-center gap-2 text-xs font-extrabold text-cream-100">
        <ClockIcon className="h-4 w-4 text-gold-300" />
        {t('timeLabel')}
      </legend>
      <p className="mb-3 text-[11px] leading-6 text-cream-300/70">{t('timeHint')}</p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TIME_SLOTS.map((slot) => {
          const active = details.time === slot.id;
          return (
            <button
              key={slot.id}
              type="button"
              aria-pressed={active}
              onClick={() => setDetail('time', active ? '' : slot.id)}
              className={`slot-card relative overflow-hidden rounded-2xl border px-3 py-3 text-start transition duration-300 ${
                active
                  ? 'border-gold-400 bg-gold-400/15 shadow-[0_0_0_1px_rgba(234,191,106,0.35)]'
                  : 'border-cream-200/12 bg-espresso-950/45 hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-gold-400/5'
              }`}
            >
              <span className="relative z-10 flex items-center justify-between">
                <ClockIcon
                  className={`h-4 w-4 ${active ? 'text-gold-300' : 'text-cream-300/55'}`}
                />
                {active && <CheckIcon className="h-4 w-4 text-emerald-400" />}
              </span>
              <strong
                className={`relative z-10 mt-2 block text-xs ${active ? 'text-gold-300' : 'text-cream-100'}`}
              >
                {localized(lang, slot.ar, slot.en)}
              </strong>
              <span
                className="relative z-10 mt-0.5 block text-[11px] font-bold text-cream-300/70"
                dir="ltr"
              >
                {localized(lang, slot.rangeAr, slot.rangeEn)}
              </span>
              {active && <span className="slot-card__glow" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {details.time && (
        <button
          type="button"
          onClick={() => setDetail('time', '')}
          className="mt-3 text-[11px] font-bold text-cream-300/70 underline underline-offset-4 hover:text-gold-300"
        >
          {t('timeAny')}
        </button>
      )}
    </fieldset>
  );
}
