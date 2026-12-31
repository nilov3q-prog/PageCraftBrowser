import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackTitle?: string;
}

export function SmartImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[16/9]',
  fallbackTitle,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 text-slate-500 dark:text-slate-400 ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-6 h-6 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium px-4 text-center line-clamp-1">
          {fallbackTitle || alt || 'Obraz'}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-200/60 dark:bg-slate-800/60 ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300"
      />
    </div>
  );
}
