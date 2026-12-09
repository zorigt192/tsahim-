import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/education';
import { GlossaryTerm } from '../types/book';

const CATEGORIES: ('Бүгд' | GlossaryTerm['category'])[] = [
  'Бүгд',
  'Бохирдуулагч',
  'Уур амьсгал',
  'Озоны давхарга',
  'Эрүүл мэнд ба хэмжилт',
];

export const GlossaryView: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'Бүгд' | GlossaryTerm['category']>('Бүгд');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const matchesCat = category === 'Бүгд' || item.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.symbol?.toLowerCase().includes(q) ?? false) ||
        item.shortDefinition.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 pb-20">
      <header className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
          Лавлах толь · {GLOSSARY_TERMS.length} шинжлэх ухааны нэр томьёо
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0A1D37] dark:text-white mt-2">
          Нэр томьёоны тайлбар толь
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
          SO₂, NO₂, CO, PM2.5, PM10, O₃, CO₂, CH₄, CFC, HCFC зэрэг химийн томьёо ба ойлголтуудыг хайж судална уу.
        </p>
      </header>

      <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Томьёо эсвэл нэрээр хайх (жишээ: PM2.5)..."
            aria-label="Тайлбар толиос хайх"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 p-8 rounded-xl border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
          Хайлтын утгад тохирох нэр томьёо олдсонгүй.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <div
              key={item.term}
              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5">
                  {item.symbol && (
                    <span className="font-mono-data text-base font-bold text-[#0A1D37] dark:text-sky-300">
                      {item.symbol}
                    </span>
                  )}
                  <h2 className="font-editorial text-lg font-semibold text-slate-900 dark:text-white">
                    {item.term}
                  </h2>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                  {item.category}
                </span>
              </div>

              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                {item.shortDefinition}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
