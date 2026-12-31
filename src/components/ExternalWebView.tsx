import { useState } from 'react';
import { Bookmark, ExternalLink, Info, Lock, RefreshCw, Search } from 'lucide-react';

interface ExternalWebViewProps {
  url: string;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onNavigateCatalog: () => void;
}

export function ExternalWebView({
  url,
  isBookmarked,
  onToggleBookmark,
  onNavigateCatalog,
}: ExternalWebViewProps) {
  const [reloadKey, setReloadKey] = useState(0);
  const [showInfo, setShowInfo] = useState(true);

  let hostname = url;
  try {
    hostname = new URL(url).hostname;
  } catch {
    // keep raw url
  }

  const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(hostname)}`;

  return (
    <div className="h-full w-full flex flex-col bg-white dark:bg-[#0D1117]">
      {/* Slim external site bar */}
      <div className="shrink-0 px-4 py-2 bg-slate-50 dark:bg-[#11161D] border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0 text-slate-600 dark:text-slate-300">
          <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-mono truncate">{url}</span>
          <span aria-hidden="true" className="text-slate-400 hidden sm:inline">
            ·
          </span>
          <span className="text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
            Internet zewnętrzny
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            title="Przeładuj stronę"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-slate-700 dark:text-slate-200 hover:border-slate-300 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3 h-3" />
            Odśwież
          </button>
          <button
            type="button"
            onClick={onToggleBookmark}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border cursor-pointer whitespace-nowrap ${
              isBookmarked
                ? 'border-[#2563EB] text-[#2563EB] bg-[#2563EB]/5'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-slate-700 dark:text-slate-200'
            }`}
          >
            <Bookmark className="w-3 h-3" fill={isBookmarked ? 'currentColor' : 'none'} />
            {isBookmarked ? 'Zapisano' : 'Zakładka'}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium whitespace-nowrap"
          >
            <ExternalLink className="w-3 h-3" />
            Otwórz w nowej karcie
          </a>
        </div>
      </div>

      {/* Honest iframe restriction notice */}
      {showInfo && (
        <div className="shrink-0 px-4 py-2 bg-slate-100/90 dark:bg-[#161B22] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 min-w-0">
            <Info className="w-3.5 h-3.5 shrink-0 text-slate-500" />
            <span className="truncate sm:whitespace-normal">
              W wersji przeglądarkowej niektóre serwisy (np. Google, YouTube, banki) blokują osadzanie
              w ramce — użyj wtedy przycisku <strong>Otwórz w nowej karcie</strong>. W wersji
              desktopowej <strong>.exe</strong> (Electron) i <strong>.apk</strong> strony ładują się
              natywnie bez tego ograniczenia.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={googleSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 text-[#2563EB] dark:text-[#60A5FA] hover:underline whitespace-nowrap"
            >
              <Search className="w-3 h-3" />
              Szukaj w Google
            </a>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-white cursor-pointer whitespace-nowrap"
            >
              Ukryj
            </button>
          </div>
        </div>
      )}

      {/* Sandboxed real internet frame */}
      <div className="flex-1 min-h-0 relative bg-white">
        <iframe
          key={reloadKey}
          src={url}
          title={url}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
          referrerPolicy="no-referrer"
          className="w-full h-full border-0 bg-white"
        />
      </div>

      {/* Subtle return strip */}
      <div className="shrink-0 px-4 py-1.5 bg-slate-50 dark:bg-[#11161D] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>Widzisz pusty ekran? Ta witryna blokuje osadzanie w iframe.</span>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#2563EB] dark:text-[#60A5FA] hover:underline"
          >
            Otwórz bezpośrednio
          </a>
          <button
            type="button"
            onClick={onNavigateCatalog}
            className="hover:text-slate-800 dark:hover:text-white cursor-pointer"
          >
            Wróć do katalogu
          </button>
        </div>
      </div>
    </div>
  );
}
