import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BOOK_CHAPTERS } from '../data/chapters';
import { LightboxImage } from '../types/book';
import { InteractiveDiagrams } from './InteractiveDiagrams';
import { ResilientImage } from './ResilientImage';

interface BookReaderViewProps {
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  readChapters: string[];
  onToggleReadChapter: (chapterId: string) => void;
  onZoomImage: (image: LightboxImage) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onGoToGlossary: () => void;
}

export const BookReaderView: React.FC<BookReaderViewProps> = ({
  activeChapterId,
  onSelectChapter,
  readChapters,
  onToggleReadChapter,
  onZoomImage,
  isDark,
  onToggleTheme,
  onGoToGlossary,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [flipDirection, setFlipDirection] = useState<1 | -1>(1);

  const currentIndex = Math.max(
    0,
    BOOK_CHAPTERS.findIndex((ch) => ch.id === activeChapterId)
  );
  const chapter = BOOK_CHAPTERS[currentIndex];
  const prevChapter = currentIndex > 0 ? BOOK_CHAPTERS[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < BOOK_CHAPTERS.length - 1 ? BOOK_CHAPTERS[currentIndex + 1] : null;

  const isCurrentRead = readChapters.includes(chapter.id);
  const progressPct = Math.round((readChapters.length / BOOK_CHAPTERS.length) * 100);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return BOOK_CHAPTERS;
    return BOOK_CHAPTERS.filter((ch) => {
      const inTitle = ch.title.toLowerCase().includes(q) || ch.subtitle.toLowerCase().includes(q);
      const inLead = ch.leadParagraph.toLowerCase().includes(q);
      const inSections = ch.sections.some(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.paragraphs.some((p) => p.toLowerCase().includes(q))
      );
      const inPollutants = ch.pollutants?.some(
        (p) => p.name.toLowerCase().includes(q) || p.formula.toLowerCase().includes(q)
      );
      return inTitle || inLead || inSections || Boolean(inPollutants);
    });
  }, [searchQuery]);

  const handleSelect = (id: string) => {
    const nextIdx = BOOK_CHAPTERS.findIndex((c) => c.id === id);
    setFlipDirection(nextIdx >= currentIndex ? 1 : -1);
    onSelectChapter(id);
    setMobileTocOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-[1400px] mx-auto px-3 sm:px-6 md:px-10 py-6 md:py-10 pb-20">
      {/* Desk Toolbar above the 3D Book */}
      <div className="mb-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Номоос бүлэг, бодис, сэдвээр хайх..."
              aria-label="Номын агуулгаас хайх"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setMobileTocOpen((p) => !p)}
            className="lg:hidden inline-flex items-center justify-between gap-2 w-full sm:w-auto px-3.5 py-2 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            <span>
              {chapter.roman} бүлэг · {chapter.title}
            </span>
            <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4">
          <div className="flex items-center gap-3 min-w-[200px]">
            <div className="flex-1 h-2 rounded-full bg-slate-300 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono-data text-xs font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
              {readChapters.length}/{BOOK_CHAPTERS.length} ({progressPct}%)
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Цайвар цаас горим' : 'Харанхуй цаас горим'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isDark ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Цайвар цаас</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-[#0A1D37]" aria-hidden="true" />
                <span>Шөнийн горим</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible TOC */}
      {mobileTocOpen && (
        <div className="lg:hidden mb-5 p-3 rounded-xl border border-slate-300 dark:border-slate-800 bg-[#FCFBF7] dark:bg-slate-900 space-y-1">
          {filteredChapters.map((ch) => {
            const active = ch.id === chapter.id;
            const read = readChapters.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => handleSelect(ch.id)}
                className={`w-full text-left px-3 py-2 rounded-md text-xs flex items-center justify-between gap-2 cursor-pointer ${
                  active
                    ? 'bg-[#0A1D37] text-white dark:bg-sky-900/60 dark:text-sky-200 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="truncate">
                  {ch.roman}. {ch.title}
                </span>
                {read && <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {/* 3D Hardcover Open Book Binding Frame */}
      <div className="open-book-binding rounded-2xl bg-gradient-to-b from-[#0C2240] via-[#091930] to-[#061224] p-2 sm:p-3.5 md:p-4 border border-[#17365D] dark:border-slate-800">
        <div className="relative grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-visible">
          {/* LEFT BOOK PAGE: Printed Table of Contents & Book Leaf */}
          <aside className="hidden lg:flex lg:col-span-4 open-book-left-page rounded-l-lg border-r border-slate-300/70 dark:border-slate-800 flex-col justify-between p-6 xl:p-8 relative">
            <div>
              {/* Running Book Title Header on Left Page */}
              <div className="flex items-center justify-between text-[11px] font-mono-data text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-300/60 dark:border-slate-800">
                <span>АГААРЫН БОХИРДОЛ</span>
                <span>ГАРЧИГ</span>
              </div>

              <div className="mt-5 mb-4">
                <h2 className="font-editorial text-xl font-bold text-[#0A1D37] dark:text-white">
                  Номын бүлгүүд
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Бүлэг сонгож хуудсыг эргүүлнэ үү
                </p>
              </div>

              <nav aria-label="Бүлгийн жагсаалт" className="space-y-1">
                {filteredChapters.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                    Хайлтад тохирох бүлэг олдсонгүй.
                  </p>
                ) : (
                  filteredChapters.map((ch) => {
                    const active = ch.id === chapter.id;
                    const read = readChapters.includes(ch.id);
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => handleSelect(ch.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-md text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer border ${
                          active
                            ? 'bg-[#0A1D37] border-[#0A1D37] text-white dark:bg-sky-500/20 dark:border-sky-400/50 dark:text-sky-200 font-semibold'
                            : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="leading-snug">
                          <span className="font-mono-data mr-1.5 opacity-80">{ch.roman}.</span>
                          {ch.title}
                        </span>
                        {read && (
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              active ? 'text-emerald-300' : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                            aria-label="Уншсан"
                          />
                        )}
                      </button>
                    );
                  })
                )}
              </nav>
            </div>

            {/* Left Page Footer & Key Chapter Summary */}
            <div className="mt-8 pt-4 border-t border-slate-300/60 dark:border-slate-800 space-y-3">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Энэ бүлгийн товч дүгнэлт
              </p>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                {chapter.keyTakeaways.slice(0, 2).map((kt, i) => (
                  <li key={i} className="leading-relaxed">
                    {kt}
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono-data text-slate-500 dark:text-slate-400">
                <span>Хуудас {String(chapter.number * 2 - 1).padStart(2, '0')}</span>
                <span>Нийт {BOOK_CHAPTERS.length * 2} нүүр</span>
              </div>
            </div>
          </aside>

          {/* Center 3D Book Spine Crease (Visible on Desktop Spread) */}
          <div
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute top-0 bottom-0 left-[33.3333%] -translate-x-1/2 w-8 z-20 open-book-spine-shadow"
          />

          {/* RIGHT BOOK PAGE: Active Chapter with 3D Page-Flip Transition */}
          <div
            className="lg:col-span-8 open-book-right-page rounded-lg lg:rounded-l-none lg:rounded-r-lg relative overflow-hidden"
            style={{ perspective: '2000px' }}
          >
            {/* Top Silk Bookmark Ribbon */}
            <button
              type="button"
              onClick={() => onToggleReadChapter(chapter.id)}
              title={isCurrentRead ? 'Уншсан тэмдэглэгээг авах' : 'Уншсанаар хавчуурга хийх'}
              aria-label={isCurrentRead ? 'Уншсан тэмдэглэгээг авах' : 'Уншсанаар хавчуурга хийх'}
              className={`absolute top-0 right-6 sm:right-10 z-30 w-8 h-12 flex items-end justify-center pb-2 shadow-md transition-colors cursor-pointer ${
                isCurrentRead
                  ? 'bg-emerald-700 text-white'
                  : 'bg-[#9A2A2A] hover:bg-[#7E1F1F] text-amber-100'
              }`}
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)' }}
            >
              {isCurrentRead ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <AnimatePresence mode="wait">
              <motion.article
                key={chapter.id}
                initial={{
                  opacity: 0,
                  rotateY: flipDirection > 0 ? 12 : -12,
                }}
                animate={{
                  opacity: 1,
                  rotateY: 0,
                }}
                exit={{
                  opacity: 0,
                  rotateY: flipDirection > 0 ? -10 : 10,
                }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left center' }}
                className="p-6 sm:p-10 lg:p-12"
              >
                {/* Running Page Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pr-10 pb-4 border-b border-slate-300/60 dark:border-slate-800 text-[11px] font-mono-data text-slate-500 dark:text-slate-400">
                  <span>
                    {chapter.roman} БҮЛЭГ · {chapter.title.toUpperCase()}
                  </span>
                  <span>Унших: {chapter.readingTime}</span>
                </div>

                {/* Chapter Title Header */}
                <header className="pt-6 pb-7 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-mono-data font-semibold text-sky-700 dark:text-sky-400">
                      Бүлэг {chapter.number} / {BOOK_CHAPTERS.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => onToggleReadChapter(chapter.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCurrentRead
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isCurrentRead ? 'Уншсан' : 'Уншсанаар тэмдэглэх'}</span>
                    </button>
                  </div>

                  <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#0A1D37] dark:text-white mt-3 leading-tight text-balance">
                    {chapter.roman} бүлэг. {chapter.title}
                  </h1>
                  <p className="text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed max-w-3xl">
                    {chapter.subtitle}
                  </p>
                </header>

                {/* Lead Paragraph with Editorial Drop Cap */}
                <div className="mt-7 max-w-[70ch]">
                  <p className="editorial-dropcap text-base sm:text-[16.5px] leading-[1.82] text-slate-800 dark:text-slate-200">
                    {chapter.leadParagraph}
                  </p>
                </div>

                {/* Pull Quote */}
                {chapter.pullQuote && (
                  <blockquote className="my-8 py-5 border-y border-slate-300/70 dark:border-slate-800 max-w-3xl">
                    <p className="font-editorial text-xl sm:text-2xl italic text-[#0A1D37] dark:text-sky-200 leading-relaxed">
                      «{chapter.pullQuote.text}»
                    </p>
                    <footer className="mt-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                      — {chapter.pullQuote.attribution}
                    </footer>
                  </blockquote>
                )}

                {/* Primary Scientific Figure */}
                {chapter.figure && (
                  <div className="my-8">
                    <ResilientImage
                      src={chapter.figure.src}
                      alt={chapter.figure.alt}
                      caption={chapter.figure.caption}
                      figureNumber={chapter.figure.figureNumber}
                      aspectClass="aspect-video"
                      onZoom={onZoomImage}
                    />
                  </div>
                )}

                {/* Chapter Subsections */}
                <div className="mt-8 space-y-9 max-w-[70ch]">
                  {chapter.sections.map((section, idx) => (
                    <section key={section.id} className="space-y-3.5">
                      <h2 className="font-editorial text-2xl font-semibold text-[#0A1D37] dark:text-white">
                        {chapter.number}.{idx + 1}. {section.title}
                      </h2>
                      {section.paragraphs.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[15.5px] leading-[1.82] text-slate-700 dark:text-slate-300"
                        >
                          {p}
                        </p>
                      ))}
                      {section.bulletPoints && (
                        <ul className="space-y-2 pt-1 text-[15px] text-slate-700 dark:text-slate-300 list-disc pl-5">
                          {section.bulletPoints.map((bp, bpIdx) => (
                            <li key={bpIdx} className="leading-relaxed">
                              {bp}
                            </li>
                          ))}
                        </ul>
                      )}
                      {section.calloutTitle && section.calloutText && (
                        <div className="my-5 p-5 rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30">
                          <p className="text-xs font-semibold text-sky-900 dark:text-sky-300 mb-1.5">
                            {section.calloutTitle}
                          </p>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {section.calloutText}
                          </p>
                        </div>
                      )}
                    </section>
                  ))}
                </div>

                {/* Interactive Diagram / Explorer */}
                {chapter.interactiveWidget && (
                  <InteractiveDiagrams
                    type={chapter.interactiveWidget}
                    pollutants={chapter.pollutants}
                  />
                )}

                {/* Chapter III: 8 Health Systems + 4 Vulnerable Groups */}
                {chapter.healthSystems && (
                  <div className="my-10 space-y-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {chapter.healthSystems.map((sys, idx) => (
                        <div
                          key={sys.id}
                          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 space-y-2.5"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-editorial text-lg font-semibold text-[#0A1D37] dark:text-white">
                              {String(idx + 1).padStart(2, '0')}. {sys.title}
                            </h3>
                            <span className="font-mono-data text-[11px] text-sky-700 dark:text-sky-400 shrink-0">
                              {sys.pollutants}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              Механизм:{' '}
                            </span>
                            {sys.mechanism}
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              Илрэл ба өвчин:{' '}
                            </span>
                            {sys.symptoms}
                          </p>
                        </div>
                      ))}
                    </div>

                    {chapter.vulnerableGroups && (
                      <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                        <h3 className="font-editorial text-2xl font-semibold text-[#0A1D37] dark:text-white mb-4">
                          Онцгой өртөмтгий хүн амын бүлгүүд
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                          {chapter.vulnerableGroups.map((vg) => (
                            <div
                              key={vg.group}
                              className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                            >
                              <h4 className="font-editorial text-lg font-semibold text-rose-700 dark:text-rose-400">
                                {vg.group}
                              </h4>
                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  Шалтгаан:{' '}
                                </span>
                                {vg.reason}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  Эрсдэл:{' '}
                                </span>
                                {vg.risks}
                              </p>
                              <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed pt-1">
                                <span className="font-semibold">Хамгаалалт: </span>
                                {vg.protection}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Chapter IX: Solutions Grid + Secondary Figure */}
                {chapter.solutions && (
                  <div className="my-10 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {chapter.solutions.map((sol, idx) => (
                        <div
                          key={sol.id}
                          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 space-y-2.5"
                        >
                          <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                            {String(idx + 1).padStart(2, '0')} · {sol.category}
                          </div>
                          <h3 className="font-editorial text-lg font-semibold text-[#0A1D37] dark:text-white">
                            {sol.title}
                          </h3>
                          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            {sol.description}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Үр нөлөө:{' '}
                            </span>
                            {sol.impact}
                          </p>
                        </div>
                      ))}
                    </div>

                    {chapter.secondaryFigure && (
                      <ResilientImage
                        src={chapter.secondaryFigure.src}
                        alt={chapter.secondaryFigure.alt}
                        caption={chapter.secondaryFigure.caption}
                        figureNumber={chapter.secondaryFigure.figureNumber}
                        aspectClass="aspect-video"
                        onZoom={onZoomImage}
                      />
                    )}
                  </div>
                )}

                {/* Key Takeaways */}
                <div className="mt-10 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70">
                  <h3 className="font-editorial text-lg font-semibold text-[#0A1D37] dark:text-white mb-3">
                    Бүлгийн гол дүгнэлтүүд
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                    {chapter.keyTakeaways.map((kt, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {kt}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Page Turn Footer Navigation */}
                <footer className="mt-10 pt-6 border-t border-slate-300/70 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  {prevChapter ? (
                    <button
                      type="button"
                      onClick={() => handleSelect(prevChapter.id)}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Өмнөх хуудас
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {prevChapter.roman}. {prevChapter.title}
                        </p>
                      </div>
                    </button>
                  ) : (
                    <div className="text-xs font-mono-data text-slate-500 dark:text-slate-400">
                      Хуудас {String(chapter.number * 2).padStart(2, '0')}
                    </div>
                  )}

                  {nextChapter ? (
                    <button
                      type="button"
                      onClick={() => handleSelect(nextChapter.id)}
                      className="flex items-center justify-end gap-3 px-4 py-3 rounded-lg bg-[#0A1D37] hover:bg-[#13315C] dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-right transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-[11px] opacity-80">Дараагийн хуудас</p>
                        <p className="text-sm font-semibold">
                          {nextChapter.roman}. {nextChapter.title}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onGoToGlossary}
                      className="flex items-center justify-end gap-3 px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-right transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-[11px] opacity-90">Бүх бүлэг дууслаа</p>
                        <p className="text-sm font-semibold">Нэр томьёоны тайлбар толь үзэх</p>
                      </div>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  )}
                </footer>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
