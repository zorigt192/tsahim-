import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { LightboxImage } from '../types/book';

interface ImageLightboxProps {
  image: LightboxImage | null;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ image, onClose }) => {
  useEffect(() => {
    if (!image) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-4 md:p-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={image.figureNumber || 'Зураг томруулагч'}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl rounded-xl border border-slate-800 bg-slate-900 p-3 md:p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <span className="text-xs font-medium text-sky-300">
            {image.figureNumber || 'Шинжлэх ухааны зураг'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Хаах"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>Хаах</span>
          </button>
        </div>

        <div className="mt-4 max-h-[72vh] overflow-hidden rounded-lg bg-slate-950 flex items-center justify-center">
          <img
            src={image.src}
            alt={image.alt}
            referrerPolicy="no-referrer"
            className="max-h-[72vh] w-auto max-w-full object-contain"
          />
        </div>

        <p className="mt-3 text-sm text-slate-300 leading-relaxed">{image.caption}</p>
      </div>
    </div>
  );
};
