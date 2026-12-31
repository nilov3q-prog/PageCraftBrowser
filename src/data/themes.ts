import {
  BlockType,
  ContentWidthId,
  FontPairId,
  GalleryImage,
  PageThemeId,
  PageThemeTokens,
  SiteCategory,
} from '../types/web';

export const GALLERY_IMAGES: GalleryImage[] = [
  {
    id: 'coffee',
    label: 'Kawa przelewowa',
    src: '/src/assets/images/site_coffee_hero_1798730907477.jpg',
    category: 'Styl życia',
  },
  {
    id: 'nordyk',
    label: 'Pawilon leśny',
    src: '/src/assets/images/site_nordyk_arch_1798730907570.jpg',
    category: 'Architektura',
  },
  {
    id: 'desk',
    label: 'Biurko i notatnik',
    src: '/src/assets/images/site_type_desk_1798730908249.jpg',
    category: 'Redakcja',
  },
  {
    id: 'garden',
    label: 'Zielnik balkonowy',
    src: '/src/assets/images/site_garden_plants_1798730908538.jpg',
    category: 'Natura',
  },
  {
    id: 'vinyl',
    label: 'Gramofon i płyty',
    src: '/src/assets/images/site_vinyl_shelf_1798730908606.jpg',
    category: 'Muzyka',
  },
];

export const PAGE_THEMES: Record<PageThemeId, PageThemeTokens> = {
  paper: {
    id: 'paper',
    name: 'Papier',
    description: 'Ciepła biel i wyraźny grafit',
    bg: '#FAF9F6',
    surface: '#F1EFEA',
    text: '#1C1917',
    muted: '#57534E',
    border: '#E5E1D8',
    swatch: '#FAF9F6',
    isDark: false,
  },
  slate: {
    id: 'slate',
    name: 'Szkło i biel',
    description: 'Chłodna, minimalistyczna czystość',
    bg: '#FFFFFF',
    surface: '#F4F6F8',
    text: '#0F172A',
    muted: '#475569',
    border: '#E2E8F0',
    swatch: '#FFFFFF',
    isDark: false,
  },
  sage: {
    id: 'sage',
    name: 'Szałwia',
    description: 'Spokojny odcień roślinny',
    bg: '#F3F6F2',
    surface: '#E6ECE4',
    text: '#1B2A1E',
    muted: '#4B5E4F',
    border: '#D4DDD1',
    swatch: '#E6ECE4',
    isDark: false,
  },
  sand: {
    id: 'sand',
    name: 'Piaskowy',
    description: 'Redakcyjny pergamin',
    bg: '#F6F1E7',
    surface: '#ECE4D6',
    text: '#261E14',
    muted: '#665845',
    border: '#DDD2C0',
    swatch: '#ECE4D6',
    isDark: false,
  },
  ink: {
    id: 'ink',
    name: 'Nocny atrament',
    description: 'Ciemna elegancja do czytania',
    bg: '#10141B',
    surface: '#181E27',
    text: '#F1F5F9',
    muted: '#94A3B8',
    border: '#252E3B',
    swatch: '#10141B',
    isDark: true,
  },
  mono: {
    id: 'mono',
    name: 'Monochrom',
    description: 'Czarno-biały kontrast studyjny',
    bg: '#0A0A0A',
    surface: '#161616',
    text: '#FAFAFA',
    muted: '#A3A3A3',
    border: '#262626',
    swatch: '#0A0A0A',
    isDark: true,
  },
};

export const PAGE_THEME_LIST: PageThemeTokens[] = Object.values(PAGE_THEMES);

export const ACCENT_PRESETS = [
  { id: 'cobalt', label: 'Kobalt', value: '#2563EB' },
  { id: 'forest', label: 'Las', value: '#15803D' },
  { id: 'espresso', label: 'Espresso', value: '#9A3412' },
  { id: 'burgundy', label: 'Bordo', value: '#9F1239' },
  { id: 'graphite', label: 'Grafit', value: '#334155' },
  { id: 'ochre', label: 'Ochra', value: '#B45309' },
];

export const FONT_PAIRS: { id: FontPairId; name: string; description: string; headingClass: string; bodyClass: string }[] = [
  {
    id: 'sans',
    name: 'Nowoczesny Sans',
    description: 'Plus Jakarta Sans',
    headingClass: 'font-sans tracking-tight',
    bodyClass: 'font-sans',
  },
  {
    id: 'editorial',
    name: 'Redakcyjny Serif',
    description: 'Fraunces + Sans',
    headingClass: 'font-serif tracking-tight',
    bodyClass: 'font-sans',
  },
  {
    id: 'mono',
    name: 'Notatnik Mono',
    description: 'JetBrains Mono + Sans',
    headingClass: 'font-mono tracking-tight',
    bodyClass: 'font-sans',
  },
];

export const CONTENT_WIDTHS: { id: ContentWidthId; name: string; maxWidthClass: string }[] = [
  { id: 'narrow', name: 'Wąska', maxWidthClass: 'max-w-2xl' },
  { id: 'standard', name: 'Standardowa', maxWidthClass: 'max-w-4xl' },
  { id: 'wide', name: 'Szeroka', maxWidthClass: 'max-w-6xl' },
];

export const SITE_CATEGORIES: SiteCategory[] = [
  'Dzienniki i notatki',
  'Portfolio',
  'Magazyny',
  'Kolekcje',
  'Osobiste',
];

export const BLOCK_CATALOG: { type: BlockType; label: string; hint: string }[] = [
  { type: 'heading', label: 'Nagłówek', hint: 'Tytuł strony lub sekcji' },
  { type: 'paragraph', label: 'Tekst', hint: 'Akapit lub dłuższa notatka' },
  { type: 'image', label: 'Obraz', hint: 'Zdjęcie z podpisem' },
  { type: 'split', label: '2 kolumny', hint: 'Tekst obok zdjęcia' },
  { type: 'grid', label: 'Siatka kart', hint: 'Wyróżnione wpisy lub projekty' },
  { type: 'quote', label: 'Cytat', hint: 'Wyróżniona myśl lub motto' },
  { type: 'list', label: 'Lista', hint: 'Punkty, numery lub lista zadań' },
  { type: 'button', label: 'Przycisk', hint: 'Link do strony lub akcji' },
  { type: 'links', label: 'Katalog linków', hint: 'Polecane inne strony' },
  { type: 'divider', label: 'Odstęp / Linia', hint: 'Podział sekcji' },
];
