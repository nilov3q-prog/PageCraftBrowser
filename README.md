# PageCraft

**PageCraft** is a web browser with a built-in visual block editor for effortlessly creating and publishing simple websites.

It combines in a single window:
- **Personal web browsing (`.web` & `pagecraft://katalog`)** — tabs, address bar, history, bookmarks, random site discovery, and light/dark themes.
- **Regular internet access** — type any website URL (such as `wikipedia.org` or `https://...`) or search query directly in the address bar.
- **Built-in block editor** — click **Edit** on any `.web` site (or type any unclaimed address to create a new one) and compose pages using headings, paragraphs, images, two-column splits, card grids, quotes, lists, buttons, and link directories.
- **Local persistence & export** — sites are saved locally in the browser and can be exported as standalone **HTML** files or **JSON** backups.
- **Installable PWA** — works offline and can be installed directly from Chrome or Edge on desktop and mobile.

---

## Download Windows (`.exe`) and Android (`.apk`)

This repository includes a **GitHub Actions** workflow (`.github/workflows/build-installers.yml`) that builds both installers automatically:

1. Open the **Actions** tab at the top of this repository.
2. Select the **Build PageCraft Installers** workflow (runs automatically on every `push`, or click **Run workflow** manually).
3. Wait a few minutes for both jobs (`Windows (.exe)` and `Android (.apk)`) to finish successfully.
4. At the bottom of the workflow run under **Artifacts**, download:
   - **`PageCraft-Windows-EXE`** — Windows installer and portable `.exe`.
   - **`PageCraft-Android-APK`** — ready-to-install Android `.apk`.

*(Note: In the desktop `.exe` build, external websites load natively in Chromium without the `iframe` embedding restrictions found in web browsers.)*

---

## Local Development

Requires Node.js 20+:

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Key Files

- `src/` — browser shell, starter `.web` directory, and visual block website editor.
- `public/` — PWA app icons (`icon.svg`, `pwa-192x192.png`, `pwa-512x512.png`, `apple-touch-icon.png`).
- `electron/main.cjs` — Windows desktop (`.exe`) entry point.
- `capacitor.config.json` — Android (`.apk`) packaging configuration.
- `.github/workflows/build-installers.yml` — automated `.exe` and `.apk` build pipeline for GitHub Actions.
