import { HistoryEntry, WebBlock, WebSite } from '../types/web';
import { PAGE_THEMES } from '../data/themes';
import { STARTER_SITES } from '../data/starterSites';

const STORAGE_KEYS = {
  sites: 'pagecraft_sites_v1',
  bookmarks: 'pagecraft_bookmarks_v1',
  history: 'pagecraft_history_v1',
  darkMode: 'pagecraft_dark_mode_v1',
};

const LEGACY_KEYS = {
  sites: 'atlas_web_sites_v1',
  bookmarks: 'atlas_web_bookmarks_v1',
  history: 'atlas_web_history_v1',
  darkMode: 'atlas_web_dark_mode_v1',
};

export const HOME_ADDRESS = 'pagecraft://katalog';
export const MY_SITES_ADDRESS = 'pagecraft://moje-strony';
export const HISTORY_ADDRESS = 'pagecraft://historia';
export const INSTALL_ADDRESS = 'pagecraft://pobierz';

export function loadSites(): WebSite[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.sites) || localStorage.getItem(LEGACY_KEYS.sites);
    if (!raw) return STARTER_SITES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return STARTER_SITES;
    return parsed as WebSite[];
  } catch {
    return STARTER_SITES;
  }
}

export function saveSites(sites: WebSite[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.sites, JSON.stringify(sites));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadBookmarks(): string[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.bookmarks) || localStorage.getItem(LEGACY_KEYS.bookmarks);
    if (!raw) return ['szkicownik.web', 'kawa.web', 'nordyk.web', 'zielnik.web'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return ['szkicownik.web', 'kawa.web', 'nordyk.web'];
  }
}

export function saveBookmarks(bookmarks: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
  } catch {
    // ignore
  }
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.history) || localStorage.getItem(LEGACY_KEYS.history);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history.slice(0, 80)));
  } catch {
    // ignore
  }
}

export function loadDarkMode(): boolean {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEYS.darkMode) ?? localStorage.getItem(LEGACY_KEYS.darkMode);
    if (raw === null) return false;
    return raw === 'true';
  } catch {
    return false;
  }
}

export function saveDarkMode(dark: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.darkMode, String(dark));
  } catch {
    // ignore
  }
}

export function isExternalUrl(address: string): boolean {
  return address.startsWith('http://') || address.startsWith('https://');
}

export function getDisplayHost(address: string): string {
  if (!isExternalUrl(address)) return address;
  try {
    return new URL(address).hostname.replace(/^www\./, '');
  } catch {
    return address;
  }
}

export function normalizeAddress(input: string): string {
  const raw = input.trim();
  const trimmed = raw.toLowerCase();
  if (!trimmed) return HOME_ADDRESS;
  if (trimmed.startsWith('pagecraft://')) return trimmed;
  if (trimmed.startsWith('atlas://')) {
    return trimmed.replace(/^atlas:\/\//, 'pagecraft://');
  }
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return raw;
  }
  // Search query with spaces -> DuckDuckGo search URL
  if (raw.includes(' ')) {
    return `https://duckduckgo.com/?q=${encodeURIComponent(raw)}`;
  }
  const cleaned = trimmed.replace(/^\/+/, '');
  if (cleaned === 'katalog' || cleaned === 'home' || cleaned === 'start') {
    return HOME_ADDRESS;
  }
  if (cleaned === 'moje-strony' || cleaned === 'moje') {
    return MY_SITES_ADDRESS;
  }
  if (cleaned === 'historia' || cleaned === 'history') {
    return HISTORY_ADDRESS;
  }
  if (cleaned === 'pobierz' || cleaned === 'instaluj' || cleaned === 'app' || cleaned === 'aplikacja') {
    return INSTALL_ADDRESS;
  }
  // PageCraft .web domains stay local
  if (cleaned.endsWith('.web')) {
    return cleaned.replace(/^www\./, '');
  }
  // Regular internet domains (e.g. wikipedia.org, onet.pl, example.com/page)
  if (cleaned.includes('.')) {
    return `https://${raw.replace(/^\/+/, '')}`;
  }
  return `${cleaned}.web`;
}

export function slugifyDomain(input: string): string {
  const map: Record<string, string> = {
    ą: 'a',
    ć: 'c',
    ę: 'e',
    ł: 'l',
    ń: 'n',
    ó: 'o',
    ś: 's',
    ź: 'z',
    ż: 'z',
  };
  const base = input
    .toLowerCase()
    .replace(/\.web$/, '')
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return base ? `${base}.web` : '';
}

export function isValidDomain(domain: string): boolean {
  return /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]?\.web$/.test(domain);
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pl-PL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export function formatTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderBlockToHtml(block: WebBlock, accent: string, surface: string, border: string, muted: string): string {
  switch (block.type) {
    case 'heading': {
      const align = block.align === 'center' ? 'text-align:center;' : '';
      const tag = block.level === 'hero' ? 'h1' : block.level === 'sub' ? 'h3' : 'h2';
      const size = block.level === 'hero' ? 'font-size:clamp(2rem,4vw,3.1rem);line-height:1.12;' : block.level === 'sub' ? 'font-size:1.25rem;line-height:1.3;' : 'font-size:1.85rem;line-height:1.2;';
      const sub = block.subtitle ? `<p style="margin-top:0.85rem;color:${muted};font-size:1.05rem;line-height:1.6;">${escapeHtml(block.subtitle)}</p>` : '';
      return `<div style="${align}margin:1.75rem 0 1rem;"><${tag} class="heading" style="${size}margin:0;font-weight:700;">${escapeHtml(block.text || '')}</${tag}>${sub}</div>`;
    }
    case 'paragraph':
      return `<p style="font-size:1rem;line-height:1.75;margin:1rem 0;white-space:pre-wrap;">${escapeHtml(block.text || '')}</p>`;
    case 'image':
      if (!block.src) return '';
      return `<figure style="margin:1.75rem 0;"><img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || '')}" style="width:100%;border-radius:12px;display:block;object-fit:cover;max-height:520px;" />${block.caption ? `<figcaption style="margin-top:0.6rem;font-size:0.85rem;color:${muted};">${escapeHtml(block.caption)}</figcaption>` : ''}</figure>`;
    case 'split':
      return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:2rem;align-items:center;margin:2rem 0;"><div><h2 class="heading" style="font-size:2rem;line-height:1.15;margin:0 0 0.75rem;">${escapeHtml(block.text || '')}</h2><p style="color:${muted};line-height:1.65;margin:0 0 1.25rem;">${escapeHtml(block.subtitle || '')}</p>${block.ctaLabel ? `<a href="${escapeHtml(block.ctaUrl || '#')}" style="display:inline-block;padding:0.6rem 1.2rem;border-radius:8px;background:${accent};color:#fff;text-decoration:none;font-size:0.9rem;font-weight:600;">${escapeHtml(block.ctaLabel)}</a>` : ''}</div>${block.src ? `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt || '')}" style="width:100%;border-radius:12px;object-fit:cover;" />` : ''}</div>`;
    case 'grid': {
      const cols = block.columns === 2 ? 2 : 3;
      const items = (block.items || [])
        .map(
          (item) => `<div style="padding:1.25rem;border:1px solid ${border};border-radius:12px;background:${surface};">${item.meta ? `<div style="font-size:0.78rem;color:${muted};margin-bottom:0.4rem;">${escapeHtml(item.meta)}</div>` : ''}<h3 class="heading" style="font-size:1.1rem;margin:0 0 0.4rem;">${escapeHtml(item.title)}</h3><p style="margin:0;font-size:0.92rem;color:${muted};line-height:1.55;">${escapeHtml(item.body)}</p></div>`
        )
        .join('');
      return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(${cols === 2 ? 280 : 210}px,1fr));gap:1rem;margin:1.75rem 0;">${items}</div>`;
    }
    case 'quote':
      return `<blockquote style="margin:2rem 0;padding:1.5rem 1.75rem;border:1px solid ${border};border-radius:12px;background:${surface};"><p class="heading" style="font-size:1.3rem;line-height:1.45;margin:0;font-style:italic;">„${escapeHtml(block.text || '')}”</p>${block.author ? `<footer style="margin-top:0.75rem;font-size:0.85rem;color:${muted};">— ${escapeHtml(block.author)}</footer>` : ''}</blockquote>`;
    case 'list': {
      const tag = block.listStyle === 'numbered' ? 'ol' : 'ul';
      const items = (block.listItems || []).map((li) => `<li style="margin:0.4rem 0;line-height:1.6;">${escapeHtml(li)}</li>`).join('');
      return `<div style="margin:1.5rem 0;">${block.text ? `<h3 class="heading" style="font-size:1.15rem;margin:0 0 0.6rem;">${escapeHtml(block.text)}</h3>` : ''}<${tag} style="padding-left:1.35rem;margin:0;">${items}</${tag}></div>`;
    }
    case 'button':
      return `<div style="margin:1.5rem 0;text-align:${block.align === 'center' ? 'center' : 'left'};"><a href="${escapeHtml(block.ctaUrl || '#')}" style="display:inline-block;padding:0.65rem 1.35rem;border-radius:8px;${block.buttonStyle === 'outline' ? `border:1px solid ${accent};color:${accent};` : `background:${accent};color:#fff;`}text-decoration:none;font-size:0.9rem;font-weight:600;">${escapeHtml(block.ctaLabel || 'Przejdź')}</a></div>`;
    case 'links': {
      const rows = (block.links || [])
        .map(
          (l) => `<a href="${escapeHtml(l.url)}" style="display:flex;justify-content:space-between;gap:1rem;padding:0.95rem 0;border-bottom:1px solid ${border};text-decoration:none;color:inherit;"><div><div style="font-weight:600;">${escapeHtml(l.label)}</div><div style="font-size:0.88rem;color:${muted};margin-top:0.15rem;">${escapeHtml(l.description)}</div></div><span style="font-size:0.82rem;color:${accent};white-space:nowrap;">${escapeHtml(l.url)}</span></a>`
        )
        .join('');
      return `<div style="margin:1.75rem 0;">${block.text ? `<h3 class="heading" style="font-size:1.15rem;margin:0 0 0.6rem;">${escapeHtml(block.text)}</h3>` : ''}<div style="border-top:1px solid ${border};">${rows}</div></div>`;
    }
    case 'divider':
      return `<div style="margin:${block.spacing === 'compact' ? '1.25rem' : block.spacing === 'large' ? '3.5rem' : '2.25rem'} 0;">${block.showLine ? `<hr style="border:none;border-top:1px solid ${border};" />` : ''}</div>`;
  }
}

export function exportSiteToHtml(site: WebSite): string {
  const theme = PAGE_THEMES[site.theme.themeId] || PAGE_THEMES.paper;
  const maxWidth =
    site.theme.width === 'narrow' ? '680px' : site.theme.width === 'wide' ? '1120px' : '880px';
  const headingFont =
    site.theme.fontPair === 'editorial'
      ? "'Fraunces', Georgia, serif"
      : site.theme.fontPair === 'mono'
        ? "'JetBrains Mono', monospace"
        : "'Plus Jakarta Sans', system-ui, sans-serif";
  const body = site.blocks
    .map((b) => renderBlockToHtml(b, site.theme.accentColor, theme.surface, theme.border, theme.muted))
    .join('\n');

  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(site.title)}</title>
  <meta name="description" content="${escapeHtml(site.description)}" />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    body { margin:0; background:${theme.bg}; color:${theme.text}; font-family:'Plus Jakarta Sans', system-ui, sans-serif; }
    .heading { font-family:${headingFont}; }
    .wrap { max-width:${maxWidth}; margin:0 auto; padding:2.5rem 1.5rem 4rem; }
    header { display:flex; justify-content:space-between; align-items:center; padding-bottom:1.5rem; margin-bottom:2rem; border-bottom:1px solid ${theme.border}; }
    footer { margin-top:4rem; padding-top:1.5rem; border-top:1px solid ${theme.border}; font-size:0.85rem; color:${theme.muted}; display:flex; justify-content:space-between; gap:1rem; flex-wrap:wrap; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <strong class="heading">${escapeHtml(site.title)}</strong>
      <span style="font-size:0.82rem;color:${theme.muted};">${escapeHtml(site.domain)}</span>
    </header>
    <main>${body}</main>
    <footer>
      <span>${escapeHtml(site.author)} · ${escapeHtml(site.domain)}</span>
      <span>Utworzone w PageCraft</span>
    </footer>
  </div>
</body>
</html>`;
}

export function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
