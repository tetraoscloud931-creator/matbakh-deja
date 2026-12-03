import { useEffect, useState } from 'react';
import { translate, type TranslationKey } from '../data/i18n';
import { useApp } from '../state/useApp';

type TextSize = 'small' | 'normal' | 'large';

const SIZES: TextSize[] = ['small', 'normal', 'large'];
const STORAGE_KEY = 'matbakh-deja:v1:textSize';

const SIZE_LABELS: Record<TextSize, TranslationKey> = {
  small: 'textSizeSmall',
  normal: 'textSizeNormal',
  large: 'textSizeLarge',
};

const GLYPHS: Record<TextSize, string> = {
  small: 'أ',
  normal: 'Aأ',
  large: 'A',
};

function readInitialSize(): TextSize {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'small' || saved === 'large' || saved === 'normal') return saved;
  } catch {
    // storage unavailable
  }
  return 'normal';
}

export default function TextSizeToggle() {
  const { lang } = useApp();
  const [size, setSize] = useState<TextSize>(readInitialSize);

  useEffect(() => {
    document.documentElement.dataset.textSize = size;
    try {
      localStorage.setItem(STORAGE_KEY, size);
    } catch {
      // storage unavailable
    }
  }, [size]);

  const cycle = () => setSize((current) => SIZES[(SIZES.indexOf(current) + 1) % SIZES.length]);

  const label = `${translate(lang, 'textSizeToggle')} · ${translate(lang, SIZE_LABELS[size])}`;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={label}
      title={label}
      data-text-size={size}
      className="text-size-toggle no-print"
    >
      <span className="text-size-toggle-glyph" aria-hidden="true">
        {GLYPHS[size]}
      </span>
      <span className="text-size-toggle-hint" aria-hidden="true">
        {size === 'small' ? '+' : size === 'large' ? '−' : '±'}
      </span>
    </button>
  );
}
