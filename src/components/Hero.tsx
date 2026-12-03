import { useState } from 'react';
import { INSTAGRAM_URL, PHONE_DISPLAY, TIKTOK_URL } from '../data/constants';
import { translate } from '../data/i18n';
import { copyText } from '../lib/clipboard';
import { useApp } from '../state/useApp';
import ContactAvatar from './ContactAvatar';
import { ArrowIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from './Icons';

const MAIN_IMAGE =
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80';
const SWEETS_IMAGE =
  'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80';

export default function Hero() {
  const { lang, pushToast, contact } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const [copied, setCopied] = useState(false);
  const contactName = lang === 'ar' ? contact.nameAr : contact.nameEn;

  const copyPhone = async () => {
    const ok = await copyText(PHONE_DISPLAY);
    setCopied(ok);
    pushToast(ok ? t('copied') : t('copyFailed'), ok ? 'success' : 'error');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section id="top" className="relative overflow-hidden grain">
      <div className="pointer-events-none absolute -top-24 -end-24 h-80 w-80 rounded-full bg-gold-400/10 blur-3xl" />
      <div className="pointer-events-none absolute top-40 -start-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

      <div className="shell relative grid items-center gap-6 py-6 sm:gap-10 sm:py-10 lg:grid-cols-12 lg:gap-12 lg:py-20">
        <div className="lg:col-span-7 text-center lg:text-start">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-cream-200/20 bg-cream-200/10 px-4 py-1.5 text-xs font-bold text-cream-100 shadow-sm sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {t('heroBadge')}
          </span>

          <h1 className="max-w-3xl text-2xl font-extrabold leading-[1.25] tracking-tight text-cream-100 sm:text-4xl lg:text-[46px]">
            {t('heroHeadline')}
          </h1>

          <p className="mx-auto mb-5 mt-4 max-w-2xl text-sm leading-relaxed text-cream-200/90 lg:mx-0 sm:mb-7 sm:text-base lg:text-lg">
            {t('heroDesc')}
          </p>

          <div className="mb-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
            <a href="#menu" className="primary-btn w-full sm:w-auto">
              {t('heroBtnMenu')}
              <ArrowIcon className="h-4 w-4 rtl:rotate-180" />
            </a>
            <a
              href={`https://wa.me/201038856644?text=${encodeURIComponent(
                lang === 'ar'
                  ? 'أهلاً مطبخ ديجا، حابّ أطلب من المنيو.'
                  : 'Hi Matbakh Deja, I would like to order from the menu.',
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ghost-btn w-full sm:w-auto"
            >
              <WhatsAppIcon className="h-4 w-4 text-emerald-400" />
              {t('heroBtnWa')}
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
            <div className="max-w-full rounded-2xl border border-cream-200/20 bg-cream-200/10 px-4 py-3 backdrop-blur sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <span
                  dir="ltr"
                  className="inline-block shrink-0 rounded-full bg-gold-400 px-3.5 py-0.5 font-display text-xs italic tracking-wide text-espresso-950 shadow-sm"
                >
                  Order Now
                </span>
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="min-w-0 text-start">
                    <p className="text-[10px] font-bold text-cream-200/70">{t('chatWith')}</p>
                    <p className="max-w-[9.5rem] truncate text-xs font-extrabold text-cream-50 sm:max-w-[12rem] sm:text-sm">
                      <bdi dir={lang === 'ar' ? 'rtl' : 'ltr'}>{contactName}</bdi>
                    </p>
                  </div>
                  <ContactAvatar
                    photoUrl={contact.photoUrl}
                    name={contactName}
                    className="h-9 w-9 sm:h-10 sm:w-10"
                  />
                </div>
              </div>
              <div className="my-2.5 h-1 w-full rounded-full bg-gold-400/60" aria-hidden="true" />
              <div className="flex items-center gap-3">
                <a
                  href={`tel:${PHONE_DISPLAY}`}
                  dir="ltr"
                  className="font-display text-lg font-bold tracking-wider text-cream-100 transition hover:text-gold-400 sm:text-2xl"
                >
                  <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
                </a>
                <button
                  type="button"
                  onClick={copyPhone}
                  className="rounded-lg bg-cream-200/15 px-2.5 py-1 text-xs font-bold text-cream-100 transition hover:bg-gold-400/20"
                >
                  {copied ? '✓' : t('copyPhone')}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={lang === 'ar' ? 'تيك توك' : 'TikTok'}
                className="inline-flex items-center gap-2 rounded-2xl border border-cream-200/20 bg-cream-200/10 px-4 py-2.5 text-xs font-bold text-cream-100 transition hover:border-gold-400/40"
              >
                <TikTokIcon className="h-4 w-4 text-gold-300" />
                <bdi dir="ltr">@mariamelsayed5099</bdi>
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={lang === 'ar' ? 'انستجرام' : 'Instagram'}
                className="inline-flex items-center gap-2 rounded-2xl border border-cream-200/20 bg-cream-200/10 px-4 py-2.5 text-xs font-bold text-cream-100 transition hover:border-gold-400/40"
              >
                <InstagramIcon className="h-4 w-4 text-gold-300" />
                <bdi dir="ltr">@matbkhdeja_2000</bdi>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="mx-auto max-w-md">
            <div className="rounded-2xl border border-cream-200/15 bg-cream-200/5 p-3 shadow-soft backdrop-blur sm:rounded-3xl sm:p-5">
              <div className="relative overflow-hidden rounded-2xl bg-espresso-900/80 aspect-[4/3]">
                <img
                  src={MAIN_IMAGE}
                  alt={
                    lang === 'ar' ? 'مشويات وطواجن مطبخ ديجا' : 'Matbakh Deja grills and casseroles'
                  }
                  className="h-full w-full object-cover transition duration-700 hover:scale-105"
                  onError={(event) => {
                    event.currentTarget.src =
                      'https://placehold.co/800x600/4A2511/FAF5EE?text=Matbakh+Deja+Home+Kitchen';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/25 to-transparent" />
                <div className="absolute end-3 top-3 rounded-full bg-cream-100/95 px-3 py-1 text-xs font-extrabold text-espresso-950 shadow-sm">
                  {lang === 'ar' ? 'لحوم بلدي ودجاج فريش' : 'Baladi meat & fresh poultry'}
                </div>
                <div className="absolute inset-x-4 bottom-4 text-cream-100">
                  <p className="text-xs font-bold text-gold-400 sm:text-sm">
                    {lang === 'ar'
                      ? 'مشويات على الفحم • طواجن • مجمدات متبلة'
                      : 'Grills • Casseroles • Marinated frozen'}
                  </p>
                  <h2 className="text-xl font-extrabold sm:text-2xl">
                    {lang === 'ar'
                      ? 'أكل بيتي أصيل يشرّف سفرتك'
                      : 'Authentic home cooking for your table'}
                  </h2>
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:mt-3.5 sm:gap-3.5">
                <div className="hero-sweets-card rounded-2xl border border-cream-200/10 bg-cream-200/5 p-3">
                  <div className="mb-2 aspect-[16/10] overflow-hidden rounded-xl bg-cream-200/10">
                    <img
                      src={SWEETS_IMAGE}
                      alt={lang === 'ar' ? 'براونيز وتيراميسو' : 'Brownies and tiramisu'}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src =
                          'https://placehold.co/600x400/B85D3B/FAF5EE?text=Brownies+%26+Tiramisu';
                      }}
                    />
                  </div>
                  <span className="block text-[11px] font-bold text-gold-400">
                    {lang === 'ar' ? 'حلويات مطبخ ديجا' : 'Matbakh Deja sweets'}
                  </span>
                  <h3 className="text-sm font-extrabold text-cream-100">
                    {lang === 'ar' ? 'براونيز وتيراميسو' : 'Brownies & tiramisu'}
                  </h3>
                </div>

                <div className="flex flex-col justify-between rounded-2xl bg-espresso-900/90 p-3.5 text-cream-100">
                  <span className="self-start rounded-full border border-gold-400/40 bg-gold-400/10 px-2.5 py-0.5 text-[11px] font-bold text-gold-400">
                    {lang === 'ar' ? 'خدمة التسويات' : 'Cooking service'}
                  </span>
                  <p className="my-1.5 text-xs font-bold leading-snug sm:text-sm">
                    {lang === 'ar'
                      ? 'تسوية بط، رومي، ضاني، محاشي ومقليات بحجز مسبق 48 ساعة.'
                      : 'Duck, turkey, lamb, stuffed dishes and fried items with 48h advance booking.'}
                  </p>
                  <a href="#policies" className="text-xs font-bold text-gold-400 hover:underline">
                    {lang === 'ar' ? 'تفاصيل الحجز ←' : 'Booking details →'}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
