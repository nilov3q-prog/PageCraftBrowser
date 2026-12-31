import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  FolderOpen,
  Globe,
  Home,
  Moon,
  Pencil,
  Plus,
  RotateCw,
  Shuffle,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { BlockType, BrowserTab, HistoryEntry, WebBlock, WebSite } from './types/web';
import { createDefaultBlock, makeId } from './data/starterSites';
import {
  HISTORY_ADDRESS,
  HOME_ADDRESS,
  INSTALL_ADDRESS,
  MY_SITES_ADDRESS,
  exportSiteToHtml,
  getDisplayHost,
  isExternalUrl,
  isValidDomain,
  loadBookmarks,
  loadDarkMode,
  loadHistory,
  loadSites,
  normalizeAddress,
  saveBookmarks,
  saveDarkMode,
  saveHistory,
  saveSites,
  slugifyDomain,
  triggerDownload,
} from './utils/storage';
import { SiteCanvas } from './components/SiteCanvas';
import { EditorInspector } from './components/EditorInspector';
import { NewSiteModal } from './components/NewSiteModal';
import { CatalogPage, HistoryPage, MySitesPage } from './components/InternalPages';
import { InstallPage } from './components/InstallPage';
import { ExternalWebView } from './components/ExternalWebView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';

function createTab(address: string = HOME_ADDRESS): BrowserTab {
  return {
    id: makeId('tab'),
    address,
    history: [address],
    historyIndex: 0,
  };
}

export default function App() {
  const [sites, setSites] = useState<WebSite[]>(() => loadSites());
  const [bookmarks, setBookmarks] = useState<string[]>(() => loadBookmarks());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [darkMode, setDarkMode] = useState<boolean>(() => loadDarkMode());

  const [tabs, setTabs] = useState<BrowserTab[]>(() => [
    createTab(HOME_ADDRESS),
    createTab('szkicownik.web'),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>(() => tabs[0].id);

  const [addressInput, setAddressInput] = useState<string>(HOME_ADDRESS);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState<boolean>(false);
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const addressRef = useRef<HTMLInputElement>(null);
  const isOnline = useOnlineStatus();

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0],
    [tabs, activeTabId]
  );

  const activeSite = useMemo(
    () => sites.find((s) => s.domain === activeTab.address) || null,
    [sites, activeTab.address]
  );

  const selectedBlock = useMemo(
    () => activeSite?.blocks.find((b) => b.id === selectedBlockId) || null,
    [activeSite, selectedBlockId]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Persist dark mode to <html> class
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    saveDarkMode(darkMode);
  }, [darkMode]);

  // Persist data to localStorage
  useEffect(() => {
    saveSites(sites);
  }, [sites]);

  useEffect(() => {
    saveBookmarks(bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  // Sync address bar input when active tab changes
  useEffect(() => {
    setAddressInput(activeTab.address);
    if (!sites.some((s) => s.domain === activeTab.address)) {
      setIsEditing(false);
      setSelectedBlockId(null);
      setMobileInspectorOpen(false);
    }
  }, [activeTab.id, activeTab.address, sites]);

  const recordVisit = useCallback(
    (address: string) => {
      let title = address;
      if (address === HOME_ADDRESS) title = 'Katalog stron — PageCraft';
      else if (address === MY_SITES_ADDRESS) title = 'Moje strony — PageCraft';
      else if (address === HISTORY_ADDRESS) title = 'Historia i zakładki — PageCraft';
      else if (address === INSTALL_ADDRESS) title = 'Aplikacja — PageCraft';
      else if (isExternalUrl(address)) title = getDisplayHost(address);
      else {
        const found = sites.find((s) => s.domain === address);
        if (found) title = found.title;
      }
      setHistory((prev) => {
        const entry: HistoryEntry = {
          id: makeId('hst'),
          address,
          title,
          visitedAt: new Date().toISOString(),
        };
        const deduped = prev.filter((h, i) => !(i === 0 && h.address === address));
        return [entry, ...deduped].slice(0, 80);
      });
    },
    [sites]
  );

  const navigate = useCallback(
    (rawTarget: string, openInNewTab = false) => {
      const target = normalizeAddress(rawTarget);

      if (openInNewTab) {
        const nt = createTab(target);
        setTabs((prev) => [...prev, nt]);
        setActiveTabId(nt.id);
      } else {
        setTabs((prev) =>
          prev.map((tab) => {
            if (tab.id !== activeTabId) return tab;
            const trimmedHistory = tab.history.slice(0, tab.historyIndex + 1);
            if (trimmedHistory[trimmedHistory.length - 1] === target) {
              return { ...tab, address: target };
            }
            const nextHistory = [...trimmedHistory, target];
            return {
              ...tab,
              address: target,
              history: nextHistory,
              historyIndex: nextHistory.length - 1,
            };
          })
        );
      }
      setAddressInput(target);
      setIsEditing(false);
      setSelectedBlockId(null);
      setMobileInspectorOpen(false);
      recordVisit(target);
    },
    [activeTabId, recordVisit]
  );

  const handleGoBack = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId || tab.historyIndex <= 0) return tab;
        const nextIdx = tab.historyIndex - 1;
        return { ...tab, historyIndex: nextIdx, address: tab.history[nextIdx] };
      })
    );
    setIsEditing(false);
    setSelectedBlockId(null);
  };

  const handleGoForward = () => {
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId || tab.historyIndex >= tab.history.length - 1) return tab;
        const nextIdx = tab.historyIndex + 1;
        return { ...tab, historyIndex: nextIdx, address: tab.history[nextIdx] };
      })
    );
    setIsEditing(false);
    setSelectedBlockId(null);
  };

  const handleNewTab = useCallback(() => {
    const nt = createTab(HOME_ADDRESS);
    setTabs((prev) => [...prev, nt]);
    setActiveTabId(nt.id);
    setIsEditing(false);
    setSelectedBlockId(null);
  }, []);

  const handleCloseTab = (tabId: string) => {
    if (tabs.length === 1) {
      const reset = createTab(HOME_ADDRESS);
      setTabs([reset]);
      setActiveTabId(reset.id);
      return;
    }
    const idx = tabs.findIndex((t) => t.id === tabId);
    const nextTabs = tabs.filter((t) => t.id !== tabId);
    setTabs(nextTabs);
    if (activeTabId === tabId) {
      const fallback = nextTabs[Math.max(0, idx - 1)];
      setActiveTabId(fallback.id);
    }
  };

  const handleAddressSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigate(addressInput);
    addressRef.current?.blur();
  };

  const handleRandomSite = () => {
    if (sites.length === 0) return;
    const pool = sites.filter((s) => s.domain !== activeTab.address);
    const pick = (pool.length > 0 ? pool : sites)[
      Math.floor(Math.random() * (pool.length > 0 ? pool.length : sites.length))
    ];
    navigate(pick.domain);
  };

  const handleToggleBookmark = (domain: string) => {
    if (domain.startsWith('pagecraft://') || domain.startsWith('atlas://')) return;
    setBookmarks((prev) => {
      const exists = prev.includes(domain);
      showToast(exists ? 'Usunięto z zakładek' : 'Dodano do zakładek');
      return exists ? prev.filter((d) => d !== domain) : [...prev, domain];
    });
  };

  const handleCreateSite = (newSite: WebSite) => {
    setSites((prev) => [newSite, ...prev]);
    setShowNewModal(false);
    // Navigate active tab to new site and enter edit mode immediately
    setTabs((prev) =>
      prev.map((tab) => {
        if (tab.id !== activeTabId) return tab;
        const nextHistory = [...tab.history.slice(0, tab.historyIndex + 1), newSite.domain];
        return {
          ...tab,
          address: newSite.domain,
          history: nextHistory,
          historyIndex: nextHistory.length - 1,
        };
      })
    );
    setAddressInput(newSite.domain);
    setIsEditing(true);
    setSelectedBlockId(newSite.blocks[0]?.id || null);
    showToast(`Utworzono stronę ${newSite.domain}`);
  };

  const handleEditSiteByDomain = (domain: string) => {
    const targetSite = sites.find((s) => s.domain === domain);
    if (!targetSite) return;
    if (activeTab.address !== domain) {
      navigate(domain);
    }
    setIsEditing(true);
    setSelectedBlockId(targetSite.blocks[0]?.id || null);
  };

  const handleUpdateSite = (siteId: string, patch: Partial<WebSite>) => {
    const prevSite = sites.find((s) => s.id === siteId);
    setSites((prev) =>
      prev.map((s) =>
        s.id === siteId
          ? { ...s, ...patch, updatedAt: new Date().toISOString() }
          : s
      )
    );
    if (prevSite && patch.domain && patch.domain !== prevSite.domain) {
      const oldDomain = prevSite.domain;
      const newDomain = patch.domain;
      setTabs((prev) =>
        prev.map((t) => ({
          ...t,
          address: t.address === oldDomain ? newDomain : t.address,
          history: t.history.map((h) => (h === oldDomain ? newDomain : h)),
        }))
      );
      setBookmarks((prev) => prev.map((d) => (d === oldDomain ? newDomain : d)));
      setAddressInput(newDomain);
      showToast(`Zmieniono adres na ${newDomain}`);
    }
  };

  const handleUpdateBlock = (blockId: string, patch: Partial<WebBlock>) => {
    if (!activeSite) return;
    const nextBlocks = activeSite.blocks.map((b) =>
      b.id === blockId ? { ...b, ...patch } : b
    );
    handleUpdateSite(activeSite.id, { blocks: nextBlocks });
  };

  const handleAddBlock = (type: BlockType) => {
    if (!activeSite) return;
    const newBlock = createDefaultBlock(type);
    handleUpdateSite(activeSite.id, {
      blocks: [...activeSite.blocks, newBlock],
    });
    setSelectedBlockId(newBlock.id);
    if (window.innerWidth < 1024) {
      setMobileInspectorOpen(true);
    }
  };

  const handleMoveBlock = (blockId: string, dir: 'up' | 'down') => {
    if (!activeSite) return;
    const idx = activeSite.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= activeSite.blocks.length) return;
    const next = [...activeSite.blocks];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    handleUpdateSite(activeSite.id, { blocks: next });
  };

  const handleDuplicateBlock = (blockId: string) => {
    if (!activeSite) return;
    const idx = activeSite.blocks.findIndex((b) => b.id === blockId);
    if (idx === -1) return;
    const orig = activeSite.blocks[idx];
    const copy: WebBlock = {
      ...orig,
      id: makeId('blk'),
      items: orig.items?.map((i) => ({ ...i, id: makeId('itm') })),
      links: orig.links?.map((l) => ({ ...l, id: makeId('lnk') })),
    };
    const next = [...activeSite.blocks];
    next.splice(idx + 1, 0, copy);
    handleUpdateSite(activeSite.id, { blocks: next });
    setSelectedBlockId(copy.id);
  };

  const handleDeleteBlock = (blockId: string) => {
    if (!activeSite) return;
    const next = activeSite.blocks.filter((b) => b.id !== blockId);
    handleUpdateSite(activeSite.id, { blocks: next });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  };

  const handleDuplicateSite = (site: WebSite) => {
    const base = site.domain.replace(/\.web$/, '');
    let candidate = `${base}-kopia.web`;
    let counter = 2;
    while (sites.some((s) => s.domain === candidate)) {
      candidate = `${base}-${counter}.web`;
      counter += 1;
    }
    const copy: WebSite = {
      ...site,
      id: makeId('site'),
      domain: candidate,
      title: `${site.title} (kopia)`,
      isBuiltIn: false,
      updatedAt: new Date().toISOString(),
      blocks: site.blocks.map((b) => ({
        ...b,
        id: makeId('blk'),
        items: b.items?.map((i) => ({ ...i, id: makeId('itm') })),
        links: b.links?.map((l) => ({ ...l, id: makeId('lnk') })),
      })),
    };
    setSites((prev) => [copy, ...prev]);
    showToast(`Zduplikowano jako ${copy.domain}`);
    navigate(copy.domain);
    setIsEditing(true);
  };

  const handleDeleteSite = (site: WebSite) => {
    setSites((prev) => prev.filter((s) => s.id !== site.id));
    setBookmarks((prev) => prev.filter((d) => d !== site.domain));
    if (activeTab.address === site.domain) {
      navigate(HOME_ADDRESS);
    }
    setIsEditing(false);
    setSelectedBlockId(null);
    showToast(`Usunięto stronę ${site.domain}`);
  };

  const handleImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const list: WebSite[] = Array.isArray(parsed) ? parsed : [parsed];
      let added = 0;
      setSites((prev) => {
        const next = [...prev];
        for (const item of list) {
          if (!item || typeof item !== 'object' || !item.title || !Array.isArray(item.blocks)) {
            continue;
          }
          let domain = slugifyDomain(String(item.domain || item.title));
          if (!isValidDomain(domain)) domain = `strona-${makeId('id').slice(-4)}.web`;
          let counter = 2;
          const base = domain.replace(/\.web$/, '');
          while (next.some((s) => s.domain === domain)) {
            domain = `${base}-${counter}.web`;
            counter += 1;
          }
          next.unshift({
            ...item,
            id: makeId('site'),
            domain,
            isBuiltIn: false,
            updatedAt: new Date().toISOString(),
          });
          added += 1;
        }
        return next;
      });
      showToast(
        added > 0
          ? `Zaimportowano stron: ${added}`
          : 'Plik nie zawiera poprawnych danych strony.'
      );
    } catch {
      showToast('Nie udało się odczytać pliku JSON.');
    }
  };

  const handleCreateQuickNotFound = (domain: string) => {
    const clean = slugifyDomain(domain) || 'nowa-strona.web';
    const newSite: WebSite = {
      id: makeId('site'),
      domain: clean,
      title: clean.replace(/\.web$/, '').replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase()),
      description: 'Nowa strona utworzona bezpośrednio z paska adresu.',
      author: 'Twój profil',
      category: 'Osobiste',
      isBuiltIn: false,
      updatedAt: new Date().toISOString(),
      navLinks: [{ label: 'Katalog', url: HOME_ADDRESS }],
      theme: {
        themeId: 'paper',
        fontPair: 'editorial',
        width: 'standard',
        accentColor: '#2563EB',
      },
      blocks: [
        {
          id: makeId('blk'),
          type: 'heading',
          level: 'hero',
          text: clean.replace(/\.web$/, ''),
          subtitle: 'Ten adres był wolny — teraz należy do Ciebie.',
        },
        createDefaultBlock('paragraph'),
      ],
    };
    handleCreateSite(newSite);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'l') {
        e.preventDefault();
        addressRef.current?.focus();
        addressRef.current?.select();
      } else if (e.key.toLowerCase() === 'e' && activeSite) {
        e.preventDefault();
        setIsEditing((prev) => {
          const next = !prev;
          if (next) showToast('Tryb edycji — zmiany zapisują się automatycznie');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSite, showToast]);

  const getTabTitle = (address: string): string => {
    if (address === HOME_ADDRESS) return 'Katalog PageCraft';
    if (address === MY_SITES_ADDRESS) return 'Moje strony';
    if (address === HISTORY_ADDRESS) return 'Historia';
    if (address === INSTALL_ADDRESS) return 'Pobierz aplikację';
    if (isExternalUrl(address)) return getDisplayHost(address);
    return sites.find((s) => s.domain === address)?.title || address;
  };

  const isExternalActive = isExternalUrl(activeTab.address);
  const isBookmarked = Boolean(
    (activeSite && bookmarks.includes(activeSite.domain)) ||
      (isExternalActive && bookmarks.includes(activeTab.address))
  );
  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[#ECEFF3] dark:bg-[#090C10] text-slate-900 dark:text-slate-100">
      {/* BROWSER CHROME */}
      <header className="shrink-0 bg-[#E6EAF0] dark:bg-[#0B0F14] border-b border-slate-300/70 dark:border-slate-800">
        {/* Row 1: Tabs strip */}
        <div className="flex items-center gap-2 px-2.5 pt-2">
          <div className="flex items-center gap-1.5 px-2 pb-1.5 shrink-0">
            <img src="/icon.svg" alt="" className="w-4 h-4 rounded shrink-0" aria-hidden="true" />
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              PageCraft
            </span>
          </div>

          <div className="flex-1 flex items-center gap-1 overflow-x-auto min-w-0">
            {tabs.map((tab) => {
              const active = tab.id === activeTabId;
              return (
                <div
                  key={tab.id}
                  onClick={() => setActiveTabId(tab.id)}
                  role="tab"
                  aria-selected={active}
                  className={`group flex items-center gap-2 h-8 px-3 max-w-[200px] min-w-[110px] rounded-t-lg text-xs font-medium transition-colors cursor-pointer shrink-0 border-x border-t ${
                    active
                      ? 'bg-[#F6F7F9] dark:bg-[#11161D] border-slate-300/70 dark:border-slate-800 text-slate-900 dark:text-slate-100'
                      : 'bg-transparent border-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  <span className="truncate flex-1">{getTabTitle(tab.address)}</span>
                  <button
                    type="button"
                    aria-label="Zamknij kartę"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCloseTab(tab.id);
                    }}
                    className="p-0.5 rounded hover:bg-slate-300/60 dark:hover:bg-slate-700 opacity-60 hover:opacity-100 shrink-0 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            <button
              type="button"
              title="Nowa karta"
              onClick={handleNewTab}
              className="p-1.5 mb-0.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pb-1 shrink-0">
            <PWAInstallButton compact onOpenInstallPage={() => navigate(INSTALL_ADDRESS)} />
            <button
              type="button"
              title={darkMode ? 'Tryb jasny' : 'Tryb ciemny'}
              onClick={() => setDarkMode((prev) => !prev)}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-400 hover:bg-slate-200/80 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Row 2: Navigation & Omnibox */}
        <div className="flex items-center gap-2 px-3 py-2 bg-[#F6F7F9] dark:bg-[#11161D]">
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              title="Wstecz"
              disabled={!canGoBack}
              onClick={handleGoBack}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Dalej"
              disabled={!canGoForward}
              onClick={handleGoForward}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              title="Odśwież"
              onClick={() => showToast('Strona odświeżona')}
              className="hidden sm:flex p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Katalog startowy"
              onClick={() => navigate(HOME_ADDRESS)}
              className="p-1.5 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>

          {/* Address bar */}
          <form onSubmit={handleAddressSubmit} className="flex-1 min-w-0 relative">
            <input
              ref={addressRef}
              type="text"
              value={addressInput}
              onChange={(e) => setAddressInput(e.target.value)}
              onFocus={(e) => e.target.select()}
              placeholder="Wpisz adres (np. kawa.web, wikipedia.org) lub frazę do wyszukania"
              className="w-full h-9 pl-3.5 pr-9 rounded-lg text-[13px] font-mono bg-white dark:bg-[#0D1117] border border-slate-300/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
            />
            {(activeSite || isExternalActive) && (
              <button
                type="button"
                title={isBookmarked ? 'Usuń z zakładek' : 'Dodaj do zakładek'}
                onClick={() => handleToggleBookmark(activeSite ? activeSite.domain : activeTab.address)}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'text-[#2563EB]'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
              </button>
            )}
          </form>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              title="Losuj stronę"
              onClick={handleRandomSite}
              className="hidden md:flex p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" />
            </button>

            {activeSite ? (
              <>
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => setMobileInspectorOpen(true)}
                    className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161B22] cursor-pointer whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Panel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) {
                      setIsEditing(false);
                      setSelectedBlockId(null);
                      setMobileInspectorOpen(false);
                      showToast('Zapisano i opublikowano zmiany');
                    } else {
                      setIsEditing(true);
                      setSelectedBlockId(activeSite.blocks[0]?.id || null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isEditing
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                  }`}
                >
                  {isEditing ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Opublikuj</span>
                    </>
                  ) : (
                    <>
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edytuj stronę</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setShowNewModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nowa strona</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 3: Compact bookmarks & internal navigation bar */}
        <div className="flex items-center gap-4 px-3.5 py-1.5 bg-[#F6F7F9] dark:bg-[#11161D] border-t border-slate-200/70 dark:border-slate-800/80 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => navigate(HOME_ADDRESS)}
            className={`whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
              activeTab.address === HOME_ADDRESS
                ? 'font-semibold text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => navigate(MY_SITES_ADDRESS)}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
              activeTab.address === MY_SITES_ADDRESS
                ? 'font-semibold text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FolderOpen className="w-3 h-3 opacity-70" />
            Moje strony
          </button>
          <button
            type="button"
            onClick={() => navigate(HISTORY_ADDRESS)}
            className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
              activeTab.address === HISTORY_ADDRESS
                ? 'font-semibold text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Clock className="w-3 h-3 opacity-70" />
            Historia
          </button>
          <button
            type="button"
            onClick={() => navigate(INSTALL_ADDRESS)}
            className={`whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
              activeTab.address === INSTALL_ADDRESS
                ? 'font-semibold text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Instaluj (.exe / .apk)
          </button>

          {bookmarks.length > 0 && (
            <span className="h-3 w-px bg-slate-300 dark:bg-slate-700 shrink-0" aria-hidden="true" />
          )}

          {bookmarks.map((domain) => {
            const site = sites.find((s) => s.domain === domain);
            return (
              <button
                key={domain}
                type="button"
                onClick={() => navigate(domain)}
                className={`whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer ${
                  activeTab.address === domain
                    ? 'font-semibold text-[#2563EB] dark:text-[#60A5FA]'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {site?.title || getDisplayHost(domain)}
              </button>
            );
          })}
        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        <div className="flex-1 min-w-0 h-full overflow-y-auto">
          {activeTab.address === HOME_ADDRESS ? (
            <CatalogPage
              sites={sites}
              bookmarks={bookmarks}
              onNavigate={(url) => navigate(url)}
              onEditSite={handleEditSiteByDomain}
              onOpenNewModal={() => setShowNewModal(true)}
              onRandomSite={handleRandomSite}
              onToggleBookmark={handleToggleBookmark}
            />
          ) : activeTab.address === MY_SITES_ADDRESS ? (
            <MySitesPage
              sites={sites}
              onNavigate={(url) => navigate(url)}
              onEditSite={handleEditSiteByDomain}
              onDuplicateSite={handleDuplicateSite}
              onDeleteSite={handleDeleteSite}
              onOpenNewModal={() => setShowNewModal(true)}
              onImportJson={handleImportJson}
              onExportAll={() => {
                triggerDownload(
                  'pagecraft-kopia-stron.json',
                  JSON.stringify(sites, null, 2),
                  'application/json'
                );
                showToast('Pobrano kopię wszystkich stron (.json)');
              }}
            />
          ) : activeTab.address === HISTORY_ADDRESS ? (
            <HistoryPage
              history={history}
              bookmarks={bookmarks}
              sites={sites}
              onNavigate={(url) => navigate(url)}
              onClearHistory={() => {
                setHistory([]);
                showToast('Wyczyszczono historię');
              }}
              onToggleBookmark={handleToggleBookmark}
            />
          ) : activeTab.address === INSTALL_ADDRESS ? (
            <InstallPage />
          ) : isExternalActive ? (
            <ExternalWebView
              url={activeTab.address}
              isBookmarked={bookmarks.includes(activeTab.address)}
              onToggleBookmark={() => handleToggleBookmark(activeTab.address)}
              onNavigateCatalog={() => navigate(HOME_ADDRESS)}
            />
          ) : activeSite ? (
            <SiteCanvas
              site={activeSite}
              isEditing={isEditing}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => {
                setSelectedBlockId(id);
                if (id && window.innerWidth < 1024) {
                  setMobileInspectorOpen(true);
                }
              }}
              onMoveBlock={handleMoveBlock}
              onDuplicateBlock={handleDuplicateBlock}
              onDeleteBlock={handleDeleteBlock}
              onAddBlock={handleAddBlock}
              onNavigate={(url) => navigate(url)}
            />
          ) : (
            /* Unclaimed .web domain — instant creation prompt! */
            <div className="min-h-full flex items-center justify-center p-6 bg-[#F6F7F9] dark:bg-[#0D1117]">
              <div className="max-w-md w-full text-center space-y-5">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {activeTab.address}
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  Ten adres jest jeszcze wolny
                </h1>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Nie znaleźliśmy jeszcze strony pod tym adresem. Możesz od razu zająć tę domenę
                  i zbudować pod nią własną witrynę.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(HOME_ADDRESS)}
                    className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#161B22] text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Wróć do katalogu
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCreateQuickNotFound(activeTab.address)}
                    className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] cursor-pointer"
                  >
                    Utwórz stronę pod tym adresem
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Desktop Editor Inspector */}
        {isEditing && activeSite && (
          <div className="hidden lg:block h-full shrink-0">
            <EditorInspector
              site={activeSite}
              allSites={sites}
              selectedBlock={selectedBlock}
              onUpdateBlock={handleUpdateBlock}
              onDeleteBlock={handleDeleteBlock}
              onUpdateSite={(patch) => handleUpdateSite(activeSite.id, patch)}
              onExportHtml={() => {
                triggerDownload(
                  `${activeSite.domain.replace(/\.web$/, '')}.html`,
                  exportSiteToHtml(activeSite),
                  'text/html;charset=utf-8'
                );
                showToast('Pobrano samodzielny plik HTML');
              }}
              onExportJson={() => {
                triggerDownload(
                  `${activeSite.domain.replace(/\.web$/, '')}.json`,
                  JSON.stringify(activeSite, null, 2),
                  'application/json'
                );
                showToast('Wyeksportowano projekt (.json)');
              }}
              onDuplicateSite={() => handleDuplicateSite(activeSite)}
              onDeleteSite={() => handleDeleteSite(activeSite)}
            />
          </div>
        )}

        {/* Mobile Editor Inspector Drawer */}
        {isEditing && activeSite && mobileInspectorOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex justify-end bg-slate-950/40" onClick={() => setMobileInspectorOpen(false)}>
            <div className="w-full max-w-[340px] h-full" onClick={(e) => e.stopPropagation()}>
              <EditorInspector
                site={activeSite}
                allSites={sites}
                selectedBlock={selectedBlock}
                onUpdateBlock={handleUpdateBlock}
                onDeleteBlock={handleDeleteBlock}
                onUpdateSite={(patch) => handleUpdateSite(activeSite.id, patch)}
                onExportHtml={() => {
                  triggerDownload(
                    `${activeSite.domain.replace(/\.web$/, '')}.html`,
                    exportSiteToHtml(activeSite),
                    'text/html;charset=utf-8'
                  );
                  showToast('Pobrano samodzielny plik HTML');
                }}
                onExportJson={() => {
                  triggerDownload(
                    `${activeSite.domain.replace(/\.web$/, '')}.json`,
                    JSON.stringify(activeSite, null, 2),
                    'application/json'
                  );
                  showToast('Wyeksportowano projekt (.json)');
                }}
                onDuplicateSite={() => handleDuplicateSite(activeSite)}
                onDeleteSite={() => handleDeleteSite(activeSite)}
                onCloseMobile={() => setMobileInspectorOpen(false)}
              />
            </div>
          </div>
        )}
      </div>

      {/* New Site Modal */}
      {showNewModal && (
        <NewSiteModal
          existingDomains={sites.map((s) => s.domain)}
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateSite}
        />
      )}

      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 px-3.5 py-2 rounded-lg bg-amber-600 text-white text-xs font-medium shadow-lg">
          Tryb offline — korzystasz z zapisanej wersji lokalnej.
        </div>
      )}

      {/* Subtle toast feedback */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
