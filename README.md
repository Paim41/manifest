# Manifest

![manifest](Manifest_Brand_Asset_Pack_V1.0/vector-motion/wordmark-platinum.svg)

**Your browser. Your identity.** Version 1.3.0 by @paim41.

A local-first Chrome New Tab extension with a digital clock, personalized greeting, search, reorderable website shortcuts, optional weather, local image/video wallpaper, and importable preferences.

## Install

Download Manifest-v1.3.0-Public.zip from GitHub Releases when published, or use the locally built archive in release/. Extract the ZIP. Open chrome://extensions/, enable Developer Mode, select **Load unpacked**, and choose the extracted folder containing manifest.json. Open a new tab and complete onboarding.

Keep the extracted folder in place. To update, replace its files using the new archive and reload the extension. V1 uses the unpacked extension workflow.

## Personalize

Platinum uses a carbon and silver palette. Acid Racing introduces angular technical details. Each supports Platinum, Acid Racing, Crimson, Electric Blue, Amber GT and Ultraviolet.

Eco minimizes visual effects and uses a cached static video poster. Balanced enables standard motion and video. Visual adds cursor-responsive lighting. System reduced-motion preferences take precedence.

In Wallpaper settings, select Browse MotionBGs, download your chosen wallpaper manually, then upload it to Manifest. Use supported JPEG, PNG, WebP, AVIF, MP4 or WebM files up to 50 MB. 1080p video is recommended. Manifest is independent of MotionBGs.

## Development

React, TypeScript, Vite, Chrome MV3, CSS, Lucide, IndexedDB and Vitest. Install Node 24 and run npm ci. Use npm run dev for a regular browser preview (localStorage adapter). For personal Chrome installation use npm run build:personal (Node 24, Python, Pillow and ffprobe/ffmpeg for new media); Load unpacked from dist/. Public builds use npm run build:public and output dist-public/ without requiring Python or personal media. Run npm run typecheck, npm run lint, npm run test and npm run package.

Fonts are bundled locally. Preferences and media stay on the device. Optional weather uses Open-Meteo for non-commercial use with CC BY 4.0 attribution. See PRIVACY.md and THIRD_PARTY_NOTICES.md.

Manifest controls its own New Tab page. Chrome's native Profile Picker and startup interface are outside its scope, including when Chrome restores previous tabs. The greeting uses a progressive handwriting reveal. JSON exports omit binary wallpaper files.

Original project code is MIT licensed. Third-party assets retain their respective licenses.


## Identity & Experience Refinement

Signature Reveal, tactical glass controls, dashboard layouts and component controls, searchable shortcuts, a curated profile-specific gallery and six companion Chrome themes. See INSTALLATION.md for upgrade and native theme instructions. Existing V1.0 and V1.1 preferences migrate to schema 3 without recreating the media database. Personal includes the supplied static and live collection; public supports local import and the original Midnight Pass default. 
## Preview screenshot

![Manifest V1.3.0 public dashboard in the installed Chrome extension](docs/public-v1.3.0-preview.png)

See QA_REPORT.md for the distinction between preview and extension acceptance.


V1.2.1 maintains automatic 1.5-second Signature Reveal defaults, three-step onboarding, five settings categories, Midnight Pass as an offline public default, and offline brand icons for 82 of 90 public shortcuts. The supplied 4K media is included only in the private Personal package; it is excluded from Public because redistribution rights are unverified. The optional Chrome favicon permission is requested only by the explicit Use cached website icon action. See WALLPAPER_CATALOGUE.md and ASSET_ATTRIBUTION.json.


## V1.2.1 pre-release distribution

**Personal:** npm run build:personal generates dist/ with the owner's 10 static and 6 live local 4K wallpapers, profile-specific catalogue, cached thumbnails/posters and personal-only favicon assets. The original files remain unchanged. This package is private.

**Public:** npm run build:public generates dist-public/ with one original cinematic wallpaper, Midnight Pass, and 82 reviewed service icons. The supplied media and unverified personal favicons are excluded. Public builds do not require the owner's source folders. npm run package:public builds and packages Public plus companion themes without personal source files. npm run package creates both ZIPs plus the six companion themes and checksums. Do not publish the personal package.

The fresh Personal default is Obsidian Ribbon, the provided 4K (3).png. Gallery cards use profile-relative files and display their actual dimensions. Favorites, local import, background effects, Eco poster playback and preview are retained.

Proposed repository (not created): Paim41/manifest. Description: A cinematic, customizable Chrome new tab experience. Your browser. Your identity. Suggested topics: chrome-extension, new-tab, live-wallpaper, customization, manifest-v3, react, typescript, glassmorphism, open-source. Source code is MIT licensed; third-party assets retain their individual rights. See ASSET_ATTRIBUTION.json and public/attribution for notices. Developer: @paim41.
