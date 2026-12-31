# PageCraft

**PageCraft** to przeglądarka z wbudowanym wizualnym edytorem do uproszczonego tworzenia i publikowania własnych stron WWW.

Łączy w jednym oknie:
- **Przeglądanie stron lokalnej sieci `.web` oraz katalogu `pagecraft://katalog`** — karty, pasek adresu, historia, zakładki, losowanie strony i motywy jasny/ciemny.
- **Dostęp do zwykłego internetu** — w pasku adresu możesz wpisać dowolny adres (np. `wikipedia.org`, `https://...`) lub frazę do wyszukania.
- **Wbudowany edytor blokowy** — kliknij **Edytuj stronę** na dowolnej witrynie `.web` (lub wpisz wolną nazwę, aby zająć nowy adres) i układaj stronę z gotowych bloków: nagłówków, tekstu, zdjęć, sekcji dwukolumnowych, siatek kart, cytatów, list, przycisków i katalogów linków.
- **Zapisywanie i eksport** — wszystkie Twoje strony zapisują się lokalnie w przeglądarce; każdą stronę możesz wyeksportować jako samodzielny plik **HTML** lub kopię **JSON**.
- **Tryb aplikacji (PWA)** — działa również offline i można ją zainstalować bezpośrednio z Chrome / Edge na komputerze i telefonie.

---

## Jak pobrać gotowy `.exe` (Windows) i `.apk` (Android)

Repozytorium zawiera gotowy automat **GitHub Actions** (`.github/workflows/build-installers.yml`), który sam buduje oba instalatory:

1. Na górze tego repozytorium otwórz zakładkę **Actions**.
2. Wybierz uruchomienie **Build PageCraft Installers** (uruchamia się automatycznie po każdym `push`, możesz też kliknąć **Run workflow** ręcznie).
3. Poczekaj kilka minut, aż oba zadania (`Windows (.exe)` i `Android (.apk)`) zakończą się zielonym znacznikiem.
4. Na dole strony uruchomienia w sekcji **Artifacts** pobierz:
   - **`PageCraft-Windows-EXE`** — instalator i wersja przenośna `.exe` na Windowsa.
   - **`PageCraft-Android-APK`** — gotowy plik `.apk` do zainstalowania na Androidzie.

*(Uwaga: w wersji desktopowej `.exe` strony internetowe ładują się natywnie w Chromium bez ograniczeń ramek `iframe`, które występują w zwykłej przeglądarce webowej.)*

---

## Uruchomienie lokalne (dla programistów)

Wymagany Node.js 20+:

```bash
npm install
npm run dev
```

Zbudowanie wersji produkcyjnej:

```bash
npm run build
```

## Najważniejsze pliki

- `src/` — interfejs przeglądarki, katalog stron startowych `.web` i wizualny edytor blokowy.
- `public/` — ikony aplikacji PWA (`icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `apple-touch-icon.png`).
- `electron/main.cjs` — punkt startowy aplikacji desktopowej Windows (`.exe`).
- `capacitor.config.json` — konfiguracja aplikacji Android (`.apk`).
- `.github/workflows/build-installers.yml` — automatyczna kompilacja plików `.exe` i `.apk` w GitHub Actions.
