import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { SITE_TEMPLATES, makeId } from '../data/starterSites';
import { PAGE_THEMES } from '../data/themes';
import { SiteTemplate, WebSite } from '../types/web';
import { isValidDomain, slugifyDomain } from '../utils/storage';

interface NewSiteModalProps {
  existingDomains: string[];
  onClose: () => void;
  onCreate: (site: WebSite) => void;
}

export function NewSiteModal({ existingDomains, onClose, onCreate }: NewSiteModalProps) {
  const [title, setTitle] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [domainTouched, setDomainTouched] = useState(false);
  const [author, setAuthor] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(SITE_TEMPLATES[0].id);
  const [error, setError] = useState('');

  const effectiveDomain = domainTouched
    ? slugifyDomain(domainInput)
    : slugifyDomain(title);

  const selectedTemplate: SiteTemplate =
    SITE_TEMPLATES.find((t) => t.id === selectedTemplateId) || SITE_TEMPLATES[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Podaj nazwę swojej nowej strony.');
      return;
    }
    const candidate = effectiveDomain || slugifyDomain(cleanTitle);
    if (!isValidDomain(candidate)) {
      setError('Adres powinien zawierać co najmniej 2 znaki (litery, cyfry lub myślnik).');
      return;
    }
    if (existingDomains.includes(candidate)) {
      setError(`Adres ${candidate} jest już zajęty. Wybierz inny.`);
      return;
    }

    const clonedBlocks = selectedTemplate.blocks.map((b) => ({
      ...b,
      id: makeId('blk'),
      items: b.items?.map((i) => ({ ...i, id: makeId('itm') })),
      links: b.links?.map((l) => ({ ...l, id: makeId('lnk') })),
    }));

    const newSite: WebSite = {
      id: makeId('site'),
      domain: candidate,
      title: cleanTitle,
      description: selectedTemplate.description,
      author: author.trim() || 'Twój profil',
      category: selectedTemplate.category,
      isBuiltIn: false,
      updatedAt: new Date().toISOString(),
      navLinks: [{ label: 'Katalog', url: 'pagecraft://katalog' }],
      theme: { ...selectedTemplate.theme },
      blocks: clonedBlocks,
    };

    onCreate(newSite);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#11161D] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Stwórz nową stronę
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Wybierz szablon i własny adres w przeglądarce PageCraft.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Zamknij"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Nazwa strony
              </label>
              <input
                type="text"
                autoFocus
                placeholder="np. Mój Notatnik"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Adres strony
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="moj-notatnik.web"
                  value={domainTouched ? domainInput : effectiveDomain}
                  onChange={(e) => {
                    setDomainTouched(true);
                    setDomainInput(e.target.value);
                    setError('');
                  }}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm font-mono bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Autor (opcjonalnie)
            </label>
            <input
              type="text"
              placeholder="Twoje imię lub pseudonim"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full sm:w-1/2 px-3.5 py-2 rounded-lg text-sm bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Wybierz szablon startowy
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SITE_TEMPLATES.map((tpl) => {
                const active = tpl.id === selectedTemplateId;
                const theme = PAGE_THEMES[tpl.theme.themeId];
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-[#2563EB] bg-[#2563EB]/[0.04] ring-1 ring-[#2563EB]/30'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/60 dark:bg-[#0D1117]/60'
                    }`}
                  >
                    <div
                      className="w-10 h-10 rounded-lg border border-black/10 shrink-0 flex items-center justify-center text-xs font-serif font-bold"
                      style={{ backgroundColor: theme.bg, color: theme.text }}
                    >
                      Aa
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tpl.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                        {tpl.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              Utwórz i otwórz edytor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
