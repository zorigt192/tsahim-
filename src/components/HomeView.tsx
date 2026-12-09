import React from 'react';
import { ArrowRight, BookOpen, Compass, Moon, Sun, ZoomIn } from 'lucide-react';
import { motion } from 'motion/react';
import { BOOK_CHAPTERS, HERO_IMAGE, HOME_SECTIONS_SUMMARY } from '../data/chapters';
import { AppSection, LightboxImage } from '../types/book';

interface HomeViewProps {
  onStartReading: (chapterId?: string) => void;
  onNavigateSection: (section: AppSection) => void;
  onZoomImage: (image: LightboxImage) => void;
  readChapters: string[];
  isDark: boolean;
  onToggleTheme: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onStartReading,
  onNavigateSection,
  onZoomImage,
  readChapters,
  isDark,
  onToggleTheme,
}) => {
  const progressPercent = Math.round((readChapters.length / BOOK_CHAPTERS.length) * 100);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section with 3D Hardcover Book */}
      <section className="relative border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1628] overflow-hidden">
        <div className="max-w-[1380px] mx-auto px-4 md:px-8 py-10 lg:py-16">
          {/* Sub-toolbar for theme and reading progress */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="font-medium text-slate-900 dark:text-slate-200">
                Боловсролын 3D цахим ном
              </span>
              <span aria-hidden="true">·</span>
              <span>Байгаль орчин ба шинжлэх ухааны цуврал</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">I–X бүлэг</span>
            </div>

            <div className="flex items-center gap-4">
              {readChapters.length > 0 && (
                <span className="tabular-nums text-emerald-700 dark:text-emerald-400 font-medium">
                  Уншсан явц: {readChapters.length}/{BOOK_CHAPTERS.length} ({progressPercent}%)
                </span>
              )}
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Цайвар горимд шилжих' : 'Харанхуй горимд шилжих'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDark ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                    <span>Цайвар горим</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#0A1D37]" aria-hidden="true" />
                    <span>Харанхуй горим</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 2-Column Editorial Hero Split + 3D Hardcover Book */}
          <div className="pt-10 lg:pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-5">
                <p className="text-xs font-semibold tracking-wider text-sky-700 dark:text-sky-400">
                  Шинжлэх ухаан ба экологийн цогц судалгаа
                </p>
                <h1 className="font-editorial text-4xl sm:text-5xl xl:text-[54px] font-bold tracking-tight leading-[1.08] text-[#0A1D37] dark:text-white text-balance">
                  АГААРЫН БОХИРДОЛ
                </h1>
                <p className="font-editorial text-xl sm:text-2xl italic text-slate-700 dark:text-sky-200 leading-snug">
                  Бидний амьсгалж буй агаар, бидний ирээдүй.
                </p>
                <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Агаарын бохирдол бол хүн төрөлхтний эрүүл мэнд, байгаль орчин, дэлхийн
                  экосистемд заналхийлж буй томоохон асуудал юм.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onStartReading('chapter-1')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#0A1D37] hover:bg-[#13315C] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Судалж эхлэх</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('overview-sections');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>Агаарын бохирдлын тухай</span>
                </button>
              </div>
            </motion.div>

            {/* Interactive 3D Hardcover Book Object */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-6 flex flex-col items-center justify-center py-4"
            >
              <div className="book-3d-perspective w-full max-w-[340px] sm:max-w-[370px]">
                <div className="book-3d-object relative w-full aspect-[3/4] cursor-pointer">
                  {/* Layered Page Thickness Stack behind front cover */}
                  <div
                    aria-hidden="true"
                    className="book-3d-pages-thickness absolute inset-0 rounded-r-lg bg-[#F5F1E6] dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                  />

                  {/* 3D Book Spine */}
                  <div
                    aria-hidden="true"
                    className="book-3d-spine absolute top-0 left-0 h-full bg-gradient-to-r from-[#051020] via-[#0F2A4D] to-[#081A33] border-y border-l border-sky-900/60 flex items-center justify-center rounded-l-sm"
                  >
                    <span
                      className="font-editorial text-[11px] tracking-[0.22em] text-sky-200/80 whitespace-nowrap"
                      style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                      АГААРЫН БОХИРДОЛ · I–X БҮЛЭГ
                    </span>
                  </div>

                  {/* Front Hardcover */}
                  <div
                    onClick={() => onStartReading('chapter-1')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') onStartReading('chapter-1');
                    }}
                    aria-label="Номын хавтас дээр дарж I бүлгийг нээж унших"
                    className="book-3d-front-cover relative w-full h-full rounded-r-lg rounded-l-sm bg-gradient-to-br from-[#0D2545] via-[#091A32] to-[#051122] border border-sky-900/70 p-5 sm:p-6 flex flex-col justify-between text-white overflow-hidden"
                  >
                    {/* Embossed inner gold/sky hairline frame */}
                    <div className="flex items-center justify-between text-[11px] text-sky-200/90 border-b border-sky-300/20 pb-3">
                      <span className="font-mono-data">I–X БҮЛЭГ</span>
                      <span>ШИНЖЛЭХ УХААНЫ НОМ</span>
                    </div>

                    {/* Cover Title */}
                    <div className="my-3 space-y-1.5">
                      <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight">
                        АГААРЫН БОХИРДОЛ
                      </h2>
                      <p className="font-editorial text-xs sm:text-sm italic text-sky-200/90">
                        Бидний амьсгалж буй агаар, бидний ирээдүй
                      </p>
                    </div>

                    {/* Framed Cover Photograph */}
                    <div className="relative flex-1 min-h-[140px] rounded-md overflow-hidden border border-sky-200/25 bg-slate-950">
                      <img
                        src={HERO_IMAGE.src}
                        alt={HERO_IMAGE.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onZoomImage(HERO_IMAGE);
                        }}
                        aria-label="Хавтасны зургийг томруулах"
                        className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-950/80 hover:bg-slate-950 text-[11px] text-white cursor-pointer"
                      >
                        <ZoomIn className="w-3 h-3" aria-hidden="true" />
                        <span>Томруулах</span>
                      </button>
                    </div>

                    {/* Cover Footer */}
                    <div className="pt-3 mt-3 border-t border-sky-300/20 flex items-center justify-between text-[11px] text-emerald-300">
                      <span>Экологи ба Эрүүл мэнд</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        Ном нээх
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-xs text-slate-500 dark:text-slate-400 text-center">
                Хавтас дээр дарж номыг дэлгэн I бүлгээс уншиж эхэлнэ үү
              </p>
            </motion.div>
          </div>

          {/* 4-Column Key Editorial Metrics Strip below Hero */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-mono-data text-2xl font-bold text-[#0A1D37] dark:text-sky-300">
                10 бүлэг
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Суурь ойлголтоос дэлхийн бодлого хүртэлх 3D номын бүтэц
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-[#0A1D37] dark:text-sky-300">
                7 бохирдуулагч
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                SO₂, NO, NO₂, CO, PM2.5/PM10, O₃ ба аэрозоль
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                7 интерактив загвар
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Хүлэмжийн хий, озон, УБ харуул ба дэлхийн харьцуулалт
              </p>
            </div>
            <div>
              <p className="font-mono-data text-2xl font-bold text-[#0A1D37] dark:text-sky-300">
                16 толь · 8 эх сурвалж
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Химийн томьёоны тайлбар толь ба байгууллагын дата
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Home Topics */}
      <section id="overview-sections" className="max-w-[1380px] mx-auto px-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">
              Номын үндсэн агуулга
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#0A1D37] dark:text-white mt-1">
              Агаарын бохирдлын зургаан үндсэн сэдэв
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onStartReading('chapter-1')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Бүх бүлгийг унших</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {HOME_SECTIONS_SUMMARY.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => onStartReading(sec.id)}
              className="group text-left p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-sky-500 dark:hover:border-sky-400 transition-colors flex flex-col justify-between cursor-pointer"
            >
              <div>
                <p className="text-xs font-mono-data text-sky-700 dark:text-sky-400">
                  {sec.roman}
                </p>
                <h3 className="font-editorial text-xl font-semibold text-[#0A1D37] dark:text-white mt-2 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                  {sec.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-3">
                  {sec.summary}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Хуудас эргүүлэх</span>
                <ArrowRight
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Book Table of Contents Preview */}
      <section className="max-w-[1380px] mx-auto px-4 md:px-8">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Номын гарчиг (I–X бүлэг)
              </p>
              <h2 className="font-editorial text-2xl font-bold text-[#0A1D37] dark:text-white mt-1">
                Бүлэг тус бүрийн товчоон
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigateSection('glossary')}
                className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Тайлбар толь үзэх
              </button>
              <button
                type="button"
                onClick={() => onNavigateSection('sources')}
                className="px-4 py-2 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Эх сурвалж үзэх
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-10 divide-y md:divide-y-0 divide-slate-100 dark:divide-slate-800">
            {BOOK_CHAPTERS.map((chapter) => {
              const isRead = readChapters.includes(chapter.id);
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onStartReading(chapter.id)}
                  className="w-full text-left py-4 border-b border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-4 group cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-data font-semibold text-sky-700 dark:text-sky-400">
                        {chapter.roman} бүлэг
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chapter.readingTime}</span>
                      {isRead && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                            Уншсан
                          </span>
                        </>
                      )}
                    </div>
                    <p className="font-editorial text-lg font-medium text-slate-900 dark:text-white mt-1 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors truncate">
                      {chapter.title}
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-300 shrink-0 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
