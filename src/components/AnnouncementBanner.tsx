import { localized } from '../lib/format';
import { useApp } from '../state/useApp';

export default function AnnouncementBanner() {
  const { banner, lang } = useApp();

  if (!banner.enabled) return null;
  const text = localized(lang, banner.ar, banner.en || banner.ar);
  if (!text.trim()) return null;

  return (
    <div className="relative z-50 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 px-4 py-2 text-center text-xs font-extrabold text-espresso-950 sm:text-sm">
      <span className="mx-2" aria-hidden="true">
        ✦
      </span>
      {text}
      <span className="mx-2" aria-hidden="true">
        ✦
      </span>
    </div>
  );
}
