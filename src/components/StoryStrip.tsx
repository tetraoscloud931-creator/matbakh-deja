import { INSTAGRAM_URL, TIKTOK_URL } from '../data/constants';
import { translate, type TranslationKey } from '../data/i18n';
import { useApp } from '../state/useApp';
import { ClockIcon, FlameIcon, InstagramIcon, LeafIcon, SparkIcon, TikTokIcon } from './Icons';

const features: { key: TranslationKey; icon: typeof FlameIcon }[] = [
  { key: 'feature1Title', icon: FlameIcon },
  { key: 'feature2Title', icon: LeafIcon },
  { key: 'feature3Title', icon: ClockIcon },
  { key: 'feature4Title', icon: SparkIcon },
];

const stats: TranslationKey[] = ['storyStat1', 'storyStat2', 'storyStat3'];

export default function StoryStrip() {
  const { lang } = useApp();
  const t = (key: TranslationKey) => translate(lang, key);

  return (
    <section
      id="story"
      className="relative overflow-hidden border-y border-cream-200/10 bg-espresso-900/60"
    >
      <div className="shell py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-10">
          <div className="min-w-0">
            <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('storyOver')}</p>
            <h2 className="mt-2 font-ruqaa text-3xl text-cream-50 sm:text-4xl lg:text-5xl">
              {t('storyTitle')}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-8 text-cream-100/95 sm:text-base">
              {t('storyLead')}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-8 text-cream-200/90">{t('storyP1')}</p>
            <p className="mt-3 max-w-2xl text-sm leading-8 text-cream-200/90">{t('storyP2')}</p>
            <p className="mt-5 font-display text-sm italic text-gold-300">
              <bdi dir="ltr">{t('storySignature')}</bdi>
            </p>
          </div>

          <div className="panel relative overflow-hidden p-5 sm:p-7">
            <span
              className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full border border-gold-400/25"
              aria-hidden="true"
            />
            <p className="text-[11px] font-extrabold tracking-widest text-gold-400">
              {t('storyOver')}
            </p>

            <ul className="mt-4 flex flex-wrap gap-2">
              {stats.map((key) => (
                <li
                  key={key}
                  className="rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1.5 text-[11px] font-extrabold text-gold-200"
                >
                  {t(key)}
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-cream-200/10 pt-5">
              <h3 className="text-sm font-extrabold text-cream-50">{t('storyProofTitle')}</h3>
              <p className="mt-2 text-xs leading-7 text-cream-200/90">{t('storyProofBody')}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cream-200/20 px-3 py-2 text-[11px] font-extrabold text-cream-100 transition hover:border-gold-400 hover:text-gold-300"
                >
                  <InstagramIcon className="h-4 w-4" />
                  <bdi dir="ltr">Instagram</bdi>
                </a>
                <a
                  href={TIKTOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cream-200/20 px-3 py-2 text-[11px] font-extrabold text-cream-100 transition hover:border-gold-400 hover:text-gold-300"
                >
                  <TikTokIcon className="h-4 w-4" />
                  <bdi dir="ltr">TikTok</bdi>
                </a>
              </div>
            </div>

            <p className="mt-4 rounded-2xl bg-espresso-950/50 px-4 py-3 text-[11px] leading-6 text-cream-200/80">
              {t('storyNote')}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-2 sm:mt-10 sm:gap-3 lg:grid-cols-4">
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
