import { ArrowUpRight, Check } from 'lucide-react';
import { PageThemeTokens, SiteThemeConfig, WebBlock } from '../types/web';
import { FONT_PAIRS } from '../data/themes';
import { SmartImage } from './SmartImage';

interface BlockRendererProps {
  block: WebBlock;
  theme: PageThemeTokens;
  siteTheme: SiteThemeConfig;
  isEditing?: boolean;
  onNavigate: (url: string) => void;
}

export function BlockRenderer({
  block,
  theme,
  siteTheme,
  isEditing = false,
  onNavigate,
}: BlockRendererProps) {
  const fontPair = FONT_PAIRS.find((f) => f.id === siteTheme.fontPair) || FONT_PAIRS[0];
  const headingClass = fontPair.headingClass;
  const accent = siteTheme.accentColor || '#2563EB';

  const handleLinkClick = (url?: string) => {
    if (!url || isEditing) return;
    onNavigate(url);
  };

  switch (block.type) {
    case 'heading': {
      const alignClass = block.align === 'center' ? 'text-center mx-auto' : 'text-left';
      if (block.level === 'hero') {
        return (
          <div className={`max-w-3xl ${alignClass}`}>
            <h1
              className={`${headingClass} text-[clamp(2rem,3.8vw,3.15rem)] font-bold leading-[1.1]`}
              style={{ color: theme.text }}
            >
              {block.text || 'Nagłówek strony'}
            </h1>
            {block.subtitle && (
              <p
                className="mt-4 text-[17px] leading-[1.65] max-w-[62ch]"
                style={{ color: theme.muted, marginInline: block.align === 'center' ? 'auto' : undefined }}
              >
                {block.subtitle}
              </p>
            )}
          </div>
        );
      }
      if (block.level === 'sub') {
        return (
          <div className={alignClass}>
            <h3
              className={`${headingClass} text-xl font-semibold leading-snug`}
              style={{ color: theme.text }}
            >
              {block.text || 'Podtytuł'}
            </h3>
            {block.subtitle && (
              <p className="mt-1.5 text-[15px] leading-relaxed" style={{ color: theme.muted }}>
                {block.subtitle}
              </p>
            )}
          </div>
        );
      }
      return (
        <div className={alignClass}>
          <h2
            className={`${headingClass} text-2xl sm:text-3xl font-semibold leading-tight`}
            style={{ color: theme.text }}
          >
            {block.text || 'Nagłówek sekcji'}
          </h2>
          {block.subtitle && (
            <p
              className="mt-2.5 text-[15.5px] leading-relaxed max-w-[65ch]"
              style={{ color: theme.muted, marginInline: block.align === 'center' ? 'auto' : undefined }}
            >
              {block.subtitle}
            </p>
          )}
        </div>
      );
    }

    case 'paragraph':
      return (
        <p
          className={`text-[16px] leading-[1.75] max-w-[70ch] whitespace-pre-wrap ${
            block.align === 'center' ? 'text-center mx-auto' : ''
          }`}
          style={{ color: theme.text }}
        >
          {block.text || 'Treść akapitu...'}
        </p>
      );

    case 'image': {
      const aspectClass =
        block.aspect === '4:3'
          ? 'aspect-[4/3]'
          : block.aspect === '3:2'
            ? 'aspect-[3/2]'
            : 'aspect-[16/9]';
      return (
        <figure className="w-full">
          <div
            className="rounded-xl overflow-hidden border"
            style={{ borderColor: theme.border }}
          >
            <SmartImage
              src={block.src}
              alt={block.alt || block.caption || 'Zdjęcie'}
              aspectClass={aspectClass}
              fallbackTitle={block.alt || 'Zdjęcie'}
            />
          </div>
          {block.caption && (
            <figcaption className="mt-2.5 text-[13px] leading-normal" style={{ color: theme.muted }}>
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case 'split': {
      const isLeft = block.splitDirection === 'image-left';
      return (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className={`md:col-span-5 space-y-4 ${isLeft ? 'md:order-2' : 'md:order-1'}`}>
            <h2
              className={`${headingClass} text-2xl sm:text-3xl font-semibold leading-tight`}
              style={{ color: theme.text }}
            >
              {block.text || 'Sekcja dwukolumnowa'}
            </h2>
            {block.subtitle && (
              <p className="text-[15.5px] leading-[1.68]" style={{ color: theme.muted }}>
                {block.subtitle}
              </p>
            )}
            {block.ctaLabel && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleLinkClick(block.ctaUrl)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                  style={{ backgroundColor: accent }}
                >
                  <span>{block.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          <div
            className={`md:col-span-7 rounded-xl overflow-hidden border ${
              isLeft ? 'md:order-1' : 'md:order-2'
            }`}
            style={{ borderColor: theme.border }}
          >
            <SmartImage
              src={block.src}
              alt={block.alt || block.text || 'Zdjęcie'}
              aspectClass="aspect-[16/10]"
              fallbackTitle={block.text}
            />
          </div>
        </div>
      );
    }

    case 'grid': {
      const cols = block.columns === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3';
      const items = block.items || [];
      return (
        <div className={`grid grid-cols-1 ${cols} gap-4`}>
          {items.map((item) => {
            const clickable = Boolean(item.link) && !isEditing;
            return (
              <div
                key={item.id}
                onClick={clickable ? () => handleLinkClick(item.link) : undefined}
                role={clickable ? 'button' : undefined}
                tabIndex={clickable ? 0 : undefined}
                onKeyDown={
                  clickable
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleLinkClick(item.link);
                        }
                      }
                    : undefined
                }
                className={`p-5 rounded-xl border transition-colors ${
                  clickable ? 'cursor-pointer hover:opacity-90' : ''
                }`}
                style={{
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                }}
              >
                {item.meta && (
                  <div
                    className="text-xs font-mono tabular-nums mb-2"
                    style={{ color: theme.muted }}
                  >
                    {item.meta}
                  </div>
                )}
                <h3
                  className={`${headingClass} text-lg font-semibold leading-snug mb-1.5`}
                  style={{ color: theme.text }}
                >
                  {item.title}
                </h3>
                <p className="text-[14px] leading-relaxed" style={{ color: theme.muted }}>
                  {item.body}
                </p>
                {item.link && (
                  <div
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium"
                    style={{ color: accent }}
                  >
                    <span className="font-mono">{item.link}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }

    case 'quote':
      return (
        <blockquote
          className="p-6 sm:p-8 rounded-xl border"
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
          }}
        >
          <p
            className={`${headingClass} text-xl sm:text-2xl leading-[1.4] italic`}
            style={{ color: theme.text }}
          >
            „{block.text || 'Cytat...'}”
          </p>
          {block.author && (
            <footer className="mt-4 text-sm" style={{ color: theme.muted }}>
              — {block.author}
            </footer>
          )}
        </blockquote>
      );

    case 'list': {
      const items = block.listItems || [];
      return (
        <div className="space-y-3 max-w-[68ch]">
          {block.text && (
            <h3
              className={`${headingClass} text-lg font-semibold`}
              style={{ color: theme.text }}
            >
              {block.text}
            </h3>
          )}
          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-[15.5px] leading-relaxed" style={{ color: theme.text }}>
                {block.listStyle === 'numbered' ? (
                  <span
                    className="font-mono tabular-nums text-xs font-medium mt-1 shrink-0 w-5"
                    style={{ color: accent }}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                ) : block.listStyle === 'check' ? (
                  <Check
                    className="w-4 h-4 mt-1 shrink-0"
                    style={{ color: accent }}
                    strokeWidth={2.2}
                  />
                ) : (
                  <span
                    className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                )}
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case 'button': {
      const isOutline = block.buttonStyle === 'outline';
      return (
        <div className={block.align === 'center' ? 'text-center' : 'text-left'}>
          <button
            type="button"
            onClick={() => handleLinkClick(block.ctaUrl)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
            style={
              isOutline
                ? {
                    border: `1px solid ${accent}`,
                    color: accent,
                    backgroundColor: 'transparent',
                  }
                : {
                    backgroundColor: accent,
                    color: '#FFFFFF',
                  }
            }
          >
            <span>{block.ctaLabel || 'Przejdź'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      );
    }

    case 'links': {
      const links = block.links || [];
      return (
        <div className="space-y-3">
          {block.text && (
            <h3
              className={`${headingClass} text-lg font-semibold`}
              style={{ color: theme.text }}
            >
              {block.text}
            </h3>
          )}
          <div className="border-t" style={{ borderColor: theme.border }}>
            {links.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.url)}
                className="w-full text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-4 border-b transition-opacity hover:opacity-80 cursor-pointer group"
                style={{ borderColor: theme.border }}
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[15.5px]" style={{ color: theme.text }}>
                    {item.label}
                  </div>
                  {item.description && (
                    <div className="text-sm mt-0.5 line-clamp-2" style={{ color: theme.muted }}>
                      {item.description}
                    </div>
                  )}
                </div>
                <span
                  className="inline-flex items-center gap-1 text-xs font-mono shrink-0"
                  style={{ color: accent }}
                >
                  <span>{item.url}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    case 'divider': {
      const pad =
        block.spacing === 'compact'
          ? 'py-2'
          : block.spacing === 'large'
            ? 'py-10'
            : 'py-5';
      return (
        <div className={pad}>
          {block.showLine !== false && (
            <hr className="border-0 border-t" style={{ borderColor: theme.border }} />
          )}
        </div>
      );
    }
  }
}
