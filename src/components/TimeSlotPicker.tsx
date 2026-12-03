import { TIME_SLOTS } from '../data/constants';
import { translate } from '../data/i18n';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import { CheckIcon, ClockIcon } from './Icons';

interface TimeSlotPickerProps {
  id?: string;
  describedBy?: string;
}

export default function TimeSlotPicker({ id = 'detail-time', describedBy }: TimeSlotPickerProps) {
  const { lang, details, setDetail } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const hintId = `${id}-hint`;

  return (
    <fieldset
      id={id}
      tabIndex={-1}
      className="mt-6"
      aria-describedby={[hintId, describedBy].filter(Boolean).join(' ')}
    >
      <legend className="mb-1 flex items-center gap-2 text-xs font-extrabold text-cream-100">
        <ClockIcon className="h-4 w-4 text-gold-300" />
        {t('timeFieldLabel')}
      </legend>
      <p id={hintId} className="mb-3 text-[11px] leading-6 text-cream-200/85">
        {t('timeHint')}
      </p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TIME_SLOTS.map((slot) => {
          const active = details.time === slot.id;
          const inputId = `${id}-${slot.id}`;
          return (
            <label
              key={slot.id}
              htmlFor={inputId}
              className={`slot-card relative cursor-pointer overflow-hidden rounded-2xl border px-3 py-3 text-start transition duration-300 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-gold-400 ${
                active
                  ? 'border-gold-400 bg-gold-400/15 shadow-[0_0_0_1px_rgba(234,191,106,0.35)]'
                  : 'border-cream-200/15 bg-espresso-950/45 hover:-translate-y-0.5 hover:border-gold-400/50 hover:bg-gold-400/5'
              }`}
            >
              <input
                id={inputId}
                type="radio"
                name={id}
                value={slot.id}
                checked={active}
                onChange={() => setDetail('time', slot.id)}
                required
                className="sr-only"
              />
              <span className="relative z-10 flex items-center justify-between">
                <ClockIcon
                  className={`h-4 w-4 ${active ? 'text-gold-300' : 'text-cream-200/85'}`}
                />
                {active && <CheckIcon className="h-4 w-4 text-emerald-400" />}
              </span>
              <strong
                className={`relative z-10 mt-2 block text-xs ${
                  active ? 'text-gold-300' : 'text-cream-100'
                }`}
              >
                {localized(lang, slot.ar, slot.en)}
              </strong>
              <span
                className="relative z-10 mt-0.5 block text-[11px] font-bold text-cream-200/85"
                dir="ltr"
              >
                {localized(lang, slot.rangeAr, slot.rangeEn)}
              </span>
              {active && <span className="slot-card__glow" aria-hidden="true" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
