import { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/menu';
import { translate } from '../data/i18n';
import { localized } from '../lib/format';
import { useApp } from '../state/useApp';
import type { CategoryId } from '../types';
import { ArrowIcon, SearchIcon } from './Icons';
import MenuItemCard from './MenuItemCard';

export default function MenuSection() {
  const { lang, menu } = useApp();
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(lang, key, vars);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [openCategories, setOpenCategories] = useState<Set<CategoryId>>(() => new Set());

  const searching = query.trim().length > 0;

  const toggleCategory = (id: CategoryId) => {
    setOpenCategories((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectCategory = (next: CategoryId | 'all') => {
    setCategory(next);
    if (next !== 'all') {
      setOpenCategories((current) => new Set(current).add(next));
    }
  };

  const clearFilters = () => {
    setQuery('');
    setCategory('all');
  };

  const bestSellers = useMemo(
    () => menu.filter((item) => item.bestSeller && item.available).slice(0, 3),
    [menu],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return menu.filter((item) => {
      const inCategory = category === 'all' || item.category === category;
      const matchesQuery =
        !normalized ||
        item.ar.toLowerCase().includes(normalized) ||
        item.en.toLowerCase().includes(normalized) ||
        item.unitAr.toLowerCase().includes(normalized) ||
        item.unitEn.toLowerCase().includes(normalized);
      return inCategory && matchesQuery;
    });
  }, [menu, category, query]);

  const grouped = CATEGORIES.map((entry) => ({
    ...entry,
    items: filtered.filter((item) => item.category === entry.id),
  })).filter((entry) => entry.items.length > 0);

  return (
    <section id="menu" className="scroll-mt-24 py-12 sm:py-16 lg:py-20">
      <div className="shell">
        {!searching && category === 'all' && bestSellers.length > 0 && (
          <div className="mb-10 sm:mb-16">
            <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('bestOver')}</p>
            <h2 className="mt-2 font-ruqaa text-2xl text-cream-50 sm:text-3xl lg:text-4xl">
              {t('bestTitle')}
            </h2>
            <div className="mt-4 grid gap-3 sm:mt-7 sm:gap-4 md:grid-cols-3">
              {bestSellers.map((item) => (
                <MenuItemCard key={`best-${item.id}`} item={item} />
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-8 sm:gap-4">
          <div>
            <p className="text-xs font-extrabold tracking-widest text-gold-400">{t('menuOver')}</p>
            <h2 className="mt-2 font-ruqaa text-2xl text-cream-50 sm:text-3xl lg:text-4xl">
              {t('menuTitle')}
            </h2>
            <p className="mt-2 text-xs text-cream-200/85 sm:text-sm">{t('menuSub')}</p>
          </div>

          <label className="relative w-full sm:w-80">
            <span className="sr-only">{t('searchPlaceholder')}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-300 sm:start-3.5" />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                if (event.target.value.trim()) setCategory('all');
              }}
              placeholder={t('searchPlaceholder')}
              aria-controls="menu-results"
              className="field ps-9 sm:ps-10"
            />
          </label>
        </div>

        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-2 sm:mb-8">
          <button
            type="button"
            onClick={() => selectCategory('all')}
            aria-pressed={category === 'all'}
            className={`chip ${category === 'all' ? 'chip-active' : ''}`}
          >
            {t('filterAll')}
          </button>
          {CATEGORIES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => selectCategory(entry.id)}
              aria-pressed={category === entry.id}
              className={`chip ${category === entry.id ? 'chip-active' : ''}`}
            >
              {localized(lang, entry.ar, entry.en)}
            </button>
          ))}
        </div>

        <div id="menu-results">
          {filtered.length === 0 ? (
            <div className="panel p-10 text-center">
              <p className="text-sm text-cream-200/90">{t('noResults')}</p>
              <button type="button" onClick={clearFilters} className="ghost-btn mt-5">
                {t('searchClear')}
              </button>
            </div>
          ) : searching ? (
            <>
              <p className="mb-4 text-xs font-extrabold text-gold-300" aria-live="polite">
                {t('searchResults', { count: filtered.length })}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                {filtered.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-6">
              {grouped.map((group) => {
                const open = openCategories.has(group.id);
                return (
                  <div
                    key={group.id}
                    className="overflow-hidden rounded-3xl border border-cream-200/10 bg-espresso-900/35"
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategory(group.id)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-cream-200/5 sm:px-5 sm:py-4"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <ArrowIcon
                          className={`h-4 w-4 shrink-0 text-gold-300 transition-transform duration-300 ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                        <span className="min-w-0">
                          <span className="block font-ruqaa text-lg text-cream-50 sm:text-xl lg:text-2xl">
                            {localized(lang, group.ar, group.en)}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-cream-200/85 sm:text-xs">
                            {localized(lang, group.descAr, group.descEn)}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 rounded-full bg-gold-400/10 px-2.5 py-1 text-[11px] font-bold text-gold-300 sm:px-3 sm:text-xs">
                        {group.items.length} · {open ? t('hideItems') : t('showItems')}
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="grid gap-3 p-3 sm:gap-4 sm:p-5 sm:grid-cols-2 lg:grid-cols-3">
                          {group.items.map((item) => (
                            <MenuItemCard key={item.id} item={item} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
