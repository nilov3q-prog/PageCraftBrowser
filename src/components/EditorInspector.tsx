import { ChangeEvent, useEffect, useState } from 'react';
import {
  Copy,
  Download,
  FileCode2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ContentWidthId,
  FontPairId,
  GridItem,
  LinkDirectoryItem,
  PageThemeId,
  SiteCategory,
  WebBlock,
  WebSite,
} from '../types/web';
import {
  ACCENT_PRESETS,
  CONTENT_WIDTHS,
  FONT_PAIRS,
  GALLERY_IMAGES,
  PAGE_THEME_LIST,
  SITE_CATEGORIES,
} from '../data/themes';
import { makeId } from '../data/starterSites';
import { isValidDomain, slugifyDomain } from '../utils/storage';

interface EditorInspectorProps {
  site: WebSite;
  allSites: WebSite[];
  selectedBlock: WebBlock | null;
  onUpdateBlock: (blockId: string, patch: Partial<WebBlock>) => void;
  onDeleteBlock: (blockId: string) => void;
  onUpdateSite: (patch: Partial<WebSite>) => void;
  onExportHtml: () => void;
  onExportJson: () => void;
  onDuplicateSite: () => void;
  onDeleteSite: () => void;
  onCloseMobile?: () => void;
}

type InspectorTab = 'block' | 'design' | 'settings';

export function EditorInspector({
  site,
  allSites,
  selectedBlock,
  onUpdateBlock,
  onDeleteBlock,
  onUpdateSite,
  onExportHtml,
  onExportJson,
  onDuplicateSite,
  onDeleteSite,
  onCloseMobile,
}: EditorInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>(selectedBlock ? 'block' : 'design');
  const [domainDraft, setDomainDraft] = useState(site.domain);
  const [domainError, setDomainError] = useState('');

  useEffect(() => {
    setDomainDraft(site.domain);
    setDomainError('');
  }, [site.id, site.domain]);

  useEffect(() => {
    if (selectedBlock?.id) {
      setActiveTab('block');
    }
  }, [selectedBlock?.id]);

  // Keep domain input synced when switching tabs or sites
  const normalizedDomain = slugifyDomain(domainDraft);
  const handleApplyDomain = () => {
    const candidate = slugifyDomain(domainDraft);
    if (!isValidDomain(candidate)) {
      setDomainError('Użyj liter, cyfr lub myślnika (np. moja-strona.web).');
      return;
    }
    const taken = allSites.some((s) => s.id !== site.id && s.domain === candidate);
    if (taken) {
      setDomainError('Ten adres jest już zajęty przez inną stronę.');
      return;
    }
    setDomainError('');
    setDomainDraft(candidate);
    onUpdateSite({ domain: candidate });
  };

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>, blockId: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1200;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onUpdateBlock(blockId, { src: dataUrl, alt: file.name.replace(/\.[^.]+$/, '') });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg text-sm bg-white dark:bg-[#0D1117] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]';
  const labelClass = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5';

  const blockTypeLabels: Record<string, string> = {
    heading: 'Nagłówek',
    paragraph: 'Tekst',
    image: 'Obraz',
    split: '2 kolumny',
    grid: 'Siatka kart',
    quote: 'Cytat',
    list: 'Lista',
    button: 'Przycisk',
    links: 'Katalog linków',
    divider: 'Odstęp / Linia',
  };

  return (
    <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 h-full flex flex-col bg-[#F8FAFC] dark:bg-[#11161D] border-l border-slate-200 dark:border-slate-800">
      {/* Header & segmented tabs */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
        <div className="flex-1 grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
          {(
            [
              { id: 'block', label: 'Blok' },
              { id: 'design', label: 'Wygląd' },
              { id: 'settings', label: 'Strona' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
            aria-label="Zamknij panel"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* BLOCK TAB */}
        {activeTab === 'block' && (
          <>
            {!selectedBlock ? (
              <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Nie wybrano bloku
                </p>
                <p className="text-xs leading-relaxed">
                  Kliknij dowolny element na podglądzie strony po lewej, aby zmienić jego treść lub układ.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {blockTypeLabels[selectedBlock.type] || 'Blok'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteBlock(selectedBlock.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Usuń
                  </button>
                </div>

                {/* Heading */}
                {selectedBlock.type === 'heading' && (
                  <>
                    <div>
                      <label className={labelClass}>Poziom</label>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(
                          [
                            { id: 'hero', label: 'Główny' },
                            { id: 'section', label: 'Sekcja' },
                            { id: 'sub', label: 'Mały' },
                          ] as const
                        ).map((lvl) => (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { level: lvl.id })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.level || 'section') === lvl.id
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {lvl.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Treść nagłówka</label>
                      <textarea
                        rows={3}
                        value={selectedBlock.text || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Podtytuł (opcjonalnie)</label>
                      <textarea
                        rows={3}
                        value={selectedBlock.subtitle || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { subtitle: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Wyrównanie</label>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(['left', 'center'] as const).map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { align: al })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.align || 'left') === al
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {al === 'left' ? 'Do lewej' : 'Na środku'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Paragraph */}
                {selectedBlock.type === 'paragraph' && (
                  <>
                    <div>
                      <label className={labelClass}>Tekst akapitu</label>
                      <textarea
                        rows={8}
                        value={selectedBlock.text || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Wyrównanie</label>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(['left', 'center'] as const).map((al) => (
                          <button
                            key={al}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { align: al })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.align || 'left') === al
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {al === 'left' ? 'Do lewej' : 'Na środku'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Image & Split image controls */}
                {(selectedBlock.type === 'image' || selectedBlock.type === 'split') && (
                  <>
                    {selectedBlock.type === 'split' && (
                      <>
                        <div>
                          <label className={labelClass}>Układ</label>
                          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                            {(
                              [
                                { id: 'image-right', label: 'Zdjęcie z prawej' },
                                { id: 'image-left', label: 'Zdjęcie z lewej' },
                              ] as const
                            ).map((dir) => (
                              <button
                                key={dir.id}
                                type="button"
                                onClick={() => onUpdateBlock(selectedBlock.id, { splitDirection: dir.id })}
                                className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                                  (selectedBlock.splitDirection || 'image-right') === dir.id
                                    ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {dir.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Nagłówek</label>
                          <input
                            type="text"
                            value={selectedBlock.text || ''}
                            onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Opis</label>
                          <textarea
                            rows={3}
                            value={selectedBlock.subtitle || ''}
                            onChange={(e) => onUpdateBlock(selectedBlock.id, { subtitle: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelClass}>Przycisk</label>
                            <input
                              type="text"
                              value={selectedBlock.ctaLabel || ''}
                              onChange={(e) => onUpdateBlock(selectedBlock.id, { ctaLabel: e.target.value })}
                              placeholder="Brak"
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Adres linku</label>
                            <input
                              type="text"
                              value={selectedBlock.ctaUrl || ''}
                              onChange={(e) => onUpdateBlock(selectedBlock.id, { ctaUrl: e.target.value })}
                              placeholder="kawa.web"
                              className={`${inputClass} font-mono text-xs`}
                            />
                          </div>
                        </div>
                      </>
                    )}

                    <div>
                      <label className={labelClass}>Wybierz z biblioteki</label>
                      <div className="grid grid-cols-5 gap-1.5">
                        {GALLERY_IMAGES.map((img) => (
                          <button
                            key={img.id}
                            type="button"
                            title={img.label}
                            onClick={() => onUpdateBlock(selectedBlock.id, { src: img.src, alt: img.label })}
                            className={`aspect-square rounded-md overflow-hidden border transition-all cursor-pointer ${
                              selectedBlock.src === img.src
                                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                                : 'border-slate-200 dark:border-slate-700 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Lub wgraj własne zdjęcie</label>
                      <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-[#2563EB] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Wybierz plik z dysku
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImageFileUpload(e, selectedBlock.id)}
                        />
                      </label>
                    </div>

                    <div>
                      <label className={labelClass}>Adres URL obrazu</label>
                      <input
                        type="text"
                        value={selectedBlock.src?.startsWith('data:') ? '' : selectedBlock.src || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { src: e.target.value })}
                        placeholder="https://..."
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>

                    {selectedBlock.type === 'image' && (
                      <>
                        <div>
                          <label className={labelClass}>Proporcje</label>
                          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                            {(['16:9', '3:2', '4:3'] as const).map((asp) => (
                              <button
                                key={asp}
                                type="button"
                                onClick={() => onUpdateBlock(selectedBlock.id, { aspect: asp })}
                                className={`py-1.5 rounded text-xs font-mono font-medium cursor-pointer ${
                                  (selectedBlock.aspect || '16:9') === asp
                                    ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {asp}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Podpis pod zdjęciem</label>
                          <input
                            type="text"
                            value={selectedBlock.caption || ''}
                            onChange={(e) => onUpdateBlock(selectedBlock.id, { caption: e.target.value })}
                            className={inputClass}
                          />
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* Quote */}
                {selectedBlock.type === 'quote' && (
                  <>
                    <div>
                      <label className={labelClass}>Treść cytatu</label>
                      <textarea
                        rows={4}
                        value={selectedBlock.text || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Autor / źródło</label>
                      <input
                        type="text"
                        value={selectedBlock.author || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { author: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {/* Button */}
                {selectedBlock.type === 'button' && (
                  <>
                    <div>
                      <label className={labelClass}>Tekst przycisku</label>
                      <input
                        type="text"
                        value={selectedBlock.ctaLabel || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { ctaLabel: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Adres docelowy (np. kawa.web)</label>
                      <input
                        type="text"
                        value={selectedBlock.ctaUrl || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { ctaUrl: e.target.value })}
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Styl</label>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(
                          [
                            { id: 'primary', label: 'Wypełniony' },
                            { id: 'outline', label: 'Obrys' },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { buttonStyle: st.id })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.buttonStyle || 'primary') === st.id
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* List */}
                {selectedBlock.type === 'list' && (
                  <>
                    <div>
                      <label className={labelClass}>Nagłówek listy</label>
                      <input
                        type="text"
                        value={selectedBlock.text || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Styl listy</label>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(
                          [
                            { id: 'bullet', label: 'Punkty' },
                            { id: 'numbered', label: 'Numery' },
                            { id: 'check', label: 'Lista' },
                          ] as const
                        ).map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { listStyle: st.id })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.listStyle || 'bullet') === st.id
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className={labelClass}>Pozycje</label>
                      {(selectedBlock.listItems || []).map((li, idx) => (
                        <div key={idx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={li}
                            onChange={(e) => {
                              const next = [...(selectedBlock.listItems || [])];
                              next[idx] = e.target.value;
                              onUpdateBlock(selectedBlock.id, { listItems: next });
                            }}
                            className={inputClass}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (selectedBlock.listItems || []).filter((_, i) => i !== idx);
                              onUpdateBlock(selectedBlock.id, { listItems: next });
                            }}
                            className="p-2 rounded text-slate-400 hover:text-rose-500 cursor-pointer"
                            aria-label="Usuń pozycję"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, {
                            listItems: [...(selectedBlock.listItems || []), 'Nowa pozycja'],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Dodaj pozycję
                      </button>
                    </div>
                  </>
                )}

                {/* Grid */}
                {selectedBlock.type === 'grid' && (
                  <>
                    <div>
                      <label className={labelClass}>Liczba kolumn</label>
                      <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {([2, 3] as const).map((col) => (
                          <button
                            key={col}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { columns: col })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.columns || 3) === col
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {col} kolumny
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className={labelClass}>Karty</label>
                      {(selectedBlock.items || []).map((item: GridItem, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono text-slate-400">
                              Karta {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBlock(selectedBlock.id, {
                                  items: (selectedBlock.items || []).filter((i) => i.id !== item.id),
                                })
                              }
                              className="text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Etykieta (np. 01 lub 2026)"
                            value={item.meta || ''}
                            onChange={(e) => {
                              const next = [...(selectedBlock.items || [])];
                              next[idx] = { ...item, meta: e.target.value };
                              onUpdateBlock(selectedBlock.id, { items: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            placeholder="Tytuł"
                            value={item.title}
                            onChange={(e) => {
                              const next = [...(selectedBlock.items || [])];
                              next[idx] = { ...item, title: e.target.value };
                              onUpdateBlock(selectedBlock.id, { items: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs font-medium`}
                          />
                          <textarea
                            rows={2}
                            placeholder="Opis"
                            value={item.body}
                            onChange={(e) => {
                              const next = [...(selectedBlock.items || [])];
                              next[idx] = { ...item, body: e.target.value };
                              onUpdateBlock(selectedBlock.id, { items: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            placeholder="Link (opcjonalnie, np. kawa.web)"
                            value={item.link || ''}
                            onChange={(e) => {
                              const next = [...(selectedBlock.items || [])];
                              next[idx] = { ...item, link: e.target.value };
                              onUpdateBlock(selectedBlock.id, { items: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs font-mono`}
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, {
                            items: [
                              ...(selectedBlock.items || []),
                              { id: makeId('itm'), meta: '', title: 'Nowa karta', body: 'Krótki opis.' },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Dodaj kartę
                      </button>
                    </div>
                  </>
                )}

                {/* Links directory */}
                {selectedBlock.type === 'links' && (
                  <>
                    <div>
                      <label className={labelClass}>Nagłówek sekcji</label>
                      <input
                        type="text"
                        value={selectedBlock.text || ''}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { text: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-3">
                      <label className={labelClass}>Odnośniki</label>
                      {(selectedBlock.links || []).map((lnk: LinkDirectoryItem, idx) => (
                        <div
                          key={lnk.id}
                          className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-mono text-slate-400">
                              Link {idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateBlock(selectedBlock.id, {
                                  links: (selectedBlock.links || []).filter((l) => l.id !== lnk.id),
                                })
                              }
                              className="text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            placeholder="Nazwa strony"
                            value={lnk.label}
                            onChange={(e) => {
                              const next = [...(selectedBlock.links || [])];
                              next[idx] = { ...lnk, label: e.target.value };
                              onUpdateBlock(selectedBlock.id, { links: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs`}
                          />
                          <input
                            type="text"
                            placeholder="Adres (np. nordyk.web)"
                            value={lnk.url}
                            onChange={(e) => {
                              const next = [...(selectedBlock.links || [])];
                              next[idx] = { ...lnk, url: e.target.value };
                              onUpdateBlock(selectedBlock.id, { links: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs font-mono`}
                          />
                          <input
                            type="text"
                            placeholder="Krótki opis"
                            value={lnk.description}
                            onChange={(e) => {
                              const next = [...(selectedBlock.links || [])];
                              next[idx] = { ...lnk, description: e.target.value };
                              onUpdateBlock(selectedBlock.id, { links: next });
                            }}
                            className={`${inputClass} py-1.5 text-xs`}
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBlock(selectedBlock.id, {
                            links: [
                              ...(selectedBlock.links || []),
                              {
                                id: makeId('lnk'),
                                label: 'Nowy link',
                                url: 'kawa.web',
                                description: 'Opis strony.',
                              },
                            ],
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Dodaj link
                      </button>
                    </div>
                  </>
                )}

                {/* Divider */}
                {selectedBlock.type === 'divider' && (
                  <>
                    <div>
                      <label className={labelClass}>Wielkość odstępu</label>
                      <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                        {(
                          [
                            { id: 'compact', label: 'Mały' },
                            { id: 'normal', label: 'Średni' },
                            { id: 'large', label: 'Duży' },
                          ] as const
                        ).map((sp) => (
                          <button
                            key={sp.id}
                            type="button"
                            onClick={() => onUpdateBlock(selectedBlock.id, { spacing: sp.id })}
                            className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                              (selectedBlock.spacing || 'normal') === sp.id
                                ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {sp.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedBlock.showLine !== false}
                        onChange={(e) => onUpdateBlock(selectedBlock.id, { showLine: e.target.checked })}
                        className="rounded border-slate-300"
                      />
                      Pokaż cienką linię podziału
                    </label>
                  </>
                )}
              </div>
            )}
          </>
        )}

        {/* DESIGN TAB */}
        {activeTab === 'design' && (
          <div className="space-y-6">
            <div>
              <label className={labelClass}>Motyw strony</label>
              <div className="grid grid-cols-2 gap-2">
                {PAGE_THEME_LIST.map((t) => {
                  const active = site.theme.themeId === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        onUpdateSite({
                          theme: { ...site.theme, themeId: t.id as PageThemeId },
                        })
                      }
                      className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#2563EB] bg-white dark:bg-[#0D1117] ring-1 ring-[#2563EB]/30'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white/60 dark:bg-[#0D1117]/60'
                      }`}
                    >
                      <span
                        className="w-5 h-5 rounded-md border border-slate-300/70 shrink-0"
                        style={{ backgroundColor: t.swatch }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                        {t.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelClass}>Krój pisma</label>
              <div className="space-y-1.5">
                {FONT_PAIRS.map((fp) => {
                  const active = site.theme.fontPair === fp.id;
                  return (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() =>
                        onUpdateSite({
                          theme: { ...site.theme, fontPair: fp.id as FontPairId },
                        })
                      }
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#2563EB] bg-white dark:bg-[#0D1117] ring-1 ring-[#2563EB]/30'
                          : 'border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-[#0D1117]/60'
                      }`}
                    >
                      <span className={`${fp.headingClass} text-sm font-semibold text-slate-900 dark:text-slate-100`}>
                        {fp.name}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {fp.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelClass}>Szerokość treści</label>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800">
                {CONTENT_WIDTHS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() =>
                      onUpdateSite({
                        theme: { ...site.theme, width: w.id as ContentWidthId },
                      })
                    }
                    className={`py-1.5 rounded text-xs font-medium cursor-pointer ${
                      site.theme.width === w.id
                        ? 'bg-white dark:bg-[#0D1117] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {w.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={labelClass}>Kolor akcentu</label>
              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_PRESETS.map((preset) => {
                  const active = site.theme.accentColor.toLowerCase() === preset.value.toLowerCase();
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      title={preset.label}
                      onClick={() =>
                        onUpdateSite({
                          theme: { ...site.theme, accentColor: preset.value },
                        })
                      }
                      className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                        active ? 'scale-110 ring-2 ring-offset-2 ring-[#2563EB] border-white' : 'border-black/10'
                      }`}
                      style={{ backgroundColor: preset.value }}
                    />
                  );
                })}
                <input
                  type="color"
                  title="Własny kolor"
                  value={site.theme.accentColor}
                  onChange={(e) =>
                    onUpdateSite({
                      theme: { ...site.theme, accentColor: e.target.value },
                    })
                  }
                  className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                />
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Tytuł strony</label>
              <input
                type="text"
                value={site.title}
                onChange={(e) => onUpdateSite({ title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Adres w przeglądarce PageCraft</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={domainDraft}
                  onChange={(e) => {
                    setDomainDraft(e.target.value);
                    setDomainError('');
                  }}
                  className={`${inputClass} font-mono text-xs`}
                />
                <button
                  type="button"
                  onClick={handleApplyDomain}
                  disabled={!normalizedDomain || normalizedDomain === site.domain}
                  className="px-3 py-2 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-35 cursor-pointer whitespace-nowrap"
                >
                  Zmień
                </button>
              </div>
              {domainError && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{domainError}</p>}
            </div>

            <div>
              <label className={labelClass}>Krótki opis (widoczny w katalogu)</label>
              <textarea
                rows={3}
                value={site.description}
                onChange={(e) => onUpdateSite({ description: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Autor</label>
              <input
                type="text"
                value={site.author}
                onChange={(e) => onUpdateSite({ author: e.target.value })}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Kategoria w katalogu</label>
              <select
                value={site.category}
                onChange={(e) => onUpdateSite({ category: e.target.value as SiteCategory })}
                className={inputClass}
              >
                {SITE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                Udostępnianie i kopia zapasowa
              </p>
              <button
                type="button"
                onClick={onExportHtml}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <FileCode2 className="w-3.5 h-3.5" />
                Pobierz jako plik HTML
              </button>
              <button
                type="button"
                onClick={onExportJson}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Eksportuj projekt (.json)
              </button>
              <button
                type="button"
                onClick={onDuplicateSite}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1117] text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-[#2563EB] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplikuj stronę
              </button>
              <button
                type="button"
                onClick={onDeleteSite}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-rose-200 dark:border-rose-900/60 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Usuń tę stronę
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
