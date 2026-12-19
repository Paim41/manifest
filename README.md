# Manifest

![Manifest](Manifest_Brand_Asset_Pack_V1.0/vector-motion/wordmark-platinum.svg)

**Your browser. Your identity.** Version **1.3.0** by [@paim41](https://github.com/Paim41).

A local-first Chrome New Tab extension with a digital clock, Signature Reveal greeting, multi-engine search, reorderable shortcuts, optional weather, static/live local wallpapers, and six textured companion Chrome themes.

![Manifest V1.3.0 dashboard](docs/public-v1.3.0-preview.png)

## Downloads (V1.3.0)

- [Manifest-v1.3.0-Public.zip](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-v1.3.0-Public.zip) — Public Chrome extension (`dist-public/`)
- [Manifest-Companion-Themes-v1.3.0.zip](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-Companion-Themes-v1.3.0.zip) — Six textured native Chrome themes
- [CHECKSUMS.sha256](https://github.com/Paim41/manifest/releases/download/v1.3.0/CHECKSUMS.sha256) — SHA-256 verification hashes
- [All Releases](https://github.com/Paim41/manifest/releases/tag/v1.3.0)

## Features

- **Personalized Signature Reveal** — Automatic 1.5s handwriting greeting over your blurred wallpaper.
- **Static & Live Wallpapers** — Includes the original MIT-licensed **Midnight Pass** default plus local import for JPEG, PNG, WebP, AVIF, MP4, and WebM files (up to 50 MB).
- **Adaptive Accents & Tactical Glassmorphism** — Six accent presets controlling clock outline, glass tint, glows, and active highlights.
- **Authentic Shortcut Icons** — 90-entry catalogue with 82 reviewed offline brand icons, monograms, and optional cached favicon fallback.
- **Six Textured Companion Themes** — `Platinum`, `Acid Racing`, `Crimson`, `Electric Blue`, `Amber GT`, and `Ultraviolet` with optimized PNG frame/toolbar/tab surfaces.
- **Local-First & Performance Modes** — Eco, Balanced, and Visual modes with reduced-motion support. Preferences stay in local storage; media stays in IndexedDB.

## Installation

1. Download and extract [Manifest-v1.3.0-Public.zip](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-v1.3.0-Public.zip) to a permanent folder.
2. Open `chrome://extensions/` and enable **Developer Mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Open a new tab and complete onboarding.

See [docs/INSTALLATION.md](docs/INSTALLATION.md) for upgrade instructions and installing the six companion Chrome themes.

## Development

**Stack:** React 19, TypeScript, Vite 8, Chrome Manifest V3, CSS, Lucide, IndexedDB, Vitest.

```bash
npm ci
npm run typecheck
npm run lint
npm run test
npm run build:public    # outputs dist-public/ (no private media required)
npm run build:website   # outputs dist-website/ (landing page + /demo)
npm run package:public  # builds & packages public ZIP + companion themes + checksums
```

Personal builds (`npm run build:personal` / `npm run package`) read local-only source directories excluded from this repository.

## Documentation

- [Installation Guide](docs/INSTALLATION.md)
- [Privacy Policy](docs/PRIVACY.md)
- [Changelog](CHANGELOG.md)
- [Release Notes (V1.3.0)](docs/releases/RELEASE_NOTES.md)
- [Asset Attribution](docs/assets/ASSET_ATTRIBUTION.json) & [Third-Party Notices](docs/assets/THIRD_PARTY_NOTICES.md)
- [QA Report](docs/development/QA_REPORT.md) & [Performance Report](docs/development/PERFORMANCE_REPORT.md)

## License

Original source code is licensed under the [MIT License](LICENSE). Third-party fonts, icons, and assets retain their respective licenses (see `public/licenses/` and `docs/assets/`).
