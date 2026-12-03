import { useMemo, useState } from 'react';
import { translate, type TranslationKey } from '../data/i18n';
import { formatMoney, formatSummaryTotal, localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { OrderLine } from '../types';
import { PlusIcon, SparkIcon, TrashIcon } from './Icons';

type Occasion = 'family' | 'friends' | 'prep';

export default function CalculatorSection() {
  const { lang, menu, addBundle } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const [guests, setGuests] = useState(6);
  const [occasion, setOccasion] = useState<Occasion>('family');
  const [quantityEdits, setQuantityEdits] = useState<Record<string, number>>({});

  const baseSuggestion = useMemo(() => {
    const map: Record<Occasion, { id: string; per: number }[]> = {
      family: [
        { id: 'g5', per: 4 },
        { id: 'c2', per: 5 },
        { id: 'c3', per: 6 },
      ],
      friends: [
        { id: 'g8', per: 7 },
        { id: 'c7', per: 8 },
        { id: 'g10', per: 6 },
        { id: 'c3', per: 6 },
      ],
      prep: [
        { id: 'f13', per: 8 },
        { id: 'f7', per: 8 },
        { id: 's2', per: 10 },
      ],
    };

    return map[occasion].flatMap<OrderLine>((entry) => {
      const item = menu.find((candidate) => candidate.id === entry.id);
      if (!item) return [];
      const qty = Math.max(1, Math.ceil(guests / entry.per));
      return [
        {
          id: item.id,
          name: localized(lang, item.ar, item.en),
          qty,
          unitPrice: item.price ?? 0,
          lineTotal: (item.price ?? 0) * qty,
          priceOnWa: item.price === null,
          nuts: false,
        },
      ];
    });
  }, [guests, occasion, lang, menu]);

  const suggestion = useMemo(
    () =>
      baseSuggestion.flatMap<OrderLine>((line) => {
        const qty = quantityEdits[line.id] ?? line.qty;
        if (qty <= 0) return [];
        return [{ ...line, qty, lineTotal: line.unitPrice * qty }];
      }),
    [baseSuggestion, quantityEdits],
  );

  const total = suggestion.reduce((sum, line) => sum + line.lineTotal, 0);
  const allAvailable = suggestion.every(
    (line) => menu.find((item) => item.id === line.id)?.available,
  );

  const occasionLabels: Record<Occasion, TranslationKey> = {
    family: 'occFamily',
    friends: 'occFriends',
    prep: 'occPrep',
  };

  const changeGuests = (value: number) => {
    setGuests(value);
    setQuantityEdits({});
  };

  const changeOccasion = (value: Occasion) => {
    setOccasion(value);
    setQuantityEdits({});
  };

  const setLineQty = (id: string, qty: number) => {
    setQuantityEdits((current) => ({ ...current, [id]: Math.max(0, Math.min(99, qty)) }));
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
          <p className="mt-3 max-w-lg text-sm leading-8 text-cream-200/90">{t('calcSub')}</p>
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
                onChange={(event) => changeGuests(Number(event.target.value))}
                className="w-full accent-gold-400"
              />
              <div className="mt-1 flex justify-between text-[10px] text-cream-200/80">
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
                onChange={(event) => changeOccasion(event.target.value as Occasion)}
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
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xs font-extrabold text-gold-300">{t('calcPreviewTitle')}</h3>
                <p className="mt-1 text-[11px] text-cream-200/85">{t('calcEditHint')}</p>
              </div>
              <button
                type="button"
                onClick={() => setQuantityEdits({})}
                className="text-[11px] font-bold text-cream-200 underline underline-offset-4 hover:text-gold-300"
              >
                {t('calcReset')}
              </button>
            </div>

            {suggestion.length === 0 ? (
              <p className="rounded-xl bg-espresso-900/70 p-4 text-xs leading-6 text-cream-200/85">
                {t('calcEmpty')}
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-cream-200/85">
                {suggestion.map((line) => (
                  <li
                    key={line.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-espresso-900/55 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-cream-100">{line.name}</p>
                      <p className="mt-0.5 text-[10px] text-cream-200/80">
                        {line.priceOnWa ? t('priceOnWhatsapp') : formatMoney(line.lineTotal, lang)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setLineQty(line.id, line.qty - 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso-800 font-bold text-cream-100"
                        aria-label={`${t('decreaseQty')}: ${line.name}`}
                      >
                        −
                      </button>
                      <span className="w-5 text-center font-extrabold text-cream-50">
                        {line.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLineQty(line.id, line.qty + 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-bold text-espresso-950"
                        aria-label={`${t('increaseQty')}: ${line.name}`}
                      >
                        <PlusIcon className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLineQty(line.id, 0)}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-red-300"
                        aria-label={`${t('removeItem')}: ${line.name}`}
                      >
                        <TrashIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="block text-[10px] text-cream-200/85">{t('calcEstimated')}</span>
              <span className="text-2xl font-extrabold text-emerald-400">
                {formatSummaryTotal(total, suggestion, lang)}
              </span>
            </div>
            <button
              type="button"
              disabled={!allAvailable || suggestion.length === 0}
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
