import { useState } from 'react';
import { translate } from '../data/i18n';
import { normalizeMenuPhotoUrl } from '../lib/menuPhoto';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { MenuItem } from '../types';
import DishArt from './DishArt';

interface MenuItemPhotoProps {
  item: MenuItem;
  className?: string;
  showPlaceholderLabel?: boolean;
  decorative?: boolean;
}

export default function MenuItemPhoto({
  item,
  className = '',
  showPlaceholderLabel = true,
  decorative = false,
}: MenuItemPhotoProps) {
  const { lang } = useApp();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const name = localized(lang, item.ar, item.en);
  const safeImageUrl = normalizeMenuPhotoUrl(item.imageUrl ?? '');
  const showPhoto = Boolean(safeImageUrl) && failedSrc !== safeImageUrl;

  return (
    <div
      className={`relative isolate overflow-hidden bg-espresso-900 ${className}`}
      role={showPhoto || decorative ? undefined : 'img'}
      aria-label={
        showPhoto || decorative ? undefined : translate(lang, 'illustrativePhotoAlt', { name })
      }
    >
      {showPhoto ? (
        <img
          src={safeImageUrl ?? ''}
          alt={decorative ? '' : translate(lang, 'menuPhotoAlt', { name })}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(safeImageUrl)}
        />
      ) : (
        <>
          <DishArt category={item.category} />
          {showPlaceholderLabel && (
            <span className="absolute bottom-2 end-2 rounded-full bg-espresso-950/75 px-2.5 py-1 text-[10px] font-bold text-cream-100 ring-1 ring-cream-200/20 backdrop-blur-sm">
              {translate(lang, 'illustrativePhoto')}
            </span>
          )}
        </>
      )}
    </div>
  );
}
