import React, { useState } from 'react';
import { ZoomIn, Image as ImageIcon } from 'lucide-react';
import { LightboxImage } from '../types/book';

interface ResilientImageProps {
  src: string;
  alt: string;
  caption?: string;
  figureNumber?: string;
  className?: string;
  aspectClass?: string;
  onZoom?: (image: LightboxImage) => void;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  caption,
  figureNumber,
  className = '',
  aspectClass = 'aspect-video',
  onZoom,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="group">
      <div
        className={`relative overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 ${aspectClass} ${className}`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-900 via-[#0F294A] to-sky-900 text-slate-100">
            <ImageIcon className="w-8 h-8 mb-3 text-sky-300 opacity-80" aria-hidden="true" />
            <p className="text-sm font-medium max-w-md">{alt}</p>
          </div>
        )}

        {onZoom && !failed && (
          <button
            type="button"
            onClick={() =>
              onZoom({
                src,
                alt,
                caption: caption || alt,
                figureNumber,
              })
            }
            aria-label="Зургийг томруулж үзэх"
            className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/75 hover:bg-slate-950 text-white text-xs font-medium backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Томруулах</span>
          </button>
        )}
      </div>

      {caption && (
        <figcaption className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
