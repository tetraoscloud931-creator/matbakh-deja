import { useEffect, useState, type FormEvent } from 'react';
import { translate, type TranslationKey } from '../data/i18n';
import { useApp } from '../state/useApp';

interface CustomerReview {
  id: string;
  name: string;
  rating: number;
  text: string;
  createdAt: string;
}

const STORAGE_KEY = 'matbakh-deja:v1:reviews';

function isReview(value: unknown): value is CustomerReview {
  if (typeof value !== 'object' || value === null) return false;
  const review = value as CustomerReview;
  return (
    typeof review.id === 'string' &&
    typeof review.name === 'string' &&
    typeof review.text === 'string' &&
    typeof review.createdAt === 'string' &&
    typeof review.rating === 'number' &&
    Number.isInteger(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5
  );
}

function readReviews(): CustomerReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isReview) : [];
  } catch {
    return [];
  }
}

function newId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    `review-${Date.now()}-${Math.random().toString(16).slice(2)}`
  );
}

export default function ReviewsSection() {
  const { lang } = useApp();
  const t = (key: TranslationKey) => translate(lang, key);
  const [reviews, setReviews] = useState<CustomerReview[]>(readReviews);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // storage unavailable
    }
  }, [reviews]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const review: CustomerReview = {
      id: newId(),
      name: name.trim() || (lang === 'ar' ? 'عميلة/عميل' : 'Customer'),
      rating,
      text: trimmedText,
      createdAt: new Date().toISOString(),
    };

    setReviews((current) => [review, ...current]);
    setName('');
    setRating(5);
    setText('');
  };

  return (
    <section id="reviews" className="scroll-mt-24 py-12 sm:py-16">
      <div className="shell">
        <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('reviewsOver')}</p>
        <h1 className="mt-2 font-ruqaa text-3xl text-cream-50 sm:text-4xl">{t('reviewsTitle')}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-cream-200/85">{t('reviewsSub')}</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 className="mb-4 text-lg font-extrabold text-cream-50">{t('reviewsListTitle')}</h2>
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-cream-200/15 bg-espresso-800/60 p-5">
                <p className="text-sm leading-6 text-cream-200/90">{t('reviewsEmpty')}</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {reviews.map((review) => (
                  <li
                    key={review.id}
                    className="rounded-2xl border border-cream-200/15 bg-espresso-800/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-cream-50">{review.name}</span>
                      <span className="rounded-full bg-gold-400/10 px-2.5 py-1 text-[11px] font-bold text-gold-300">
                        {'★'.repeat(review.rating)}
                        <span className="sr-only">{` ${review.rating}/5`}</span>
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-cream-200/90">{review.text}</p>
                    <time
                      className="mt-2 block text-[11px] text-cream-200/60"
                      dateTime={review.createdAt}
                    >
                      {new Date(review.createdAt).toLocaleDateString(lang === 'ar' ? 'ar' : 'en')}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-cream-200/15 bg-espresso-800/60 p-5"
          >
            <h2 className="text-lg font-extrabold text-cream-50">{t('reviewsFormTitle')}</h2>

            <label className="mt-4 block text-sm font-bold text-cream-100">
              {t('reviewsName')}
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="field mt-1"
                autoComplete="name"
              />
            </label>

            <label className="mt-4 block text-sm font-bold text-cream-100">
              {t('reviewsRating')}
              <select
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="field mt-1"
              >
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value}/5
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-4 block text-sm font-bold text-cream-100">
              {t('reviewsText')}
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                className="field mt-1 min-h-28"
                required
              />
            </label>

            <button type="submit" className="primary-btn mt-4 w-full">
              {t('reviewsSubmit')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
