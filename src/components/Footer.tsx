import { useRef } from 'react';
import { INSTAGRAM_URL, PHONE_DISPLAY, TIKTOK_URL } from '../data/constants';
import { translate } from '../data/i18n';
import { useApp } from '../state/useApp';
import { InstagramIcon, SparkIcon, TikTokIcon } from './Icons';

interface FooterProps {
  onSecretTap: () => void;
}

export default function Footer({ onSecretTap }: FooterProps) {
  const { lang } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const taps = useRef<number[]>([]);

  const handleBrandTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((time) => now - time < 2500), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      onSecretTap();
    }
  };

  return (
    <footer className="border-t border-cream-200/10 bg-espresso-950 py-6 sm:py-8">
      <div className="shell">
        <div className="flex flex-col items-center text-center">
          <button
            type="button"
            onClick={handleBrandTap}
            className="group inline-flex items-center gap-2 rounded-xl px-2 py-1"
            aria-label="Matbkh Deja"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-gold-400/30 bg-gold-400/10 text-gold-300 transition group-hover:border-gold-400">
              <SparkIcon className="h-4 w-4" />
            </span>
            <span className="font-ruqaa text-lg text-cream-50 transition group-hover:text-gold-300 sm:text-xl">
              {lang === 'ar' ? 'مطبخ ديجا' : 'Matbkh Deja'}
            </span>
          </button>
          <p className="mt-1 max-w-sm text-[10px] leading-5 text-cream-200/80 sm:text-[11px]">
            {t('footerTagline')}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:mt-4 sm:grid-cols-2 sm:gap-3">
          <div className="rounded-2xl border border-cream-200/10 bg-espresso-900/55 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-gold-300" dir="ltr">
              WhatsApp
            </p>
            <a
              href={`tel:${PHONE_DISPLAY}`}
              className="mt-0.5 block text-xs font-bold text-cream-100 hover:text-gold-300"
              dir="ltr"
            >
              <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
            </a>
            <div className="mt-2 flex items-center justify-center gap-2">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/15 text-cream-200 transition hover:border-gold-400 hover:text-gold-300"
                aria-label="Instagram"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-200/15 text-cream-200 transition hover:border-gold-400 hover:text-gold-300"
                aria-label="TikTok"
              >
                <TikTokIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-cream-200/10 bg-espresso-900/55 px-3 py-2.5">
            <p className="text-[10px] font-extrabold text-gold-300">{t('footerNotesTitle')}</p>
            <p className="mt-0.5 text-[11px] leading-5 text-cream-200/80">{t('footerNote1')}</p>
            <p className="text-[11px] leading-5 text-cream-200/80">{t('footerNote2')}</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-cream-200/10 pt-2.5 text-center text-[10px] leading-5 text-cream-200/70">
          <span>
            © {new Date().getFullYear()} {t('rights')}
          </span>
          <button
            type="button"
            onClick={onSecretTap}
            className="font-bold text-cream-200/55 underline-offset-4 transition hover:text-gold-300 hover:underline"
          >
            {lang === 'ar' ? 'دخول الإدارة' : 'Admin'}
          </button>
        </div>
      </div>
    </footer>
  );
}
