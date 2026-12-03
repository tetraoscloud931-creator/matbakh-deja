import { useEffect, useRef } from 'react';
import { translate } from '../data/i18n';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { MenuItem } from '../types';
import { CloseIcon } from './Icons';
import MenuItemPhoto from './MenuItemPhoto';

interface MenuItemLightboxProps {
  item: MenuItem;
  open: boolean;
  onClose: () => void;
}

export default function MenuItemLightbox({ item, open, onClose }: MenuItemLightboxProps) {
  const { lang } = useApp();
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const name = localized(lang, item.ar, item.en);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;

    returnFocusRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      returnFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={translate(lang, 'menuPhotoAlt', { name })}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className="lightbox-backdrop absolute inset-0 cursor-zoom-out bg-espresso-950/90 backdrop-blur-md"
      />

      <div className="lightbox-panel relative w-full max-w-3xl overflow-hidden rounded-2xl border border-cream-200/20 bg-espresso-900 shadow-soft sm:rounded-3xl">
        <MenuItemPhoto item={item} className="aspect-[16/10] w-full" />

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute end-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-espresso-950/80 text-cream-100 ring-1 ring-cream-200/20 transition hover:bg-gold-400 hover:text-espresso-950"
          aria-label={translate(lang, 'closePhoto')}
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
