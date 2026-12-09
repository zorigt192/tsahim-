import React from 'react';
import { ExternalLink } from 'lucide-react';
import { SOURCE_REFERENCES } from '../data/education';

export const SourcesView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 pb-20">
      <header className="pb-6 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
          Ном зүй ба дата эх сурвалж
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0A1D37] dark:text-white mt-2">
          Шинжлэх ухааны эх сурвалж ба байгууллагууд
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-3xl leading-relaxed">
          Энэхүү боловсролын цахим номын тоо баримт, эрүүл мэндийн зөвлөмж хязгаар, Монгол Улсын хэмжилтийн өгөгдөл болон олон улсын харьцуулсан үзүүлэлтүүдийг дараах олон улсын болон үндэсний эрх бүхий байгууллагуудын тайлангаас иш татав.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {SOURCE_REFERENCES.map((src, idx) => (
          <div
            key={src.id}
            className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono-data font-semibold text-sky-700 dark:text-sky-400">
                  {String(idx + 1).padStart(2, '0')} · {src.shortName}
                </span>
                <span>{src.scope}</span>
              </div>

              <h2 className="font-editorial text-xl font-semibold text-[#0A1D37] dark:text-white leading-snug">
                {src.organization}
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {src.description}
              </p>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Ашигласан мэдээлэл:{' '}
                </span>
                {src.dataUsed}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline"
              >
                <span>Албан ёсны цахим хуудас</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
