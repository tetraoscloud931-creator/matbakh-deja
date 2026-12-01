import { useMemo, useState } from 'react';
import { translate, type TranslationKey } from '../data/i18n';
import { formatNumber, localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { OrderLine } from '../types';
import { PlusIcon, SparkIcon } from './Icons';

type Occasion = 'family' | 'friends' | 'prep';

export default function CalculatorSection() {
  const { lang, menu, addBundle } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const [guests, setGuests] = useState(6);
  const [occasion, setOccasion] = useState<Occasion>('family');

  const suggestion = useMemo(() => {
    const map: Record<Occasion, { id: string; per: number }[]> = {
      family: [
        { id: 'g5', per: 4 },
        { id: 'c2', per: 5 },
        { id: 'g11', per: 6 },
      ],
      friends: [
        { id: 'g8', per: 7 },
        { id: 'c7', per: 8 },
        { id: 'g11', per: 6 },
        { id: 'g9', per: 4 },
      ],
      prep: [
        { id: 'f13', per: 8 },
        { id: 'f7', per: 8 },
        { id: 's2', per: 10 },
      ],
    };

    const lines: OrderLine[] = [];
    for (const entry of map[occasion]) {
      const item = menu.find((candidate) => candidate.id === entry.id);
      if (!item) continue;
      lines.push({
        id: item.id,
        name: localized(lang, item.ar, item.en),
        qty: Math.max(1, Math.ceil(guests / entry.per)),
        unitPrice: item.price ?? 0,
        lineTotal: (item.price ?? 0) * Math.max(1, Math.ceil(guests / entry.per)),
        priceOnWa: item.price === null,
        nuts: false,
      });
    }
    return lines;
  }, [guests, occasion, lang, menu]);

  const total = suggestion.reduce((sum, line) => sum + line.lineTotal, 0);
  const allAvailable = suggestion.every(
    (line) => menu.find((item) => item.id === line.id)?.available,
  );

  const occasionLabels: Record<Occasion, TranslationKey> = {
    family: 'occFamily',
    friends: 'occFriends',
    prep: 'occPrep',
  };

  return (
    <section
      id="calculator"
      className="scroll-mt-24 border-y border-cream-200/10 bg-espresso-900/45 py-16"
    >
      <div className="shell grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] font-extrabold text-gold-300">
            <SparkIcon className="h-3.5 w-3.5" />
            {t('calcBadge')}
          </span>
          <h2 className="mt-4 font-ruqaa text-3xl text-cream-50 sm:text-4xl">{t('calcTitle')}</h2>
          <p className="mt-3 max-w-lg text-sm leading-8 text-cream-300/70">{t('calcSub')}</p>
          <p className="mt-4 text-xs font-extrabold text-emerald-300">{t('calc48Note')}</p>
        </div>

        <div className="panel p-5 sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center justify-between text-xs font-extrabold text-cream-200">
                {t('calcGuestsLabel')}
                <span className="rounded-full bg-gold-400/15 px-2.5 py-0.5 text-gold-300">
                  {guests}
                </span>
              </span>
              <input
                type="range"
                min={2}
                max={30}
                value={guests}
                onChange={(event) => setGuests(Number(event.target.value))}
                className="w-full accent-gold-400"
              />
              <div className="mt-1 flex justify-between text-[10px] text-cream-300/45">
                <span>2</span>
                <span>30</span>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-extrabold text-cream-200">
                {t('calcOccasionLabel')}
              </span>
              <select
                value={occasion}
                onChange={(event) => setOccasion(event.target.value as Occasion)}
                className="field"
              >
                {(Object.keys(occasionLabels) as Occasion[]).map((key) => (
                  <option key={key} value={key}>
                    {t(occasionLabels[key])}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-6 rounded-2xl border border-cream-200/10 bg-espresso-950/50 p-4">
            <h3 className="mb-3 text-xs font-extrabold text-gold-300">{t('previewTitle')}</h3>
            <ul className="space-y-2 text-xs text-cream-200/80">
              {suggestion.map((line) => (
                <li key={line.id} className="flex items-center justify-between gap-3">
                  <span className="truncate">
                    {line.qty}× {line.name}
                  </span>
                  <span className="shrink-0 font-bold text-cream-100">
                    {line.priceOnWa
                      ? t('priceOnWhatsapp')
                      : `${formatNumber(line.lineTotal)} ${t('currency')}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-[10px] text-cream-300/55">{t('calcEstimated')}</span>
              <span className="text-2xl font-extrabold text-emerald-400">
                {formatNumber(total)} {t('currency')}
              </span>
            </div>
            <button
              type="button"
              disabled={!allAvailable}
              onClick={() => addBundle(suggestion)}
              className="primary-btn disabled:cursor-not-allowed disabled:opacity-45"
            >
              <PlusIcon className="h-4 w-4" />
              {t('calcAdd')}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
