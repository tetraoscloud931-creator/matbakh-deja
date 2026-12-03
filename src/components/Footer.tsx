import { useRef } from 'react';
import { INSTAGRAM_URL, PHONE_DISPLAY, TIKTOK_URL } from '../data/constants';
import { translate } from '../data/i18n';
import { useApp } from '../state/useApp';
import { InstagramIcon, TikTokIcon } from './Icons';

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
    <footer className="border-t border-cream-200/10 bg-espresso-950 py-10">
      <div className="shell grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <button
            type="button"
            onClick={handleBrandTap}
            className="group text-start"
            aria-label="Matbkh Deja"
          >
            <span className="font-ruqaa text-2xl text-cream-50 transition group-hover:text-gold-300">
              {lang === 'ar' ? 'مطبخ ديجا' : 'Matbkh Deja'}
            </span>
            <p className="mt-2 max-w-xs text-xs leading-6 text-cream-300/60">
              {t('footerTagline')}
            </p>
          </button>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-extrabold text-gold-300" dir="ltr">
            WhatsApp
          </h3>
          <a
            href={`tel:${PHONE_DISPLAY}`}
            className="text-sm font-bold text-cream-100 hover:text-gold-300"
            dir="ltr"
          >
            <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
          </a>
        </div>

        <div>
          <h3 className="mb-3 text-xs font-extrabold text-gold-300">{t('footerNotesTitle')}</h3>
          <p className="text-xs leading-6 text-cream-300/60">{t('footerNote1')}</p>
          <p className="text-xs leading-6 text-cream-300/60">{t('footerNote2')}</p>
        </div>

        <div className="flex items-start gap-3 sm:justify-end">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-200/15 text-cream-200 hover:border-gold-400 hover:text-gold-300"
            aria-label="Instagram"
          >
            <InstagramIcon className="h-4 w-4" />
          </a>
          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-200/15 text-cream-200 hover:border-gold-400 hover:text-gold-300"
            aria-label="TikTok"
          >
            <TikTokIcon className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="shell mt-8 border-t border-cream-200/10 pt-5 text-center text-[11px] text-cream-300/45">
        © {new Date().getFullYear()} {t('rights')}
      </div>
    </footer>
  );
}
