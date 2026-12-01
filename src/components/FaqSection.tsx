import { FAQS } from '../data/faq';
import { translate } from '../data/i18n';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';

export default function FaqSection() {
  const { lang } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);

  return (
    <section className="border-y border-cream-200/10 bg-espresso-900/45 py-16">
      <div className="shell grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('faqOver')}</p>
          <h2 className="mt-2 font-ruqaa text-4xl text-cream-50">{t('faqTitle')}</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, index) => (
            <details
              key={faq.qAr}
              className="group rounded-2xl border border-cream-200/10 bg-espresso-850/60 px-5 py-4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-extrabold text-cream-100">
                <span>
                  <span className="me-2 text-gold-400">{String(index + 1).padStart(2, '0')}</span>
                  {localized(lang, faq.qAr, faq.qEn)}
                </span>
                <span
                  className="text-lg text-gold-300 transition group-open:rotate-45"
                  aria-hidden="true"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-xs leading-7 text-cream-300/70">
                {localized(lang, faq.aAr, faq.aEn)}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
