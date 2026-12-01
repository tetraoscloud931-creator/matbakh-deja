import { useEffect, useMemo, useState } from 'react';
import { useApp } from '../state/useApp';

const PARTICLE_COUNT = 42;

export default function WelcomeIntro({ onDone }: { onDone: () => void }) {
  const { lang } = useApp();
  const [exiting, setExiting] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, index) => ({
        id: index,
        angle: (index / PARTICLE_COUNT) * 360,
        distance: 130 + ((index * 37) % 210),
        size: 3 + ((index * 13) % 8),
        delay: ((index * 7) % 45) / 100,
        tone: index % 3 === 0 ? 'bg-gold-400' : index % 3 === 1 ? 'bg-cream-100' : 'bg-emerald-400',
      })),
    [],
  );

  useEffect(() => {
    const exitTimer = window.setTimeout(() => setExiting(true), 3400);
    const doneTimer = window.setTimeout(() => onDone(), 4200);
    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onDone]);

  useEffect(() => {
    if (exiting) {
      const doneTimer = window.setTimeout(() => onDone(), 750);
      return () => window.clearTimeout(doneTimer);
    }
    return undefined;
  }, [exiting, onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-espresso-950 text-cream-100 transition-opacity duration-700 ${exiting ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      role="dialog"
      aria-label={lang === 'ar' ? 'مقدمة مطبخ ديجا' : 'Matbakh Deja introduction'}
    >
      <div className="intro-ambient absolute inset-0" aria-hidden="true" />
      <div className="intro-ring intro-ring--one absolute h-40 w-40 rounded-full border border-gold-400/40" />
      <div className="intro-ring intro-ring--two absolute h-40 w-40 rounded-full border border-cream-200/25" />
      <div className="intro-ring intro-ring--three absolute h-40 w-40 rounded-full border border-emerald-400/30" />

      {particles.map((particle) => (
        <span
          key={particle.id}
          className={`intro-particle absolute rounded-full ${particle.tone}`}
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            ['--intro-angle' as string]: `${particle.angle}deg`,
            ['--intro-distance' as string]: `${particle.distance}px`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="intro-logo relative flex h-28 w-28 items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/10 shadow-2xl sm:h-36 sm:w-36">
          <svg
            className="h-16 w-16 sm:h-20 sm:w-20"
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
          <span className="intro-spark intro-spark--one absolute -top-2 start-6 h-2 w-2 rounded-full bg-gold-300" />
          <span className="intro-spark intro-spark--two absolute end-4 top-6 h-1.5 w-1.5 rounded-full bg-cream-100" />
          <span className="intro-spark intro-spark--three absolute bottom-5 start-8 h-1.5 w-1.5 rounded-full bg-emerald-300" />
        </div>

        <p className="intro-text intro-text--one mt-8 text-xs font-extrabold tracking-[0.35em] text-gold-400">
          {lang === 'ar' ? 'مطبخ منزلي في القاهرة' : 'HOME KITCHEN IN CAIRO'}
        </p>
        <h1 className="intro-text intro-text--two mt-3 font-ruqaa text-5xl leading-none text-cream-50 sm:text-7xl">
          {lang === 'ar' ? 'مطبخ ديجا' : 'Matbakh Deja'}
        </h1>
        <p className="intro-text intro-text--three mt-4 max-w-md text-sm leading-7 text-cream-200/75">
          {lang === 'ar'
            ? 'أكل زمان بطعم زمان — لحوم بلدي، دجاج فريش، وعزومات جاهزة.'
            : 'Old-fashioned taste — baladi meat, fresh poultry, and ready feasts.'}
        </p>

        <button
          type="button"
          onClick={() => setExiting(true)}
          className="intro-text intro-text--four mt-8 rounded-full border border-cream-200/25 px-5 py-2 text-xs font-extrabold text-cream-200 transition hover:border-gold-400 hover:text-gold-300"
        >
          {lang === 'ar' ? 'تخطي' : 'Skip'}
        </button>
      </div>
    </div>
  );
}
