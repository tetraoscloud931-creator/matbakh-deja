import { translate } from '../data/i18n';
import { FEASTS } from '../data/feasts';
import { formatNumber, localized } from '../lib/format';
import { useApp } from '../state/useApp';
import { PlusIcon, SparkIcon } from './Icons';

export default function FeastsSection() {
  const { lang, menu, addFeast } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <section id="feasts" className="scroll-mt-24 py-12 sm:py-16 lg:py-20">
      <div className="shell">
        <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('feastOver')}</p>
        <h2 className="mt-2 font-ruqaa text-2xl text-cream-50 sm:text-3xl lg:text-4xl">
          {t('feastTitle')}
        </h2>
        <p className="mt-2 max-w-2xl text-xs text-cream-300/65 sm:text-sm">{t('feastSub')}</p>

        <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5 lg:grid-cols-3">
          {FEASTS.map((feast) => {
            const priced = feast.items.every(
              (line) => menu.find((item) => item.id === line.itemId)?.price !== null,
            );
            const total = feast.items.reduce((sum, line) => {
              const item = menu.find((entry) => entry.id === line.itemId);
              return sum + (item?.price ?? 0) * line.qty;
            }, 0);
            const available = feast.items.every(
              (line) => menu.find((item) => item.id === line.itemId)?.available,
            );

            return (
              <article key={feast.id} className="panel flex flex-col p-4 sm:p-5 lg:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-ruqaa text-xl text-cream-50 sm:text-2xl">
                      {localized(lang, feast.titleAr, feast.titleEn)}
                    </h3>
                    <span className="mt-1 inline-block rounded-full bg-gold-400/10 px-2.5 py-1 text-[10px] font-extrabold text-gold-300">
                      {localized(lang, feast.servesAr, feast.servesEn)}
                    </span>
                  </div>
                  <SparkIcon className="h-5 w-5 shrink-0 text-gold-400" />
                </div>

                <ul className="mt-4 flex-1 space-y-2 text-[11px] leading-relaxed text-cream-200/75 sm:mt-5 sm:space-y-3 sm:text-xs">
                  {feast.items.map((line) => (
                    <li key={line.itemId} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>
                        <strong className="text-cream-100">{line.qty}×</strong>{' '}
                        {localized(lang, line.labelAr, line.labelEn)}{' '}
                        <span className="text-cream-300/50">
                          {localized(lang, line.noteAr ?? '', line.noteEn ?? '')}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex items-end justify-between gap-3 border-t border-cream-200/10 pt-3 sm:mt-6 sm:pt-4">
                  <div>
                    <span className="block text-[9px] text-cream-300/55 sm:text-[10px]">
                      {t('calcEstimated')}
                    </span>
                    <span className="text-base font-extrabold text-emerald-400 sm:text-lg">
                      {priced ? `${formatNumber(total)} ${t('currency')}` : t('priceOnWhatsapp')}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={!available}
                    onClick={() => addFeast(feast)}
                    className="flex shrink-0 items-center gap-1 rounded-full bg-cream-200 px-3 py-1.5 text-[11px] font-extrabold text-espresso-950 transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
                  >
                    <PlusIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    {t('addFeast')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
