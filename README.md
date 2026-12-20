
<a name="top"></a>

<div align="center">

<a href="https://manifest.paim.my/"><img src="Manifest_Brand_Asset_Pack_V1.0/vector-motion/wordmark-platinum.svg" width="320" alt="manifest"></a>

### Your browser. Your identity.

A personal Chrome new tab experience.<br>
Tactical Minimalism × Motorsport Futurism.

[![Release](https://img.shields.io/github/v/release/Paim41/manifest?style=flat-square&label=release&color=D4D4D8&labelColor=262626)](https://github.com/Paim41/manifest/releases)
[![Chrome](https://img.shields.io/badge/Chrome-Manifest%20V3-D4D4D8?style=flat-square&labelColor=262626)](#installation)
[![License](https://img.shields.io/badge/License-MIT-D4D4D8?style=flat-square&labelColor=262626)](LICENSE)

[![Website](https://img.shields.io/badge/EXPLORE%20MANIFEST-090909?style=for-the-badge&logo=googlechrome&logoColor=white)](https://manifest.paim.my/)
[![Download](https://img.shields.io/badge/DOWNLOAD-D4D4D8?style=for-the-badge&logo=github&logoColor=090909)](#download)

[Features](#features) · [Themes](#browser-themes) · [Installation](#installation) · [Development](#development) · [FAQ](#faq)

</div>

---

## Features

Make the new tab your own, without a dedicated cloud account.

| | Experience | Details |
| :---: | :--- | :--- |
| 01 | **Personal dashboard** | Clock, date, greeting, search and quick-access shortcuts. |
| 02 | **Wallpaper library** | Midnight Pass and your own imported static or live wallpapers. |
| 03 | **Visual identity** | Six dashboard accents and optional native Chrome themes. |
| 04 | **Signature motion** | Branded entrance with reduced-motion support. |
| 05 | **Local-first** | Preferences and imported media stay in local browser storage. |

Explore the interactive presentation on the [official website](https://manifest.paim.my/).

## Browser themes

Six textured finishes. Select a preview to explore the website's theme showcase.

<table>
<tr>
<td width="50%" align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/platinum.webp" width="100%" alt="Platinum theme"></a><br><b>Platinum</b><br><sub>Brushed Metal · Monochrome</sub></td>
<td width="50%" align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/acid-racing.webp" width="100%" alt="Acid Racing theme"></a><br><b>Acid Racing</b><br><sub>Carbon Fibre · Racing Green</sub></td>
</tr>
<tr>
<td align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/redline.webp" width="100%" alt="Crimson theme"></a><br><b>Crimson</b><br><sub>Volcanic Texture · Red</sub></td>
<td align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/electric-blue.webp" width="100%" alt="Electric Blue theme"></a><br><b>Electric Blue</b><br><sub>Illuminated Circuitry · Blue</sub></td>
</tr>
<tr>
<td align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/amber-gt.webp" width="100%" alt="Amber GT theme"></a><br><b>Amber GT</b><br><sub>Industrial Metal · Amber</sub></td>
<td align="center"><a href="https://manifest.paim.my/#themes"><img src="public/theme-previews/ultraviolet.webp" width="100%" alt="Ultraviolet theme"></a><br><b>Ultraviolet</b><br><sub>Faceted Crystals · Violet</sub></td>
</tr>
</table>

> Native Chrome themes and dashboard accents are applied separately. Chrome supports one native theme at a time.

## Download

**Release v1.3.0** · Available as an unpacked Chrome extension.

| Package | Download |
| :--- | :--- |
| New Tab Extension | [Public extension ZIP](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-v1.3.0-Public.zip) |
| Companion Themes | [Six Chrome themes ZIP](https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-Companion-Themes-v1.3.0.zip) |
| Integrity | [SHA-256 checksums](https://github.com/Paim41/manifest/releases/download/v1.3.0/CHECKSUMS.sha256) |

[Release notes](docs/releases/RELEASE_NOTES.md) · [All releases](https://github.com/Paim41/manifest/releases)

## Installation

### 01 — Install the new tab extension

1. Download and extract the public extension ZIP into a permanent folder.
2. Open `chrome://extensions/` and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Open a new tab and complete personalization.

### 02 — Install a companion theme (optional)

1. Download and extract the companion themes ZIP.
2. Open `chrome://extensions/` with Developer mode enabled.
3. Click **Load unpacked** and select one individual theme folder containing `manifest.json`.
4. Choose the corresponding dashboard accent separately in manifest settings.

### 03 — Restore Chrome's default appearance

Open Chrome Settings → Appearance → Reset to default.

Disable or remove the new tab extension in Chrome's extension manager if you also want to restore the default new tab.

> Keep installed unpacked folders on disk to ensure the extension and companion themes remain available.

See the [complete installation guide](docs/INSTALLATION.md).

## Privacy

Preferences and imported media are stored locally. The public package excludes private wallpaper collections, personal-only icons and personal build archives.

Search and external services may require network access; local-first does not mean fully offline.

[Privacy policy](docs/PRIVACY.md) · [Asset attribution](docs/assets/ASSET_ATTRIBUTION.json)

## Development

<div align="center">

![TypeScript](https://img.shields.io/badge/TypeScript-262626?style=flat-square&logo=typescript&logoColor=D4D4D8)
![React](https://img.shields.io/badge/React-262626?style=flat-square&logo=react&logoColor=D4D4D8)
![Vite](https://img.shields.io/badge/Vite-262626?style=flat-square&logo=vite&logoColor=D4D4D8)
![CSS](https://img.shields.io/badge/CSS-262626?style=flat-square&logo=css&logoColor=D4D4D8)
![Vitest](https://img.shields.io/badge/Vitest-262626?style=flat-square&logo=vitest&logoColor=D4D4D8)

</div>

### Build from source

```sh
git clone https://github.com/Paim41/manifest.git
cd manifest
npm ci
npm run build:public
```

Load `dist-public/` through Chrome's extension manager.

### Code quality

```sh
npm run typecheck
npm run lint
npm test
```

See [package.json](package.json) for additional scripts.

### Repository structure

```text
.
├── companion-themes/              # Native Chrome themes
├── docs/                          # Documentation
├── Manifest_Brand_Asset_Pack_V1.0/ # Original brand assets
├── public/                        # Public assets
├── scripts/                       # Build and packaging
├── src/                           # Extension source
└── website/                       # Legacy website source
```

## FAQ

**Does manifest require an account?**

No dedicated manifest account is required. Preferences and imported media are stored locally.

**Does changing the dashboard accent change Chrome's native theme?**

No. Install the desired companion theme separately through Chrome's extension manager.

**Where can I report an issue?**

Use [GitHub Issues](https://github.com/Paim41/manifest/issues) and include the extension version, Chrome version and steps to reproduce. Avoid sharing private browser data.

## Resources

| Resource | Description |
| :--- | :--- |
| [Installation guide](docs/INSTALLATION.md) | Complete setup instructions |
| [Changelog](CHANGELOG.md) | Version history and improvements |
| [Release notes](docs/releases/RELEASE_NOTES.md) | Release information |
| [QA report](docs/development/QA_REPORT.md) | Quality assurance documentation |
| [Privacy policy](docs/PRIVACY.md) | Local storage and privacy information |
| [Third-party notices](docs/assets/THIRD_PARTY_NOTICES.md) | Third-party assets and acknowledgements |
| [License](LICENSE) | MIT License |

---

<div align="center">

<a href="https://manifest.paim.my/"><img src="Manifest_Brand_Asset_Pack_V1.0/vector-motion/symbol-platinum.svg" width="40" alt="manifest symbol"></a>

**Make every new tab yours.**

Designed & developed by [Paim](https://github.com/Paim41/)

[Website](https://manifest.paim.my/) · [Releases](https://github.com/Paim41/manifest/releases) · [↑ Back to top](#top)

</div>
