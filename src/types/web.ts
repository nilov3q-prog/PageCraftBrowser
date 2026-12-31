export type BlockType =
  | 'heading'
  | 'paragraph'
  | 'image'
  | 'split'
  | 'grid'
  | 'quote'
  | 'list'
  | 'button'
  | 'links'
  | 'divider';

export type PageThemeId = 'paper' | 'slate' | 'sage' | 'ink' | 'mono' | 'sand';
export type FontPairId = 'sans' | 'editorial' | 'mono';
export type ContentWidthId = 'narrow' | 'standard' | 'wide';
export type SiteCategory =
  | 'Dzienniki i notatki'
  | 'Portfolio'
  | 'Magazyny'
  | 'Kolekcje'
  | 'Osobiste';

export interface GridItem {
  id: string;
  title: string;
  body: string;
  meta?: string;
  link?: string;
}

export interface LinkDirectoryItem {
  id: string;
  label: string;
  url: string;
  description: string;
}

export interface WebBlock {
  id: string;
  type: BlockType;
  // Heading
  text?: string;
  subtitle?: string;
  level?: 'hero' | 'section' | 'sub';
  align?: 'left' | 'center';
  // Image / Split
  src?: string;
  alt?: string;
  caption?: string;
  aspect?: '16:9' | '4:3' | '3:2';
  splitDirection?: 'image-right' | 'image-left';
  ctaLabel?: string;
  ctaUrl?: string;
  // Grid
  columns?: 2 | 3;
  items?: GridItem[];
  // Quote
  author?: string;
  // List
  listStyle?: 'bullet' | 'numbered' | 'check';
  listItems?: string[];
  // Button
  buttonStyle?: 'primary' | 'outline';
  // Links directory
  links?: LinkDirectoryItem[];
  // Divider
  spacing?: 'compact' | 'normal' | 'large';
  showLine?: boolean;
}

export interface SiteThemeConfig {
  themeId: PageThemeId;
  fontPair: FontPairId;
  width: ContentWidthId;
  accentColor: string;
}

export interface WebSite {
  id: string;
  domain: string; // e.g. "kawa.web"
  title: string;
  description: string;
  author: string;
  category: SiteCategory;
  coverImage?: string;
  featured?: boolean;
  isBuiltIn?: boolean;
  updatedAt: string; // ISO string
  navLinks?: { label: string; url: string }[];
  theme: SiteThemeConfig;
  blocks: WebBlock[];
}

export interface BrowserTab {
  id: string;
  address: string;
  history: string[];
  historyIndex: number;
}

export interface HistoryEntry {
  id: string;
  address: string;
  title: string;
  visitedAt: string;
}

export interface GalleryImage {
  id: string;
  label: string;
  src: string;
  category: string;
}

export interface SiteTemplate {
  id: string;
  name: string;
  description: string;
  category: SiteCategory;
  theme: SiteThemeConfig;
  blocks: WebBlock[];
}

export interface PageThemeTokens {
  id: PageThemeId;
  name: string;
  description: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
  swatch: string;
  isDark: boolean;
}
