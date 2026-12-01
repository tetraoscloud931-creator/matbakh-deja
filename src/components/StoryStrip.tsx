import { translate, type TranslationKey } from '../data/i18n';
import { useApp } from '../state/useApp';
import { ClockIcon, FlameIcon, LeafIcon, SparkIcon } from './Icons';

const features: { key: TranslationKey; icon: typeof FlameIcon }[] = [
  { key: 'feature1Title', icon: FlameIcon },
  { key: 'feature2Title', icon: LeafIcon },
  { key: 'feature3Title', icon: ClockIcon },
  { key: 'feature4Title', icon: SparkIcon },
];

export default function StoryStrip() {
  const { lang } = useApp();
  const t = (key: TranslationKey) => translate(lang, key);

  return (
    <section id="story" className="border-y border-cream-200/10 bg-espresso-900/60">
      <div className="shell py-8 sm:py-12">
        <div className="mb-5 max-w-2xl sm:mb-8">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('bestOver')}</p>
          <h2 className="mt-2 font-ruqaa text-2xl text-cream-50 sm:text-3xl lg:text-4xl">
            {t('navStory')}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
          {features.map(({ key, icon: Icon }) => (
            <article
              key={key}
              className="rounded-2xl border border-cream-200/10 bg-espresso-850/70 p-3 transition hover:-translate-y-1 hover:border-gold-400/40 sm:rounded-3xl sm:p-5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold-400/10 text-gold-300 sm:h-11 sm:w-11 sm:rounded-2xl">
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-cream-100 sm:mt-4 sm:text-base">
                {t(key)}
              </h3>
              <p className="mt-1 text-[11px] leading-5 text-cream-300/65 sm:text-xs">
                {t(key.replace('Title', 'Sub') as TranslationKey)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
