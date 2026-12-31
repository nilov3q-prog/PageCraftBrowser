import { useState } from 'react';
import { Check, Copy, Download, Monitor, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { triggerDownload } from '../utils/storage';

const ELECTRON_MAIN = `const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    title: 'PageCraft',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.loadFile(path.join(__dirname, '../dist/index.html'));
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`;

const CAPACITOR_CONFIG = JSON.stringify(
  {
    appId: 'app.pagecraft.browser',
    appName: 'PageCraft',
    webDir: 'dist',
    bundledWebRuntime: false,
    server: {
      androidScheme: 'https',
    },
  },
  null,
  2
);

const EXE_COMMANDS = `npm install
npm run build
npm install -D electron electron-builder
npx electron-builder --win nsis`;

const APK_COMMANDS = `npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android`;

function CodeSnippet({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1117] overflow-hidden">
      <div className="px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#2563EB] cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Skopiowano' : 'Kopiuj'}</span>
        </button>
      </div>
      <pre className="p-3.5 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 overflow-x-auto">
        {code}
      </pre>
    </div>
  );
}

export function InstallPage() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  return (
    <div className="min-h-full bg-[#F6F7F9] dark:bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Header */}
        <section className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Zainstaluj PageCraft na swoim urządzeniu
          </h1>
          <p className="text-[15.5px] leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
            PageCraft jest gotowy jako aplikacja instalowalna (PWA) z pracą offline — możesz
            dodać go do pulpitu Windows lub ekranu głównego Androida jak natywny program.
            Poniżej znajdziesz też gotowe pliki do spakowania w samodzielny instalator{' '}
            <span className="font-mono text-sm">.exe</span> lub <span className="font-mono text-sm">.apk</span>.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {isInstalled ? (
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                PageCraft działa już jako zainstalowana aplikacja.
              </span>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Zainstaluj PageCraft teraz
              </button>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isIOS
                  ? 'W Safari dotknij „Udostępnij”, a następnie „Do ekranu początkowego”.'
                  : 'Aby zainstalować w jednym kliknięciu, otwórz PageCraft w nowej karcie Chrome / Edge i użyj ikony instalacji w pasku adresu lub menu przeglądarki.'}
              </p>
            )}
          </div>
        </section>

        {/* Two packaging guides */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Windows .exe */}
          <div className="flex flex-col gap-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D]">
            <div className="flex items-center gap-2.5">
              <Monitor className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Windows (.exe)
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Aby zbudować samodzielny plik instalacyjny <span className="font-mono">.exe</span>,
              pobierz kod projektu, zapisz plik startowy Electrona i uruchom polecenia poniżej:
            </p>
            <CodeSnippet title="Polecenia w terminalu (Electron)" code={EXE_COMMANDS} />
            <div className="mt-auto pt-2">
              <button
                type="button"
                onClick={() => triggerDownload('electron-main.cjs', ELECTRON_MAIN, 'text/javascript')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] text-slate-800 dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Pobierz plik electron-main.cjs
              </button>
            </div>
          </div>

          {/* Android .apk */}
          <div className="flex flex-col gap-4 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D]">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Android (.apk)
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Aby wygenerować plik <span className="font-mono">.apk</span>, użyj Capacitora z
              Android Studio (w menu wybierz <em>Build → Generate App Bundles / APKs</em>):
            </p>
            <CodeSnippet title="Polecenia w terminalu (Capacitor)" code={APK_COMMANDS} />
            <div className="mt-auto pt-2">
              <button
                type="button"
                onClick={() => triggerDownload('capacitor.config.json', CAPACITOR_CONFIG, 'application/json')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0D1117] text-slate-800 dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Pobierz plik capacitor.config.json
              </button>
            </div>
          </div>
        </section>

        {/* Quick note */}
        <section className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-5">
          Wersja webowa PageCraft działa również w trybie offline — wszystkie strony, motywy i
          zdjęcia startowe są zapisywane w pamięci podręcznej przeglądarki, a Twoje własne witryny
          przechowywane są lokalnie na urządzeniu.
        </section>
      </div>
    </div>
  );
}
