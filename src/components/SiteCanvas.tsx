import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import { BlockType, WebSite } from '../types/web';
import {
  BLOCK_CATALOG,
  CONTENT_WIDTHS,
  FONT_PAIRS,
  PAGE_THEMES,
} from '../data/themes';
import { BlockRenderer } from './BlockRenderer';
import { formatShortDate } from '../utils/storage';

interface SiteCanvasProps {
  site: WebSite;
  isEditing: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onMoveBlock: (blockId: string, dir: 'up' | 'down') => void;
  onDuplicateBlock: (blockId: string) => void;
  onDeleteBlock: (blockId: string) => void;
  onAddBlock: (type: BlockType, afterIndex?: number) => void;
  onNavigate: (url: string) => void;
}

export function SiteCanvas({
  site,
  isEditing,
  selectedBlockId,
  onSelectBlock,
  onMoveBlock,
  onDuplicateBlock,
  onDeleteBlock,
  onAddBlock,
  onNavigate,
}: SiteCanvasProps) {
  const [showAddMenu, setShowAddMenu] = useState(false);

  const theme = PAGE_THEMES[site.theme.themeId] || PAGE_THEMES.paper;
  const fontPair = FONT_PAIRS.find((f) => f.id === site.theme.fontPair) || FONT_PAIRS[0];
  const width = CONTENT_WIDTHS.find((w) => w.id === site.theme.width) || CONTENT_WIDTHS[1];

  return (
    <div
      className="min-h-full w-full transition-colors duration-200"
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
      }}
      onClick={(e) => {
        if (isEditing && e.target === e.currentTarget) {
          onSelectBlock(null);
        }
      }}
    >
      <div className={`${width.maxWidthClass} mx-auto px-5 sm:px-8 py-8 sm:py-12`}>
        {/* Site header */}
        <header
          className="flex items-center justify-between gap-6 pb-5 mb-10 border-b"
          style={{ borderColor: theme.border }}
        >
          <button
            type="button"
            onClick={() => !isEditing && onNavigate(site.domain)}
            className={`${fontPair.headingClass} text-lg font-bold whitespace-nowrap shrink-0 cursor-pointer`}
            style={{ color: theme.text }}
          >
            {site.title}
          </button>

          <nav className="flex items-center gap-5 overflow-x-auto">
            {(site.navLinks && site.navLinks.length > 0
              ? site.navLinks
              : [{ label: 'Katalog', url: 'pagecraft://katalog' }]
            ).map((link, i) => (
              <button
                key={`${link.url}-${i}`}
                type="button"
                onClick={() => !isEditing && onNavigate(link.url)}
                className="text-sm font-medium whitespace-nowrap shrink-0 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
                style={{ color: theme.text }}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </header>

        {/* Page body */}
        <main className="space-y-8">
          {site.blocks.length === 0 ? (
            <div
              className="py-16 px-6 text-center rounded-xl border border-dashed"
              style={{ borderColor: theme.border, color: theme.muted }}
            >
              <p className="text-base font-medium mb-1" style={{ color: theme.text }}>
                Ta strona jest jeszcze pusta
              </p>
              <p className="text-sm mb-5">
                Dodaj pierwszy blok poniżej — nagłówek, akapit, zdjęcie albo siatkę kart.
              </p>
              {isEditing && (
                <button
                  type="button"
                  onClick={() => onAddBlock('heading')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white cursor-pointer"
                  style={{ backgroundColor: site.theme.accentColor }}
                >
                  <Plus className="w-4 h-4" />
                  Dodaj nagłówek
                </button>
              )}
            </div>
          ) : (
            site.blocks.map((block, index) => {
              const isSelected = isEditing && selectedBlockId === block.id;
              if (!isEditing) {
                return (
                  <div key={block.id}>
                    <BlockRenderer
                      block={block}
                      theme={theme}
                      siteTheme={site.theme}
                      onNavigate={onNavigate}
                    />
                  </div>
                );
              }

              return (
                <div
                  key={block.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectBlock(block.id);
                  }}
                  className={`group relative rounded-xl transition-all cursor-pointer ${
                    isSelected
                      ? 'p-4 -mx-4 ring-1 ring-[#2563EB] bg-[#2563EB]/[0.03]'
                      : 'p-4 -mx-4 hover:ring-1 hover:ring-slate-400/40'
                  }`}
                >
                  {/* Floating compact block controls */}
                  <div
                    className={`absolute -top-3 right-3 z-10 flex items-center gap-0.5 px-1 py-0.5 rounded-lg bg-white dark:bg-[#161B22] border border-slate-200 dark:border-slate-700 shadow-sm transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      title="Przesuń wyżej"
                      disabled={index === 0}
                      onClick={() => onMoveBlock(block.id, 'up')}
                      className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Przesuń niżej"
                      disabled={index === site.blocks.length - 1}
                      onClick={() => onMoveBlock(block.id, 'down')}
                      className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Duplikuj blok"
                      onClick={() => onDuplicateBlock(block.id)}
                      className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Usuń blok"
                      onClick={() => onDeleteBlock(block.id)}
                      className="p-1.5 rounded text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <BlockRenderer
                    block={block}
                    theme={theme}
                    siteTheme={site.theme}
                    isEditing
                    onNavigate={onNavigate}
                  />
                </div>
              );
            })
          )}

          {/* Add block bar in editing mode */}
          {isEditing && (
            <div className="pt-6 border-t" style={{ borderColor: theme.border }}>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <span className="text-sm font-medium" style={{ color: theme.muted }}>
                  Dodaj nowy blok do strony
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddMenu((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer"
                  style={{
                    borderColor: theme.border,
                    color: theme.text,
                    backgroundColor: theme.surface,
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {showAddMenu ? 'Zwiń listę bloków' : 'Wszystkie bloki'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {(showAddMenu ? BLOCK_CATALOG : BLOCK_CATALOG.slice(0, 5)).map((entry) => (
                  <button
                    key={entry.type}
                    type="button"
                    onClick={() => {
                      onAddBlock(entry.type);
                      setShowAddMenu(false);
                    }}
                    className="flex flex-col items-start gap-0.5 px-3 py-2.5 rounded-lg border text-left transition-colors hover:border-[#2563EB] cursor-pointer"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: theme.surface,
                    }}
                  >
                    <span className="text-xs font-semibold" style={{ color: theme.text }}>
                      + {entry.label}
                    </span>
                    <span className="text-[11px] line-clamp-1" style={{ color: theme.muted }}>
                      {entry.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* Site footer */}
        <footer
          className="mt-16 pt-6 border-t flex flex-wrap items-center justify-between gap-4 text-xs"
          style={{ borderColor: theme.border, color: theme.muted }}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span>{site.author}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{site.domain}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatShortDate(site.updatedAt)}</span>
          </div>
          <button
            type="button"
            onClick={() => !isEditing && onNavigate('pagecraft://katalog')}
            className="hover:opacity-100 opacity-80 transition-opacity cursor-pointer"
          >
            Opublikowano w PageCraft
          </button>
        </footer>
      </div>
    </div>
  );
}
