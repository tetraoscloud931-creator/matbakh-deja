import { useState } from 'react';
import { PHONE_DISPLAY } from '../data/constants';
import { translate, type TranslationKey } from '../data/i18n';
import { copyText } from '../lib/clipboard';
import { useApp } from '../state/useApp';
import { CashIcon, CheckIcon, CopyIcon, InstaPayIcon } from './Icons';

export default function PaymentMethodsSection() {
  const { lang, pushToast } = useApp();
  const t = (key: TranslationKey) => translate(lang, key);
  const [copied, setCopied] = useState(false);

  const copyPhone = async () => {
    const ok = await copyText(PHONE_DISPLAY);
    if (ok) setCopied(true);
    pushToast(ok ? t('paymentCopied') : t('copyFailed'), ok ? 'success' : 'error');
  };

  return (
    <section id="payment" aria-labelledby="payment-title" className="scroll-mt-24 py-12 sm:py-16">
      <div className="shell">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('paymentOver')}</p>
          <h2 id="payment-title" className="mt-2 font-ruqaa text-3xl text-cream-50 sm:text-4xl">
            {t('paymentTitle')}
          </h2>
          <p className="mt-3 text-sm leading-8 text-cream-200/90">{t('paymentDesc')}</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <article className="panel flex flex-col p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold-400/35 bg-gold-400/10 text-gold-300"
                aria-hidden="true"
              >
                <InstaPayIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-cream-50">{t('paymentInstapay')}</h3>
                <p className="mt-1.5 text-sm leading-6 text-cream-200/85">
                  {t('paymentInstapayDesc')}
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-cream-200/15 bg-espresso-950/50 p-4">
              <p className="text-[10px] font-extrabold tracking-widest text-gold-300">
                {t('paymentPhoneLabel')}
              </p>
              <a
                href={`tel:${PHONE_DISPLAY}`}
                className="mt-1 block text-xl font-extrabold text-cream-50 transition hover:text-gold-300"
                dir="ltr"
              >
                <bdi dir="ltr">{PHONE_DISPLAY}</bdi>
              </a>
              <button
                type="button"
                onClick={copyPhone}
                className="ghost-btn mt-3 w-full justify-center text-xs"
              >
                {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                {copied ? t('paymentCopied') : t('paymentCopy')}
              </button>
            </div>
          </article>

          <article className="panel flex flex-col p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cream-200/20 bg-cream-200/5 text-cream-100"
                aria-hidden="true"
              >
                <CashIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-cream-50">{t('paymentCod')}</h3>
                <p className="mt-1.5 text-sm leading-6 text-cream-200/85">{t('paymentCodDesc')}</p>
              </div>
            </div>
          </article>
        </div>

        <p className="mt-4 max-w-3xl text-[11px] leading-relaxed text-cream-200/75">
          {t('paymentNote')}
        </p>
      </div>
    </section>
  );
}
