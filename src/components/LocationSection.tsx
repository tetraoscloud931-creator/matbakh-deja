import { PHONE_DISPLAY, WHATSAPP_NUMBER } from '../data/constants';
import { translate, type TranslationKey } from '../data/i18n';
import { useApp } from '../state/useApp';
import { WhatsAppIcon } from './Icons';

const MAP_EMBED_URL =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3607.8696713857516!2d31.424997999999995!3d30.0105226!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583cc2370dad2b%3A0x607a753ebca8ae12!2s161%20Street%2033%2C%20street%2C%20New%20Cairo%201%2C%20Cairo%20Governorate%204723126%2C%20Egypt!5e1!3m2!1sen!2ssa!4v1796415324911!5m2!1sen!2ssa';

export default function LocationSection() {
  const { lang } = useApp();
  const t = (key: TranslationKey) => translate(lang, key);

  return (
    <section
      id="location"
      aria-labelledby="location-title"
      className="scroll-mt-24 pb-16 pt-12 sm:pb-20 sm:pt-16"
    >
      <div className="shell">
        <div className="mb-6 max-w-2xl">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">
            {t('locationOver')}
          </p>
          <h2 id="location-title" className="mt-2 font-ruqaa text-3xl text-cream-50 sm:text-4xl">
            {t('locationTitle')}
          </h2>
          <p className="mt-3 text-sm leading-8 text-cream-200/90">{t('locationDesc')}</p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-cream-200/15 bg-espresso-900/60 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.8)]">
          <div className="aspect-[4/3] max-h-[520px] w-full sm:aspect-[16/9]">
            <iframe
              title={t('locationMapTitle')}
              src={MAP_EMBED_URL}
              className="h-full w-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-cream-200/75">{t('locationNote')}</p>

        <div className="mt-4 grid gap-3 rounded-2xl border border-cream-200/15 bg-espresso-900/55 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <p className="text-sm font-bold leading-6 text-cream-100">{t('locationDelivery')}</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t('locationWhatsappText'))}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ghost-btn justify-center text-xs sm:justify-start"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>{t('locationInquiry')}</span>
            <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
          </a>
        </div>
      </div>
    </section>
  );
}
