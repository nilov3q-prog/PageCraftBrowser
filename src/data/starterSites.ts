import { BlockType, SiteTemplate, WebBlock, WebSite } from '../types/web';
import { GALLERY_IMAGES } from './themes';

export function makeId(prefix = 'blk'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultBlock(type: BlockType): WebBlock {
  const id = makeId('blk');
  switch (type) {
    case 'heading':
      return {
        id,
        type: 'heading',
        level: 'section',
        align: 'left',
        text: 'Nowy nagłówek sekcji',
        subtitle: 'Krótki opis wprowadzający do tej części strony.',
      };
    case 'paragraph':
      return {
        id,
        type: 'paragraph',
        align: 'left',
        text: 'Zacznij pisać treść swojej strony. Możesz dzielić myśl na krótkie akapity, dodawać zdjęcia albo linkować do innych witryn w przeglądarce PageCraft.',
      };
    case 'image':
      return {
        id,
        type: 'image',
        src: GALLERY_IMAGES[2].src,
        alt: 'Minimalistyczne biurko z otwartym notatnikiem',
        caption: 'Podpis pod zdjęciem — kliknij blok, aby podmienić obraz lub opis.',
        aspect: '16:9',
      };
    case 'split':
      return {
        id,
        type: 'split',
        splitDirection: 'image-right',
        text: 'Sekcja dwukolumnowa',
        subtitle: 'Świetnie sprawdza się jako wprowadzenie do projektu, krótkie bio autora lub prezentacja idei obok zdjęcia.',
        src: GALLERY_IMAGES[1].src,
        alt: 'Nowoczesny pawilon w lesie',
        ctaLabel: 'Przejdź dalej',
        ctaUrl: 'pagecraft://katalog',
      };
    case 'grid':
      return {
        id,
        type: 'grid',
        columns: 3,
        items: [
          {
            id: makeId('itm'),
            meta: '01',
            title: 'Pierwszy punkt',
            body: 'Zwięzły opis idei, projektu lub notatki z katalogu.',
            link: '',
          },
          {
            id: makeId('itm'),
            meta: '02',
            title: 'Drugi punkt',
            body: 'Możesz dodać link do innej strony, np. kawa.web.',
            link: 'kawa.web',
          },
          {
            id: makeId('itm'),
            meta: '03',
            title: 'Trzeci punkt',
            body: 'Edytuj karty lub dodawaj kolejne w panelu po prawej.',
            link: '',
          },
        ],
      };
    case 'quote':
      return {
        id,
        type: 'quote',
        text: 'Najlepsze strony w sieci to te, które powstają bez pośpiechu i zostają z nami na lata.',
        author: 'Notatki z PageCraft',
      };
    case 'list':
      return {
        id,
        type: 'list',
        text: 'Lista najważniejszych rzeczy',
        listStyle: 'bullet',
        listItems: [
          'Pierwszy wpis do rozwinięcia',
          'Drugi pomysł lub link do sprawdzenia',
          'Trzecia notatka na koniec dnia',
        ],
      };
    case 'button':
      return {
        id,
        type: 'button',
        align: 'left',
        buttonStyle: 'primary',
        ctaLabel: 'Otwórz katalog PageCraft',
        ctaUrl: 'pagecraft://katalog',
      };
    case 'links':
      return {
        id,
        type: 'links',
        text: 'Polecane strony w sieci',
        links: [
          {
            id: makeId('lnk'),
            label: 'Szkicownik Typograficzny',
            url: 'szkicownik.web',
            description: 'Esej o powrocie prostych, niezależnych stron WWW.',
          },
          {
            id: makeId('lnk'),
            label: 'Studio Nordyk',
            url: 'nordyk.web',
            description: 'Minimalistyczna architektura i fotografia światła.',
          },
        ],
      };
    case 'divider':
      return {
        id,
        type: 'divider',
        spacing: 'normal',
        showLine: true,
      };
  }
}

export const STARTER_SITES: WebSite[] = [
  {
    id: 'site_szkicownik',
    domain: 'szkicownik.web',
    title: 'Szkicownik Typograficzny',
    description: 'Manifest spokojnego internetu: dlaczego osobiste strony WWW wracają do łask i jak je budować z umiarem.',
    author: 'Marek Zieliński',
    category: 'Magazyny',
    coverImage: GALLERY_IMAGES[2].src,
    featured: true,
    isBuiltIn: true,
    updatedAt: '2026-12-28T10:20:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Palarnia', url: 'kawa.web' },
      { label: 'Studio', url: 'nordyk.web' },
    ],
    theme: {
      themeId: 'paper',
      fontPair: 'editorial',
      width: 'standard',
      accentColor: '#9A3412',
    },
    blocks: [
      {
        id: 'sz_1',
        type: 'heading',
        level: 'hero',
        align: 'left',
        text: 'Internet może znów być mały, spokojny i należeć do ludzi.',
        subtitle: 'Krótki szkic o tym, dlaczego własna strona WWW wygrywa z nieskończonym przewijaniem i jak wystarczy kilka prostych bloków, by stworzyć miejsce w sieci.',
      },
      {
        id: 'sz_2',
        type: 'image',
        src: GALLERY_IMAGES[2].src,
        alt: 'Otwarty notatnik na jasnym biurku z piórem',
        caption: 'Strona internetowa jako zeszyt, który możesz poprawiać i uzupełniać we własnym tempie.',
        aspect: '16:9',
      },
      {
        id: 'sz_3',
        type: 'paragraph',
        text: 'Przez lata oddaliśmy pisanie, publikowanie i archiwizowanie myśli kilku zamkniętym platformom. Każdy wpis musi dziś konkurować o uwagę z tysiącem podobnych, a po tygodniu znika pod kolejną falą aktualności. Tymczasem prosta strona — nawet taka złożona z nagłówka, dwóch zdjęć i listy linków — zostaje w jednym miejscu tak długo, jak chcesz.',
      },
      {
        id: 'sz_4',
        type: 'quote',
        text: 'Gdy przeglądarka pozwala równie łatwo czytać i tworzyć, sieć znów przypomina otwarte miasto, a nie galerię handlową.',
        author: 'Szkicownik Typograficzny, numer 04',
      },
      {
        id: 'sz_5',
        type: 'grid',
        columns: 3,
        items: [
          {
            id: 'sz_g1',
            meta: '01',
            title: 'Jedna treść, jeden adres',
            body: 'Bez algorytmu decydującego, kto zobaczy Twoją pracę i w jakiej kolejności.',
          },
          {
            id: 'sz_g2',
            meta: '02',
            title: 'Prostota ponad efektami',
            body: 'Czytelna typografia, światło i dobre proporcje zawsze się obronią.',
          },
          {
            id: 'sz_g3',
            meta: '03',
            title: 'Połączenia między ludźmi',
            body: 'Polecaj inne ciekawe strony zwykłym linkiem zamiast liczników polubień.',
          },
        ],
      },
      {
        id: 'sz_6',
        type: 'divider',
        spacing: 'normal',
        showLine: true,
      },
      {
        id: 'sz_7',
        type: 'links',
        text: 'Sąsiednie strony w PageCraft',
        links: [
          {
            id: 'sz_l1',
            label: 'Palarnia i notatki o kawie',
            url: 'kawa.web',
            description: 'Przepisy na przelew, proporcje i dziennik porannych parzeń.',
          },
          {
            id: 'sz_l2',
            label: 'Studio Nordyk',
            url: 'nordyk.web',
            description: 'Projekty drewnianych pawilonów i fotografia architektury.',
          },
          {
            id: 'sz_l3',
            label: 'Półka z płytami',
            url: 'vinyl.web',
            description: 'Osobista lista albumów na spokojne wieczory.',
          },
        ],
      },
    ],
  },
  {
    id: 'site_kawa',
    domain: 'kawa.web',
    title: 'Notatki o Kawie',
    description: 'Prywatny zeszyt z przepisami na drip, proporcjami parzenia i recenzjami ziaren.',
    author: 'Anna Kowalska',
    category: 'Dzienniki i notatki',
    coverImage: GALLERY_IMAGES[0].src,
    featured: true,
    isBuiltIn: true,
    updatedAt: '2026-12-27T08:45:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Zielnik', url: 'zielnik.web' },
    ],
    theme: {
      themeId: 'sand',
      fontPair: 'editorial',
      width: 'standard',
      accentColor: '#9A3412',
    },
    blocks: [
      {
        id: 'kw_1',
        type: 'split',
        splitDirection: 'image-right',
        text: 'Poranny przelew bez pośpiechu',
        subtitle: 'Prosty dziennik moich codziennych prób z ziarnami z jasnego palenia, wodą i czasem parzenia.',
        src: GALLERY_IMAGES[0].src,
        alt: 'Parzenie kawy przelewowej w ceramicznym dripperze',
        ctaLabel: 'Zobacz polecane strony',
        ctaUrl: 'szkicownik.web',
      },
      {
        id: 'kw_2',
        type: 'divider',
        spacing: 'compact',
        showLine: true,
      },
      {
        id: 'kw_3',
        type: 'heading',
        level: 'section',
        text: 'Bazowy przepis na V60',
        subtitle: 'Punkt wyjścia, który działa niemal z każdą kawą z Etiopii lub Kenii.',
      },
      {
        id: 'kw_4',
        type: 'list',
        text: 'Krok po kroku (250 ml)',
        listStyle: 'numbered',
        listItems: [
          '15 g średnio zmielonej kawy przepłucz na filtrze gorącą wodą.',
          'Preinfuzja: wlej 45 g wody o temperaturze 93°C i odczekaj 40 sekund.',
          'Pierwsze zalanie do 150 g spokojnym ruchem spiralnym.',
          'Drugie zalanie do 250 g po 1:25 — cały przelew powinien zamknąć się w 2:40–3:00.',
        ],
      },
      {
        id: 'kw_5',
        type: 'grid',
        columns: 2,
        items: [
          {
            id: 'kw_g1',
            meta: 'Etiopia · Washed',
            title: 'Yirgacheffe Worka',
            body: 'Jaśmin, bergamotka i bardzo czysty, herbaciany finisz. Najlepiej smakuje po lekkim ostygnięciu.',
          },
          {
            id: 'kw_g2',
            meta: 'Gwatemala · Natural',
            title: 'Huehuetenango',
            body: 'Czekoladowa słodycz, prażony orzech i niska kwasowość. Świetna do kawiarki w niedzielę.',
          },
        ],
      },
    ],
  },
  {
    id: 'site_nordyk',
    domain: 'nordyk.web',
    title: 'Studio Nordyk',
    description: 'Portfolio pracowni projektującej kameralne domy z drewna, betonu i światła dziennego.',
    author: 'Piotr Nowak',
    category: 'Portfolio',
    coverImage: GALLERY_IMAGES[1].src,
    featured: true,
    isBuiltIn: true,
    updatedAt: '2026-12-26T15:10:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Manifest', url: 'szkicownik.web' },
    ],
    theme: {
      themeId: 'slate',
      fontPair: 'sans',
      width: 'wide',
      accentColor: '#334155',
    },
    blocks: [
      {
        id: 'nd_1',
        type: 'heading',
        level: 'hero',
        align: 'left',
        text: 'Architektura ciszy i naturalnego światła',
        subtitle: 'Projektujemy niewielkie domy całoroczne oraz pawilony robocze z lokalnych materiałów, dopasowane do krajobrazu.',
      },
      {
        id: 'nd_2',
        type: 'image',
        src: GALLERY_IMAGES[1].src,
        alt: 'Nowoczesny pawilon z betonu i drewna dębowego pośród sosen',
        caption: 'Pawilon Sosnowy, Kaszuby — 84 m², beton architektoniczny i żaluzje z olejowanego dębu.',
        aspect: '16:9',
      },
      {
        id: 'nd_3',
        type: 'grid',
        columns: 3,
        items: [
          {
            id: 'nd_g1',
            meta: '2026 · Kaszuby',
            title: 'Pawilon Sosnowy',
            body: 'Parterowy dom letni otwarty południową ścianą na leśną polanę.',
          },
          {
            id: 'nd_g2',
            meta: '2025 · Beskidy',
            title: 'Pracownia nad Potokiem',
            body: 'Kameralne studio graficzne z dużym świetlikiem dachowym i piecem kaflowym.',
          },
          {
            id: 'nd_g3',
            meta: '2025 · Mazury',
            title: 'Szklarnia i Altana',
            body: 'Stalowo-modrzewiowe przedłużenie starego siedliska z widokiem na sad.',
          },
        ],
      },
      {
        id: 'nd_4',
        type: 'divider',
        spacing: 'normal',
        showLine: true,
      },
      {
        id: 'nd_5',
        type: 'button',
        align: 'left',
        buttonStyle: 'primary',
        ctaLabel: 'Wróć do katalogu PageCraft',
        ctaUrl: 'pagecraft://katalog',
      },
    ],
  },
  {
    id: 'site_zielnik',
    domain: 'zielnik.web',
    title: 'Domowy Zielnik',
    description: 'Notatnik roślinny: zioła balkonowe, podlewanie i sezonowy kalendarz prac.',
    author: 'Marta Wójcik',
    category: 'Dzienniki i notatki',
    coverImage: GALLERY_IMAGES[3].src,
    featured: true,
    isBuiltIn: true,
    updatedAt: '2026-12-25T11:30:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Kawa', url: 'kawa.web' },
    ],
    theme: {
      themeId: 'sage',
      fontPair: 'editorial',
      width: 'standard',
      accentColor: '#15803D',
    },
    blocks: [
      {
        id: 'zl_1',
        type: 'heading',
        level: 'hero',
        text: 'Mały ogród na czwartym piętrze',
        subtitle: 'Proste zasady pielęgnacji ziół i roślin doniczkowych, które sprawdziły się na słonecznym balkonie.',
      },
      {
        id: 'zl_2',
        type: 'image',
        src: GALLERY_IMAGES[3].src,
        alt: 'Półka z doniczkami ziół na słonecznym balkonie',
        caption: 'Rozmaryn, bazylia, tymianek i młoda oliwka w nieszkliwionej terakocie.',
        aspect: '16:9',
      },
      {
        id: 'zl_3',
        type: 'list',
        text: 'Co rośnie najlepiej',
        listStyle: 'check',
        listItems: [
          'Rozmaryn — dużo słońca, oszczędne podlewanie i przepuszczalna ziemia.',
          'Bazylia — regularne uszczykiwanie wierzchołków zagęszcza krzaczek.',
          'Tymianek i szałwia — świetnie znoszą wietrzniejsze dni i chłodne noce.',
          'Mięta — zawsze w osobnej donicy, bo szybko zajmuje całą skrzynkę.',
        ],
      },
      {
        id: 'zl_4',
        type: 'paragraph',
        text: 'Najlepsza lekcja po trzech sezonach: mniej gatunków, większe doniczki z drenażem z keramzytu i codzienna chwila z konewką rano, zanim nagrzeje się ściana.',
      },
    ],
  },
  {
    id: 'site_vinyl',
    domain: 'vinyl.web',
    title: 'Półka z Płytami',
    description: 'Subiektywna kolekcja albumów jazzowych, ambientowych i filmowych na winylu.',
    author: 'Tomasz Kamiński',
    category: 'Kolekcje',
    coverImage: GALLERY_IMAGES[4].src,
    featured: true,
    isBuiltIn: true,
    updatedAt: '2026-12-24T19:00:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Dziennik', url: 'dziennik.web' },
    ],
    theme: {
      themeId: 'ink',
      fontPair: 'sans',
      width: 'standard',
      accentColor: '#2563EB',
    },
    blocks: [
      {
        id: 'vn_1',
        type: 'heading',
        level: 'hero',
        text: 'Płyty, do których wracam najczęściej',
        subtitle: 'Spis nagrań ustawionych w pierwszym rzędzie obok gramofonu. Bez ocen gwiazdkowych — tylko nastrój i powód.',
      },
      {
        id: 'vn_2',
        type: 'image',
        src: GALLERY_IMAGES[4].src,
        alt: 'Minimalistyczny gramofon i półka z płytami winylowymi',
        caption: 'Pierwszy rząd: spokojny jazz europejski, fortepian i ambient.',
        aspect: '16:9',
      },
      {
        id: 'vn_3',
        type: 'grid',
        columns: 3,
        items: [
          {
            id: 'vn_g1',
            meta: 'Fortepian',
            title: 'Wieczór przy lampie',
            body: 'Minimalistyczne kompozycje solowe idealne do czytania po zmroku.',
          },
          {
            id: 'vn_g2',
            meta: 'Jazz',
            title: 'Nagrania koncertowe',
            body: 'Trio kontrabas, perkusja i trąbka z wyraźną przestrzenią małego klubu.',
          },
          {
            id: 'vn_g3',
            meta: 'Ambient',
            title: 'Muzyka do pracy',
            body: 'Powolne pętle analogowe i nagrania terenowe z deszczem w tle.',
          },
        ],
      },
      {
        id: 'vn_4',
        type: 'links',
        text: 'Gdzie jeszcze zajrzeć',
        links: [
          {
            id: 'vn_l1',
            label: 'Spis Codzienny',
            url: 'dziennik.web',
            description: 'Krótkie notatki i lista książek na zimę.',
          },
          {
            id: 'vn_l2',
            label: 'Notatki o Kawie',
            url: 'kawa.web',
            description: 'Idealne uzupełnienie porannej płyty.',
          },
        ],
      },
    ],
  },
  {
    id: 'site_dziennik',
    domain: 'dziennik.web',
    title: 'Spis Codzienny',
    description: 'Ciemny notatnik z krótkimi esejami, listą przeczytanych książek i odnośnikami.',
    author: 'Jakub Lewandowski',
    category: 'Osobiste',
    isBuiltIn: true,
    updatedAt: '2026-12-23T21:15:00.000Z',
    navLinks: [
      { label: 'Katalog', url: 'pagecraft://katalog' },
      { label: 'Płyty', url: 'vinyl.web' },
    ],
    theme: {
      themeId: 'mono',
      fontPair: 'mono',
      width: 'narrow',
      accentColor: '#2563EB',
    },
    blocks: [
      {
        id: 'dz_1',
        type: 'heading',
        level: 'hero',
        text: 'Spis Codzienny',
        subtitle: 'Prosta strona osobista: co teraz czytam, nad czym pracuję i czego szukam w sieci.',
      },
      {
        id: 'dz_2',
        type: 'paragraph',
        text: 'To miejsce celowo nie ma formularzy, komentarzy ani powiadomień. Kiedy mam coś wartego zapisania, otwieram edytor w przeglądarce PageCraft, dopisuję akapit i publikuję nową wersję strony.',
      },
      {
        id: 'dz_3',
        type: 'list',
        text: 'Teraz (grudzień 2026)',
        listStyle: 'bullet',
        listItems: [
          'Czytam eseje o architekturze miast i projektowaniu narzędzi.',
          'Buduję własne archiwum notatek w formacie prostych stron .web.',
          'Rano zamiast mediów społecznościowych przeglądam katalog stron.',
        ],
      },
      {
        id: 'dz_4',
        type: 'divider',
        spacing: 'normal',
        showLine: true,
      },
      {
        id: 'dz_5',
        type: 'quote',
        text: 'Mniej szumu, więcej własnych adresów w sieci.',
      },
    ],
  },
];

export const SITE_TEMPLATES: SiteTemplate[] = [
  {
    id: 'personal',
    name: 'Strona osobista',
    description: 'Przedstaw się, wypisz czym się zajmujesz i dodaj linki.',
    category: 'Osobiste',
    theme: {
      themeId: 'paper',
      fontPair: 'editorial',
      width: 'narrow',
      accentColor: '#2563EB',
    },
    blocks: [
      {
        id: 'tp_h1',
        type: 'heading',
        level: 'hero',
        text: 'Cześć, to moja strona w sieci.',
        subtitle: 'Kilka zdań o mnie, moich zainteresowaniach i rzeczach, które aktualnie tworzę.',
      },
      {
        id: 'tp_p1',
        type: 'paragraph',
        text: 'Kliknij dowolny blok, aby zmienić tekst. Po prawej stronie możesz przełączyć motyw kolorystyczny, krój pisma albo dodać zdjęcie i nowe sekcje.',
      },
      {
        id: 'tp_l1',
        type: 'list',
        text: 'Czym się zajmuję',
        listStyle: 'bullet',
        listItems: [
          'Projektowanie i twórczość cyfrowa',
          'Pisanie krótkich notatek',
          'Kolekcjonowanie ciekawych linków',
        ],
      },
      {
        id: 'tp_lk1',
        type: 'links',
        text: 'Warto odwiedzić',
        links: [
          {
            id: 'tp_lki1',
            label: 'Szkicownik Typograficzny',
            url: 'szkicownik.web',
            description: 'Inspiracje dla prostych stron WWW.',
          },
        ],
      },
    ],
  },
  {
    id: 'portfolio',
    name: 'Portfolio / Studio',
    description: 'Duże zdjęcie, nagłówek wprowadzający i siatka projektów.',
    category: 'Portfolio',
    theme: {
      themeId: 'slate',
      fontPair: 'sans',
      width: 'wide',
      accentColor: '#334155',
    },
    blocks: [
      {
        id: 'pf_h1',
        type: 'heading',
        level: 'hero',
        text: 'Wybrane projekty i realizacje',
        subtitle: 'Zwięzły przegląd prac z ostatnich miesięcy.',
      },
      {
        id: 'pf_i1',
        type: 'image',
        src: GALLERY_IMAGES[1].src,
        alt: 'Zdjęcie wyróżnionego projektu',
        caption: 'Projekt główny — zamień zdjęcie w inspektorze po prawej.',
        aspect: '16:9',
      },
      {
        id: 'pf_g1',
        type: 'grid',
        columns: 3,
        items: [
          { id: 'pf_it1', meta: '01', title: 'Projekt pierwszy', body: 'Krótki opis zadania i efektu.' },
          { id: 'pf_it2', meta: '02', title: 'Projekt drugi', body: 'Dodaj szczegóły lub link do strony.' },
          { id: 'pf_it3', meta: '03', title: 'Projekt trzeci', body: 'Opisz wykorzystane narzędzia.' },
        ],
      },
    ],
  },
  {
    id: 'essay',
    name: 'Blog / Esej',
    description: 'Idealny do długiego czytania, recenzji i artykułów.',
    category: 'Dzienniki i notatki',
    theme: {
      themeId: 'sand',
      fontPair: 'editorial',
      width: 'narrow',
      accentColor: '#9A3412',
    },
    blocks: [
      {
        id: 'es_h1',
        type: 'heading',
        level: 'hero',
        text: 'Tytuł nowego artykułu',
        subtitle: 'Krótkie streszczenie lub pierwsze zdanie, które zaprasza do lektury.',
      },
      {
        id: 'es_p1',
        type: 'paragraph',
        text: 'Zacznij od konkretnej obserwacji lub historii. Wąska kolumna i spokojny papierowy motyw sprawiają, że nawet długi tekst czyta się lekko.',
      },
      {
        id: 'es_q1',
        type: 'quote',
        text: 'Najważniejsza myśl z całego tekstu wyróżniona w osobnym bloku.',
        author: 'Autor wpisu',
      },
      {
        id: 'es_p2',
        type: 'paragraph',
        text: 'Podsumowanie z wnioskiem lub linkiem do kolejnego materiału.',
      },
    ],
  },
  {
    id: 'linkhub',
    name: 'Półka z linkami',
    description: 'Minimalistyczna wizytówka z odnośnikami do ważnych miejsc.',
    category: 'Kolekcje',
    theme: {
      themeId: 'ink',
      fontPair: 'sans',
      width: 'narrow',
      accentColor: '#2563EB',
    },
    blocks: [
      {
        id: 'lh_h1',
        type: 'heading',
        level: 'hero',
        align: 'center',
        text: 'Moje zakładki w sieci',
        subtitle: 'Spis stron, narzędzi i projektów, które polecam.',
      },
      {
        id: 'lh_lk1',
        type: 'links',
        text: 'Polecane adresy',
        links: [
          {
            id: 'lh_l1',
            label: 'Szkicownik Typograficzny',
            url: 'szkicownik.web',
            description: 'Esej o niezależnych stronach WWW.',
          },
          {
            id: 'lh_l2',
            label: 'Notatki o Kawie',
            url: 'kawa.web',
            description: 'Przepisy na poranny przelew.',
          },
          {
            id: 'lh_l3',
            label: 'Półka z Płytami',
            url: 'vinyl.web',
            description: 'Kolekcja ulubionych winyli.',
          },
        ],
      },
    ],
  },
  {
    id: 'blank',
    name: 'Pusta strona',
    description: 'Zacznij od czystego płótna i układaj własne bloki.',
    category: 'Osobiste',
    theme: {
      themeId: 'slate',
      fontPair: 'sans',
      width: 'standard',
      accentColor: '#2563EB',
    },
    blocks: [
      {
        id: 'bl_h1',
        type: 'heading',
        level: 'hero',
        text: 'Nowa strona',
        subtitle: 'Dodaj kolejne bloki poniżej, aby rozpocząć.',
      },
    ],
  },
];
