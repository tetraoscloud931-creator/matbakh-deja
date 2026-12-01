import { translate, type TranslationKey } from '../data/i18n';
import { formatMoney, localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { MenuItem } from '../types';
import { PlusIcon, SparkIcon, TrashIcon } from './Icons';

const artLabels: Record<MenuItem['artType'], { ar: string; en: string }> = {
  mandi: { ar: 'مندي', en: 'Mandi' },
  bechamel: { ar: 'بشاميل', en: 'Béchamel' },
  roqaq: { ar: 'رقاق', en: 'Roqaq' },
};

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const { lang, cart, addToCart, setQty, toggleNuts } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const entry = cart[item.id];
  const inCart = entry?.qty ?? 0;
  const nuts = Boolean(entry?.nuts);

  const handleNuts = (next: boolean) => {
    if (inCart > 0) {
      if (Boolean(entry?.nuts) !== next) toggleNuts(item.id);
      return;
    }
    addToCart(item.id, 1);
    if (!next) toggleNuts(item.id);
  };

  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border p-3 transition duration-300 sm:rounded-3xl sm:p-5 ${
        item.available
          ? 'border-cream-200/10 bg-espresso-850/80 hover:-translate-y-1 hover:border-gold-400/45'
          : 'border-cream-200/5 bg-espresso-900/60 opacity-70'
      }`}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5 sm:mb-3 sm:gap-2">
        <span className="rounded-full bg-gold-400/10 px-2 py-0.5 text-[9px] font-extrabold text-gold-300 sm:px-2.5 sm:py-1 sm:text-[10px]">
          {localized(lang, item.unitAr, item.unitEn)}
        </span>
        {item.bestSeller && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300 sm:px-2.5 sm:py-1 sm:text-[10px]">
            <SparkIcon className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
            {t('bestTitle')}
          </span>
        )}
        {!item.available && (
          <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-[10px] font-extrabold text-red-300">
            {t('soldOut')}
          </span>
        )}
      </div>

      <h3 className="font-ruqaa text-base leading-relaxed text-cream-50 sm:text-xl">
        {localized(lang, item.ar, item.en)}
      </h3>
      <p className="mt-0.5 text-[10px] font-bold text-cream-300/40 sm:mt-1 sm:text-[11px]">
        {localized(lang, artLabels[item.artType].ar, artLabels[item.artType].en)}
      </p>

      {item.hasNutsOption && item.available && (
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-[11px] font-bold text-cream-200/75 sm:mt-4 sm:text-xs">
          <input
            type="checkbox"
            checked={nuts}
            onChange={(event) => handleNuts(event.target.checked)}
            className="h-3.5 w-3.5 accent-emerald-500 sm:h-4 sm:w-4"
          />
          {t('nutsOption')}
        </label>
      )}

      <div className="mt-auto flex items-end justify-between gap-2 pt-4 sm:gap-3 sm:pt-6">
        <div className="min-w-0">
          <span className="block text-[9px] text-cream-300/55 sm:text-[10px]">
            {t('estimatedTotal')}
          </span>
          <span
            className={`block text-sm font-extrabold sm:text-base ${item.price === null ? 'text-gold-300' : 'text-emerald-400'}`}
          >
            {item.price === null ? t('priceOnWhatsapp') : formatMoney(item.price, lang)}
          </span>
          {inCart > 0 && (
            <span className="mt-0.5 block text-[9px] font-bold text-gold-300 sm:mt-1 sm:text-[10px]">
              {inCart} {t('inCart')}
            </span>
          )}
        </div>

        {item.available ? (
          inCart === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(item.id)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-200 text-base font-extrabold text-espresso-950 transition hover:bg-gold-400 sm:h-11 sm:w-11 sm:text-lg"
              aria-label={`${t('addToOrder')}: ${localized(lang, item.ar, item.en)}`}
            >
              <PlusIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          ) : (
            <div className="flex items-center gap-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 p-0.5 sm:gap-1 sm:p-1">
              <button
                type="button"
                onClick={() => setQty(item.id, inCart - 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-espresso-800 text-xs font-bold text-cream-100 sm:h-8 sm:w-8 sm:text-sm"
                aria-label={`− ${localized(lang, item.ar, item.en)}`}
              >
                −
              </button>
              <span className="w-4 text-center text-xs font-extrabold text-cream-50 sm:w-5 sm:text-sm">
                {inCart}
              </span>
              <button
                type="button"
                onClick={() => setQty(item.id, inCart + 1)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-bold text-espresso-950 sm:h-8 sm:w-8"
                aria-label={`+ ${localized(lang, item.ar, item.en)}`}
              >
                <PlusIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setQty(item.id, 0)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-red-300 sm:h-8 sm:w-8"
                aria-label={`${t('clearCart')}: ${localized(lang, item.ar, item.en)}`}
              >
                <TrashIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>
            </div>
          )
        ) : (
          <span className="rounded-full border border-cream-200/15 px-2 py-1 text-[10px] font-bold text-cream-300/60 sm:px-3 sm:py-2 sm:text-xs">
            {t('soldOut')}
          </span>
        )}
      </div>
    </article>
  );
}
