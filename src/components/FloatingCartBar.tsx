import { useLayoutEffect, useRef } from 'react';
import { translate } from '../data/i18n';
import { formatSummaryTotal } from '../lib/format';
import { useApp } from '../state/useApp';
import { CartIcon } from './Icons';

interface FloatingCartBarProps {
  onOpenOrder: () => void;
}

export default function FloatingCartBar({ onOpenOrder }: FloatingCartBarProps) {
  const { lang, summary } = useApp();
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const barRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = barRef.current;
    if (!element) {
      document.documentElement.style.removeProperty('--bottom-bar-height');
      return;
    }

    const updateBottomBarHeight = () => {
      const obscuredHeight = Math.max(0, window.innerHeight - element.getBoundingClientRect().top);
      document.documentElement.style.setProperty('--bottom-bar-height', `${obscuredHeight}px`);
    };

    updateBottomBarHeight();
    const observer =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateBottomBarHeight) : null;
    observer?.observe(element);
    window.addEventListener('resize', updateBottomBarHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateBottomBarHeight);
      document.documentElement.style.removeProperty('--bottom-bar-height');
    };
  }, [summary.count]);

  if (summary.count === 0) return null;

  return (
    <div
      ref={barRef}
      className="cart-float fixed bottom-3 end-3 z-[60] w-[min(16rem,calc(100vw-1.5rem))] sm:w-[min(18rem,calc(100vw-1.5rem))]"
    >
      <button
        type="button"
        onClick={onOpenOrder}
        className="flex w-full items-center justify-between gap-2 rounded-full border border-gold-400/40 bg-espresso-850/95 px-3 py-2 shadow-2xl backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-3"
        aria-label={`${t('viewOrder')} (${summary.count})`}
      >
        <span className="flex min-w-0 items-center gap-1.5 text-xs font-extrabold text-cream-50 sm:gap-2 sm:text-sm">
          <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-400 text-espresso-950 sm:h-9 sm:w-9">
            <CartIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="absolute -top-1 -end-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[8px] font-extrabold text-espresso-950 sm:h-4 sm:min-w-4 sm:text-[9px]">
              {summary.count}
            </span>
          </span>
          <span className="truncate">{t('viewOrder')}</span>
        </span>
        <span className="shrink-0 text-xs font-extrabold text-emerald-400 sm:text-sm">
          {formatSummaryTotal(summary.total, summary.lines, lang)}
        </span>
      </button>
    </div>
  );
}
