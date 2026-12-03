import { itemCopy } from '../data/menu';
import { translate, type TranslationKey } from '../data/i18n';
import { formatMoney, localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { MenuItem, PrepStatus } from '../types';
import { PlusIcon, SparkIcon, TrashIcon } from './Icons';
import MenuItemPhoto from './MenuItemPhoto';

const prepLabels: Record<PrepStatus, TranslationKey> = {
  ready: 'prepReady',
  frozen: 'prepFrozen',
  service: 'prepService',
};

export default function MenuItemCard({ item }: { item: MenuItem }) {
  const { lang, cart, addToCart, setQty, toggleNuts } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const entry = cart[item.id];
  const inCart = entry?.qty ?? 0;
  const nuts = Boolean(entry?.nuts);
  const copy = itemCopy(item.category);
  const prep = item.prep ?? copy.prep;
  const description = localized(lang, item.descAr ?? copy.descAr, item.descEn ?? copy.descEn);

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
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition duration-300 sm:rounded-3xl ${
        item.available
          ? 'border-cream-200/15 bg-espresso-800/70 hover:border-gold-400/45'
          : 'border-cream-200/8 bg-espresso-900/60 opacity-70'
      }`}
    >
      <MenuItemPhoto
        item={item}
        className="aspect-[16/10] w-full shrink-0 border-b border-cream-200/10"
      />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-gold-400/12 px-2.5 py-1 text-[10px] font-extrabold text-gold-300">
            {localized(lang, item.unitAr, item.unitEn)}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
              prep === 'ready'
                ? 'bg-emerald-500/12 text-emerald-300'
                : 'bg-cream-200/10 text-cream-200/90'
            }`}
          >
            {t(prepLabels[prep])}
          </span>
          {item.bestSeller && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-400/10 px-2.5 py-1 text-[10px] font-extrabold text-gold-300">
              <SparkIcon className="h-3 w-3" />
              {t('bestTitle')}
            </span>
          )}
          {!item.available && (
            <span className="rounded-full bg-red-500/15 px-2.5 py-1 text-[10px] font-extrabold text-red-300">
              {t('soldOut')}
            </span>
          )}
        </div>

        <h3 className="font-ruqaa text-lg leading-relaxed text-cream-50">
          {localized(lang, item.ar, item.en)}
        </h3>
        <p className="mt-1 min-h-[2.5rem] text-xs leading-5 text-cream-200/85">{description}</p>

        {item.hasNutsOption && item.available && (
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-bold text-cream-100">
            <input
              type="checkbox"
              checked={nuts}
              onChange={(event) => handleNuts(event.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
            {t('nutsOption')}
          </label>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="min-w-0">
            <span className="block text-[10px] text-cream-200/85">{t('priceLabel')}</span>
            <span
              className={`block text-base font-extrabold ${
                item.price === null ? 'text-gold-300' : 'text-emerald-400'
              }`}
            >
              {item.price === null ? t('priceOnWhatsapp') : formatMoney(item.price, lang)}
            </span>
            {inCart > 0 && (
              <span className="mt-1 block text-[10px] font-bold text-gold-300">
                {inCart} {t('inCart')}
              </span>
            )}
          </div>

          {item.available ? (
            inCart === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(item.id)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-200 text-lg font-extrabold text-espresso-950 transition hover:bg-gold-400"
                aria-label={`${t('addToOrder')}: ${localized(lang, item.ar, item.en)}`}
              >
                <PlusIcon className="h-5 w-5" />
              </button>
            ) : (
              <div className="flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 p-1">
                <button
                  type="button"
                  onClick={() => setQty(item.id, inCart - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-espresso-800 text-sm font-bold text-cream-100"
                  aria-label={`${t('decreaseQty')}: ${localized(lang, item.ar, item.en)}`}
                >
                  −
                </button>
                <span className="w-5 text-center text-sm font-extrabold text-cream-50">
                  {inCart}
                </span>
                <button
                  type="button"
                  onClick={() => setQty(item.id, inCart + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 font-bold text-cream-50"
                  aria-label={`${t('increaseQty')}: ${localized(lang, item.ar, item.en)}`}
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setQty(item.id, 0)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-red-300"
                  aria-label={`${t('removeItem')}: ${localized(lang, item.ar, item.en)}`}
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          ) : (
            <span className="rounded-full border border-cream-200/15 px-3 py-2 text-xs font-bold text-cream-200/80">
              {t('soldOut')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
