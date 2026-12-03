import { useEffect, useState } from 'react';
import { translate } from '../data/i18n';
import { useApp } from '../state/useApp';

type TextSize = 'small' | 'normal' | 'large';

const SIZES: TextSize[] = ['small', 'normal', 'large'];
const STORAGE_KEY = 'matbakh-deja:v1:textSize';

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

export default function TextSizeControls() {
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

  const decreaseLabel = translate(lang, 'textSizeDecrease');
  const increaseLabel = translate(lang, 'textSizeIncrease');
  const atMin = size === SIZES[0];
  const atMax = size === SIZES[SIZES.length - 1];

  const shift = (direction: -1 | 1) =>
    setSize((current) => {
      const next = SIZES.indexOf(current) + direction;
      return SIZES[Math.min(SIZES.length - 1, Math.max(0, next))];
    });

  return (
    <div
      className="text-size-control no-print"
      role="group"
      aria-label={translate(lang, 'textSizeToggle')}
      data-text-size={size}
    >
      <span className="text-size-status" aria-hidden="true">
        {GLYPHS[size]}
      </span>

      <button
        type="button"
        className="text-size-button"
        onClick={() => shift(-1)}
        disabled={atMin}
        aria-label={decreaseLabel}
        title={decreaseLabel}
      >
        <span className="text-size-decrease-glyph" aria-hidden="true">
          أ−
        </span>
      </button>

      <button
        type="button"
        className="text-size-button"
        onClick={() => shift(1)}
        disabled={atMax}
        aria-label={increaseLabel}
        title={increaseLabel}
      >
        <span className="text-size-increase-glyph" aria-hidden="true">
          A+
        </span>
      </button>
    </div>
  );
}
