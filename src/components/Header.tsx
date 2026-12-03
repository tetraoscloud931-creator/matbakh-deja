import { useEffect, useRef, useState } from 'react';
import { translate, type TranslationKey } from '../data/i18n';
import { formatMoney, formatSummaryTotal } from '../lib/format';
import { focusOrderDetails } from '../lib/orderValidation';
import { useApp } from '../state/useApp';
import AnnouncementBanner from './AnnouncementBanner';
import { CartIcon, CloseIcon, MoonIcon, SunIcon } from './Icons';
import TextSizeControls from './TextSizeControls';

interface HeaderProps {
  onOpenFaq: () => void;
  onOpenHome?: () => void;
  onOpenReviews?: () => void;
  onToggleLang?: () => void;
}

export default function Header({
  onOpenFaq,
  onOpenHome,
  onOpenReviews,
  onToggleLang,
}: HeaderProps) {
  const { lang, toggleLang, summary, details, pushToast } = useApp();
  const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light'
      ? 'light'
      : 'dark',
  );
  const popoverRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'light') {
      document.documentElement.dataset.theme = 'light';
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      localStorage.setItem('matbakh-deja:v1:theme', next);
    } catch {
      // Ignore storage errors.
    }
  };

  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!popoverRef.current?.contains(event.target as Node)) setPopoverOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [popoverOpen]);

  const links: { href: string; label: TranslationKey }[] = [
    { href: '#menu', label: 'navMenu' },
    { href: '#feasts', label: 'navFeasts' },
    { href: '#story', label: 'navStory' },
  ];

  const cartLines = summary.lines.slice(0, 4);

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/10 bg-espresso-950/90 backdrop-blur-xl">
      <div className="shell flex h-[4.5rem] items-center justify-between gap-3">
        <a
          href="#top"
          onClick={() => onOpenHome?.()}
          className="group flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0"
          aria-label="Matbakh Deja"
        >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-cream-200/20 bg-cream-200/10 text-cream-200 transition group-hover:border-gold-400 shrink-0">
            <svg
              className="h-4 w-4 sm:h-5 sm:w-5"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 16H27C27 22.0751 22.0751 27 16 27C9.92487 27 5 22.0751 5 16Z"
                fill="var(--color-cream-100)"
              />
              <path
                d="M11 27H21"
                stroke="var(--color-gold-400)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M11 11C11 9.5 12 8.5 12 7"
                stroke="var(--color-gold-400)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M16 11C16 9.5 17 8.5 17 7"
                stroke="var(--color-gold-400)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M21 11C21 9.5 22 8.5 22 7"
                stroke="var(--color-gold-400)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="hidden leading-tight text-start sm:block" dir="ltr">
            <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-cream-300/70">
              MATBAKH
            </span>
            <span className="block font-display text-sm font-bold tracking-wider text-cream-100 sm:text-lg">
              DEJA
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('navMenu')}>
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => onOpenHome?.()}
              className="rounded-full px-3.5 py-2 text-sm font-bold text-cream-200/80 transition hover:bg-cream-200/10 hover:text-gold-300"
            >
              {t(link.label)}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenFaq}
            className="rounded-full px-3.5 py-2 text-sm font-bold text-cream-200/80 transition hover:bg-cream-200/10 hover:text-gold-300"
          >
            {t('navFaq')}
          </button>
          <button
            type="button"
            onClick={onOpenReviews}
            className="rounded-full px-3.5 py-2 text-sm font-bold text-cream-200/80 transition hover:bg-cream-200/10 hover:text-gold-300"
          >
            {t('navReviews')}
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-cream-200/20 text-gold-300 transition hover:border-gold-400 hover:bg-gold-400/10"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleLang ?? toggleLang}
            className="rounded-full border border-cream-200/20 px-3 py-2 text-xs font-extrabold text-gold-300 transition hover:border-gold-400 hover:bg-gold-400/10"
            aria-label={lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            {t('languageButton')}
          </button>

          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => {
                setPopoverOpen((open) => !open);
                setMobileOpen(false);
              }}
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-cream-200 text-espresso-950 transition hover:bg-gold-400"
              aria-label={t('navCart')}
              aria-expanded={popoverOpen}
            >
              <CartIcon className="h-5 w-5" />
              {summary.count > 0 && (
                <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-extrabold text-cream-50">
                  {summary.count}
                </span>
              )}
            </button>

            {popoverOpen && (
              <div className="popover-panel fixed left-1/2 top-[3.3rem] z-[60] -translate-x-1/2 max-h-[calc(100vh-5rem)] w-[min(18rem,calc(100vw-1rem))] overflow-y-auto rounded-3xl border border-cream-200/15 bg-espresso-900 p-4 shadow-2xl">
                {' '}
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-ruqaa text-xl text-cream-100">{t('reviewCartTitle')}</h2>
                  <button
                    type="button"
                    onClick={() => setPopoverOpen(false)}
                    className="text-cream-300/70 hover:text-cream-100"
                    aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
                {cartLines.length === 0 ? (
                  <p className="rounded-2xl bg-espresso-800/70 p-4 text-xs leading-relaxed text-cream-300/70">
                    {t('emptyCart')}
                  </p>
                ) : (
                  <ul className="space-y-2 text-xs text-cream-200">
                    {cartLines.map((line) => (
                      <li
                        key={line.id}
                        className="flex items-center justify-between gap-2 border-b border-cream-200/10 pb-2"
                      >
                        <span className="truncate">
                          {line.qty} × {line.name}
                        </span>
                        <span className="shrink-0 font-bold text-gold-300">
                          {line.priceOnWa
                            ? t('priceOnWhatsapp')
                            : formatMoney(line.lineTotal, lang)}
                        </span>
                      </li>
                    ))}
                    {summary.lines.length > cartLines.length && (
                      <li className="text-cream-300/60">
                        + {summary.lines.length - cartLines.length}
                      </li>
                    )}
                  </ul>
                )}
                <div className="mt-4 flex items-center justify-between text-sm font-extrabold">
                  <span className="text-cream-200/85">{t('itemsTotal')}</span>
                  <span className="text-emerald-400">
                    {formatSummaryTotal(summary.total, summary.lines, lang)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPopoverOpen(false);
                    if (summary.lines.length === 0 && !details.notes.trim()) {
                      pushToast(t('needItem'), 'error');
                      return;
                    }
                    onOpenHome?.();
                    focusOrderDetails(details, lang);
                  }}
                  className="primary-btn mt-4 w-full"
                >
                  {t('goCheckout')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-cream-200/20 text-cream-100 lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={lang === 'ar' ? 'القائمة' : 'Menu'}
          >
            <span className="text-lg" aria-hidden="true">
              {mobileOpen ? '×' : '☰'}
            </span>
          </button>
        </div>
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
          mobileOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="overflow-hidden">
          <nav
            className="dropbar border-t border-cream-200/10 bg-espresso-900 px-4 py-3"
            aria-hidden={!mobileOpen}
          >
            <div className="shell space-y-3">
              <div className="rounded-2xl border border-cream-200/10 bg-espresso-850 p-2">
                <AnnouncementBanner />
              </div>
              <TextSizeControls />
              <div className="grid grid-cols-2 gap-2">
                {links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenHome?.();
                    }}
                    className="rounded-xl bg-cream-200/5 px-3 py-2.5 text-sm font-bold text-cream-200"
                  >
                    {t(link.label)}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenFaq();
                  }}
                  className="rounded-xl bg-cream-200/5 px-3 py-2.5 text-sm font-bold text-cream-200"
                >
                  {t('navFaq')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenReviews?.();
                  }}
                  className="rounded-xl bg-cream-200/5 px-3 py-2.5 text-sm font-bold text-cream-200"
                >
                  {t('navReviews')}
                </button>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
