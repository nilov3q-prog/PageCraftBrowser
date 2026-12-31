import { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  onOpenInstallPage?: () => void;
}

export function PWAInstallButton({ compact = false, onOpenInstallPage }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        title="Zainstaluj PageCraft jako aplikację"
        className={`inline-flex items-center gap-1.5 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact
            ? 'px-2.5 py-1.5 text-xs bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
            : 'px-4 py-2.5 text-sm bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>Zainstaluj</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact
              ? 'px-2.5 py-1.5 text-xs border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              : 'px-4 py-2.5 text-sm border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#161B22]'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Zainstaluj</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Zainstaluj PageCraft na iPhone / iPad
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                1. Dotknij ikony <strong>Udostępnij</strong> w pasku Safari.<br />
                2. Wybierz opcję <strong>Do ekranu początkowego</strong>.<br />
                3. Zatwierdź przyciskiem <strong>Dodaj</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 py-2 text-sm font-medium cursor-pointer"
              >
                Zamknij
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (onOpenInstallPage) {
    return (
      <button
        type="button"
        onClick={onOpenInstallPage}
        title="Pobierz lub zainstaluj PageCraft na komputerze i telefonie"
        className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact
            ? 'px-2.5 py-1.5 text-xs border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            : 'px-4 py-2.5 text-sm border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 bg-white dark:bg-[#161B22]'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>Aplikacja</span>
      </button>
    );
  }

  return null;
}
