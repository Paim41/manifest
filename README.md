<div align="center">

<img src="Manifest_Brand_Asset_Pack_V1.0/vector-motion/wordmark-platinum.svg" alt="manifest" width="280">

# manifest

**Your browser. Your identity.**

A customizable Chrome new tab experience inspired by tactical minimalism and motorsport futurism.

[![Release](https://img.shields.io/badge/Release-v1.3.0-D4D4D8?style=flat-square&labelColor=262626)](https://github.com/Paim41/manifest/releases/tag/v1.3.0)
[![Platform](https://img.shields.io/badge/Platform-Chrome-D4D4D8?style=flat-square&labelColor=262626)](#installation)
[![Extension](https://img.shields.io/badge/Manifest-V3-D4D4D8?style=flat-square&labelColor=262626)](#technology-stack)
[![Privacy](https://img.shields.io/badge/Privacy-Local--first-D4D4D8?style=flat-square&labelColor=262626)](#privacy)

**[Download](#download) · [Features](#highlights) · [Themes](#browser-themes) · [Installation](#installation) · [Development](#development)**

Designed & developed by Paim

</div>

---

<div align="center">
<img src="docs/public-v1.3.0-preview.png" alt="manifest Chrome dashboard" width="100%">
</div>

## Overview

**manifest** transforms Chrome's new tab page into a personal workspace with a minimal clock, quick-access shortcuts, immersive wallpapers and customizable visual preferences. Six optional companion themes extend its identity to the native browser frame.

## Highlights

- **Personal dashboard** — clock, date, greeting, search and website shortcuts.
- **Immersive wallpapers** — static and live media support with local personalization.
- **Six visual identities** — coordinated dashboard accents and textured Chrome themes.
- **Signature reveal** — a branded entrance animation with reduced-motion support.
- **Local-first experience** — persistent preferences and imported media without a dedicated cloud account.

## Interface & design

Tactical Minimalism × Motorsport Futurism combines metallic typography, restrained glass surfaces and textured materials. The Platinum identity anchors the visual system.

<div align="center">

![Carbon](https://img.shields.io/badge/Carbon-090909-090909?style=flat-square&labelColor=262626)
![Graphite](https://img.shields.io/badge/Graphite-262626-262626?style=flat-square&labelColor=262626)
![Metallic](https://img.shields.io/badge/Metallic-A1A1AA-A1A1AA?style=flat-square&labelColor=262626)
![Platinum](https://img.shields.io/badge/Platinum-D4D4D8-D4D4D8?style=flat-square&labelColor=262626)

</div>

## Browser themes

| Theme | Visual identity |
| --- | --- |
| **Platinum** | Brushed metal and monochrome detailing |
| **Acid Racing** | Carbon fiber and racing green |
| **Crimson** | Volcanic textures and red accents |
| **Electric Blue** | Illuminated circuitry |
| **Amber GT** | Industrial metal and amber racing accents |
| **Ultraviolet** | Faceted crystals and violet highlights |

Dashboard accents and native Chrome themes are applied separately. Chrome supports one native theme at a time.

## Download

<div align="center">

[![Extension](https://img.shields.io/badge/Download-Public%20Extension-D4D4D8?style=flat-square&labelColor=262626)](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-v1.3.0-Public.zip)
[![Themes](https://img.shields.io/badge/Download-Companion%20Themes-D4D4D8?style=flat-square&labelColor=262626)](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-Companion-Themes-v1.3.0.zip)

[Release v1.3.0](https://github.com/Paim41/manifest/releases/tag/v1.3.0) · [SHA-256 checksums](https://github.com/Paim41/manifest/releases/download/v1.3.0/CHECKSUMS.sha256)

</div>

## Installation

### Chrome extension

1. Download and extract the public extension ZIP into a permanent folder.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Select **Load unpacked** and choose the folder containing `manifest.json`.
4. Open a new tab and complete personalization.

### Companion themes

1. Download and extract the companion themes ZIP.
2. Open `chrome://extensions/` with Developer mode enabled.
3. Select **Load unpacked** and choose an individual theme folder.
4. Select the corresponding dashboard accent separately in manifest settings.

Keep installed unpacked folders on disk. To restore Chrome's default theme, use Chrome Settings → Appearance → Reset to default.

See the [installation guide](docs/INSTALLATION.md) for details.

## Official website

Production domain: `https://manifest.paim.my` (deployment pending).

## Privacy

Preferences and imported media are stored locally. The public release excludes private wallpaper collections, personal-only icons and personal build archives. Search and other external services may require network requests; local-first does not mean fully offline.

See the [privacy policy](docs/PRIVACY.md).

## Technology stack

| Layer | Technology |
| --- | --- |
| Dashboard | TypeScript, CSS |
| Browser integration | Chrome Extensions, Manifest V3 |
| Persistence | Browser storage, IndexedDB |
| Build & quality | Node.js, npm, ESLint, automated tests |
| Distribution | GitHub Releases, GitHub Actions |

## Development

```sh
git clone https://github.com/Paim41/manifest.git
cd manifest
npm ci
npm run build:public
```

Load the generated `dist-public/` folder through Chrome's extension manager.

```sh
npm run typecheck
npm run lint
npm test
```

See `package.json` for additional project scripts.

## Repository structure

```text
.
├── .github/                     # CI workflows
├── companion-themes/            # Native Chrome themes
├── docs/                        # Documentation and previews
├── Manifest_Brand_Asset_Pack_V1.0/ # Original branding
├── public/                      # Public assets
├── scripts/                     # Build and packaging utilities
├── src/                         # Extension dashboard
├── website/                     # Legacy website source
├── package.json
└── vercel.json
```

## Documentation

| Resource | Description |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | Extension and theme setup |
| [Privacy](docs/PRIVACY.md) | Data handling |
| [Changelog](CHANGELOG.md) | Version history |
| [Release notes](docs/releases/RELEASE_NOTES.md) | Release details |
| [QA report](docs/development/QA_REPORT.md) | Functional verification |
| [Asset attribution](docs/assets/ASSET_ATTRIBUTION.json) | Asset provenance |
| [Third-party notices](docs/assets/THIRD_PARTY_NOTICES.md) | Third-party acknowledgements |

## Licensing

See [LICENSE](LICENSE) for repository licensing terms and [third-party notices](docs/assets/THIRD_PARTY_NOTICES.md) for applicable asset and dependency terms.

---

<div align="center">

**manifest · Your browser. Your identity.**

Designed & developed by [Paim](https://github.com/Paim41/)

</div>
