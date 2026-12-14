import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppSection } from '../types/book';

interface HeaderProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection, chapterId?: string) => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'home', label: 'Нүүр' },
  { id: 'chapters', label: 'Номын бүлгүүд' },
  { id: 'glossary', label: 'Тайлбар толь' },
  { id: 'sources', label: 'Эх сурвалж' },
  { id: 'animation', label: '3D Анимаци' },
];

export const Header: React.FC<HeaderProps> = ({ activeSection, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: AppSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#071121]/95 backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="font-editorial text-lg md:text-xl font-bold tracking-tight text-[#0A1D37] dark:text-white whitespace-nowrap shrink-0"
        >
          Агаарын Бохирдол
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Үндсэн цэс"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.id);
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#0A1D37] dark:text-sky-300 border-sky-600 dark:border-sky-400'
                    : 'border-transparent hover:text-[#0A1D37] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Desktop CTA / Mobile Menu trigger) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleNav('chapters')}
            className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-md bg-[#0A1D37] text-white hover:bg-[#13315C] dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Уншиж эхлэх
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Цэс нээх"
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Цэс</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#071121] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleNav('chapters')}
              className="w-full py-2.5 px-4 rounded-md text-sm font-semibold bg-[#0A1D37] text-white dark:bg-sky-500 dark:text-slate-950 cursor-pointer"
            >
              Судалж эхлэх
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
