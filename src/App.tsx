import React, { useEffect, useState } from 'react';
import { BookReaderView } from './components/BookReaderView';
import { DocumentaryAnimationView } from './components/DocumentaryAnimationView';
import { GlossaryView } from './components/GlossaryView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ImageLightbox } from './components/ImageLightbox';
import { SourcesView } from './components/SourcesView';
import { AppSection, LightboxImage } from './types/book';

const STORAGE_READ_KEY = 'air_pollution_book_read_chapters_v1';
const STORAGE_THEME_KEY = 'air_pollution_book_theme_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [activeChapterId, setActiveChapterId] = useState<string>('chapter-1');
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(null);

  const [readChapters, setReadChapters] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_READ_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [isDark]);

  const handleToggleReadChapter = (chapterId: string) => {
    setReadChapters((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      try {
        localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  };

  const handleNavigate = (section: AppSection, chapterId?: string) => {
    setActiveSection(section);
    if (chapterId) {
      setActiveChapterId(chapterId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-[#0F172A] dark:bg-[#050C17] dark:text-[#E2E8F0] transition-colors">
      <Header activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeSection === 'animation' && <DocumentaryAnimationView />}

        {activeSection === 'home' && (
          <HomeView
            onStartReading={(chapterId) => handleNavigate('chapters', chapterId || 'chapter-1')}
            onNavigateSection={(sec) => handleNavigate(sec)}
            onZoomImage={setLightboxImage}
            readChapters={readChapters}
            isDark={isDark}
            onToggleTheme={() => setIsDark((p) => !p)}
          />
        )}

        {activeSection === 'chapters' && (
          <BookReaderView
            activeChapterId={activeChapterId}
            onSelectChapter={setActiveChapterId}
            readChapters={readChapters}
            onToggleReadChapter={handleToggleReadChapter}
            onZoomImage={setLightboxImage}
            isDark={isDark}
            onToggleTheme={() => setIsDark((p) => !p)}
            onGoToGlossary={() => handleNavigate('glossary')}
          />
        )}

        {activeSection === 'glossary' && <GlossaryView />}

        {activeSection === 'sources' && <SourcesView />}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071121]">
        <div className="max-w-[1380px] mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            Агаарын Бохирдол — Шинжлэх ухаан ба байгаль орчны боловсролын 3D цахим ном
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('animation')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              3D Анимаци
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('chapters', 'chapter-1')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Номын бүлгүүд
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('glossary')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Тайлбар толь
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('sources')}
              className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              Эх сурвалж
            </button>
          </div>
        </div>
      </footer>

      <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
    </div>
  );
}
