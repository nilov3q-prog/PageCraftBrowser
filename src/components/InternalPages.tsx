import { ChangeEvent, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Clock,
  Copy,
  Download,
  FileCode2,
  Pencil,
  Plus,
  Search,
  Shuffle,
  Trash2,
  Upload,
} from 'lucide-react';
import { HistoryEntry, SiteCategory, WebSite } from '../types/web';
import { PAGE_THEMES, SITE_CATEGORIES } from '../data/themes';
import {
  exportSiteToHtml,
  formatShortDate,
  formatTime,
  triggerDownload,
} from '../utils/storage';
import { SmartImage } from './SmartImage';

interface CatalogPageProps {
  sites: WebSite[];
  bookmarks: string[];
  onNavigate: (url: string) => void;
  onEditSite: (domain: string) => void;
  onOpenNewModal: () => void;
  onRandomSite: () => void;
  onToggleBookmark: (domain: string) => void;
}

export function CatalogPage({
  sites,
  bookmarks,
  onNavigate,
  onEditSite,
  onOpenNewModal,
  onRandomSite,
  onToggleBookmark,
}: CatalogPageProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | SiteCategory>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sites.filter((s) => {
      const catMatch = category === 'all' || s.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.author.toLowerCase().includes(q)
      );
    });
  }, [sites, query, category]);

  return (
    <div className="min-h-full bg-[#F6F7F9] dark:bg-[#0D1117]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Hero discovery header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-[clamp(2rem,3.5vw,2.9rem)] font-bold tracking-tight leading-[1.12] text-slate-900 dark:text-slate-100">
              Osobisty katalog stron WWW
            </h1>
            <p className="text-[16px] leading-relaxed text-slate-600 dark:text-slate-400">
              Przeglądaj niezależne witryny w jednym oknie, zapisuj zakładki albo kliknij
              dowolną stronę i przerób ją na własną za pomocą prostych bloków.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onRandomSite}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              Losuj stronę
            </button>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Stwórz stronę
            </button>
          </div>
        </section>

        {/* Search + category filter bar */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Szukaj adresu, tytułu lub autora..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === 'all'
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Wszystkie
            </button>
            {SITE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Directory grid */}
        {filtered.length === 0 ? (
          <div className="py-16 px-6 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-[#11161D]">
            <p className="text-base font-medium text-slate-800 dark:text-slate-100">
              Brak stron pasujących do wyszukiwania
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-5">
              Zmień frazę lub utwórz własną stronę pod tym adresem.
            </p>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Nowa strona
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((site) => {
              const siteTheme = PAGE_THEMES[site.theme.themeId] || PAGE_THEMES.paper;
              const isBookmarked = bookmarks.includes(site.domain);
              return (
                <article
                  key={site.id}
                  className="group flex flex-col rounded-xl overflow-hidden bg-white dark:bg-[#11161D] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  {/* Visual preview */}
                  <button
                    type="button"
                    onClick={() => onNavigate(site.domain)}
                    className="block w-full text-left overflow-hidden border-b border-slate-200 dark:border-slate-800 cursor-pointer"
                  >
                    {site.coverImage ? (
                      <SmartImage
                        src={site.coverImage}
                        alt={site.title}
                        aspectClass="aspect-[16/10]"
                        className="group-hover:scale-[1.02] transition-transform duration-300"
                        fallbackTitle={site.title}
                      />
                    ) : (
                      <div
                        className="aspect-[16/10] w-full p-6 flex flex-col justify-between"
                        style={{ backgroundColor: siteTheme.bg, color: siteTheme.text }}
                      >
                        <div className="text-xs font-mono opacity-60">{site.domain}</div>
                        <div className="font-serif text-2xl font-semibold leading-tight line-clamp-2">
                          {site.title}
                        </div>
                      </div>
                    )}
                  </button>

                  {/* Card body */}
                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-mono">{site.domain}</span>
                      <span aria-hidden="true">·</span>
                      <span>{site.category}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(site.domain)}
                      className="text-left text-lg font-semibold text-slate-900 dark:text-slate-100 hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors cursor-pointer"
                    >
                      {site.title}
                    </button>

                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
                      {site.description}
                    </p>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {site.author}
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          title={isBookmarked ? 'Usuń z zakładek' : 'Dodaj do zakładek'}
                          onClick={() => onToggleBookmark(site.domain)}
                          className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'text-[#2563EB] bg-[#2563EB]/10'
                              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          title="Edytuj stronę"
                          onClick={() => onEditSite(site.domain)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Otwórz stronę"
                          onClick={() => onNavigate(site.domain)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-[#2563EB] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
}

interface MySitesPageProps {
  sites: WebSite[];
  onNavigate: (url: string) => void;
  onEditSite: (domain: string) => void;
  onDuplicateSite: (site: WebSite) => void;
  onDeleteSite: (site: WebSite) => void;
  onOpenNewModal: () => void;
  onImportJson: (raw: string) => void;
  onExportAll: () => void;
}

export function MySitesPage({
  sites,
  onNavigate,
  onEditSite,
  onDuplicateSite,
  onDeleteSite,
  onOpenNewModal,
  onImportJson,
  onExportAll,
}: MySitesPageProps) {
  const handleFileImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onImportJson(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const userCreatedCount = sites.filter((s) => !s.isBuiltIn).length;

  return (
    <div className="min-h-full bg-[#F6F7F9] dark:bg-[#0D1117]">
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Moje strony i projekty
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 tabular-nums">
              Łącznie {sites.length} witryn w lokalnym katalogu · {userCreatedCount} utworzonych przez Ciebie
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-200 hover:border-slate-300 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              Importuj JSON
              <input type="file" accept=".json,application/json" className="hidden" onChange={handleFileImport} />
            </label>
            <button
              type="button"
              onClick={onExportAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-200 hover:border-slate-300 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Kopia wszystkich
            </button>
            <button
              type="button"
              onClick={onOpenNewModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Nowa strona
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-4">Strona</th>
                  <th className="py-3 px-4">Adres</th>
                  <th className="py-3 px-4 hidden sm:table-cell">Bloki</th>
                  <th className="py-3 px-4 hidden md:table-cell">Aktualizacja</th>
                  <th className="py-3 px-4 text-right">Akcje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {sites.map((site) => (
                  <tr
                    key={site.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onNavigate(site.domain)}
                        className="font-semibold text-slate-900 dark:text-slate-100 hover:text-[#2563EB] text-left cursor-pointer"
                      >
                        {site.title}
                      </button>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {site.isBuiltIn ? 'Szablon startowy' : 'Twoja strona'} · {site.category}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {site.domain}
                    </td>
                    <td className="py-3 px-4 hidden sm:table-cell font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                      {site.blocks.length}
                    </td>
                    <td className="py-3 px-4 hidden md:table-cell text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formatShortDate(site.updatedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          title="Edytuj"
                          onClick={() => onEditSite(site.domain)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Pobierz HTML"
                          onClick={() =>
                            triggerDownload(
                              `${site.domain.replace(/\.web$/, '')}.html`,
                              exportSiteToHtml(site),
                              'text/html;charset=utf-8'
                            )
                          }
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <FileCode2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Duplikuj"
                          onClick={() => onDuplicateSite(site)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Usuń"
                          onClick={() => onDeleteSite(site)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

interface HistoryPageProps {
  history: HistoryEntry[];
  bookmarks: string[];
  sites: WebSite[];
  onNavigate: (url: string) => void;
  onClearHistory: () => void;
  onToggleBookmark: (domain: string) => void;
}

export function HistoryPage({
  history,
  bookmarks,
  sites,
  onNavigate,
  onClearHistory,
  onToggleBookmark,
}: HistoryPageProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (h) => h.title.toLowerCase().includes(q) || h.address.toLowerCase().includes(q)
    );
  }, [history, search]);

  return (
    <div className="min-h-full bg-[#F6F7F9] dark:bg-[#0D1117]">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-10">
        {/* Bookmarks */}
        <section className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Zakładki
            </h1>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {bookmarks.length} zapisanych
            </span>
          </div>

          {bookmarks.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Nie masz jeszcze żadnych zakładek. Kliknij ikonę gwiazdki na pasku adresu, aby zapisać stronę.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {bookmarks.map((domain) => {
                const site = sites.find((s) => s.domain === domain);
                return (
                  <div
                    key={domain}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D]"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(domain)}
                      className="min-w-0 text-left flex-1 cursor-pointer"
                    >
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate hover:text-[#2563EB]">
                        {site?.title || domain}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                        {domain}
                      </div>
                    </button>
                    <button
                      type="button"
                      title="Usuń z zakładek"
                      onClick={() => onToggleBookmark(domain)}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* History */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Historia przeglądania
            </h2>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtruj historię..."
                className="px-3 py-1.5 rounded-lg text-xs bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
              />
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer whitespace-nowrap"
                >
                  Wyczyść
                </button>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 flex flex-col items-center gap-2">
              <Clock className="w-5 h-5 opacity-50" />
              <span>Brak wpisów w historii.</span>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
              {filtered.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onNavigate(entry.address)}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/40 px-2 transition-colors cursor-pointer"
                >
                  <div className="min-w-0 flex items-center gap-3">
                    <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0 w-12">
                      {formatTime(entry.visitedAt)}
                    </span>
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {entry.title}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate max-w-[40%]">
                    {entry.address}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
