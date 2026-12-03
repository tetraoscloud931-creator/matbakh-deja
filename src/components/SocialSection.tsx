import { INSTAGRAM_URL, TIKTOK_URL } from '../data/constants';
import { translate } from '../data/i18n';
import { useApp } from '../state/useApp';
import { ArrowIcon, InstagramIcon, TikTokIcon } from './Icons';

export default function SocialSection() {
  const { lang } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <section id="social" className="scroll-mt-24 py-16">
      <div className="shell">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">
            <bdi dir="ltr">@matbkhdeja_2000</bdi>
          </p>
          <h2 className="mt-2 font-ruqaa text-4xl text-cream-50 sm:text-5xl">{t('socialTitle')}</h2>
          <p className="mt-2 text-sm text-cream-300/65">{t('socialSub')}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-3xl border border-cream-200/10 bg-espresso-850/70 p-6 transition hover:border-gold-400/40"
          >
            <span className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-50 text-espresso-950">
                <TikTokIcon className="h-6 w-6" />
              </span>
              <span>
                <strong className="block text-cream-50" dir="ltr">
                  TikTok
                </strong>
                <span className="text-xs text-cream-300/60">
                  <bdi dir="ltr">@mariamelsayed5099</bdi>
                </span>
              </span>
            </span>
            <ArrowIcon className="h-5 w-5 text-gold-300 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </a>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-3xl border border-cream-200/10 bg-espresso-850/70 p-6 transition hover:border-gold-400/40"
          >
            <span className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-600 text-espresso-950">
                <InstagramIcon className="h-6 w-6" />
              </span>
              <span>
                <strong className="block text-cream-50" dir="ltr">
                  Instagram
                </strong>
                <span className="text-xs text-cream-300/60">
                  <bdi dir="ltr">@matbkhdeja_2000</bdi>
                </span>
              </span>
            </span>
            <ArrowIcon className="h-5 w-5 text-gold-300 transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
