# Manifest V1.3.0 — QA Report

## Summary

Local release candidate verified across automated checks, release packaging, hash/contrast audits, and isolated Chrome extension QA for both **Public** (`dist-public/`) and **Personal** (`dist/`). The owner's active Chrome profile was never modified.

| Area | Status | Evidence |
|---|---|---|
| TypeScript (`npm run typecheck`) | Passed | Zero errors |
| ESLint (`npm run lint`) | Passed | Zero errors/warnings |
| Unit tests (`npm run test`) | Passed | 22/22 passed (`src/settings.test.ts`) |
| Brand asset hashes | Passed | 37/37 SHA-256 matched (`Manifest_Brand_Asset_Pack_V1.0`) |
| Theme texture source hashes | Passed | 6/6 SHA-256 matched (`ThemeTextures/*.png`) |
| Personal & Public builds | Passed | Independent `dist/` and `dist-public/` outputs; gzip JS `91.52 kB` |
| Textured companion themes | Passed | 6/6 manifests at `1.3.0`, 24 optimized PNGs (525,954 bytes, 96.3% reduction), PNG header valid, WCAG contrast passed (activeTab ≥ 4.54, inactiveTab = 13.47, bookmarks ≥ 10.86, toolbarIcons ≥ 4.54) |
| Packaging & CRC | Passed | `Manifest-v1.3.0-Personal.zip` (183 entries), `Manifest-v1.3.0-Public.zip` (138 entries), `Manifest-Companion-Themes-v1.3.0.zip` (30 entries); `crc_bad=None`, `forbidden=[]` |
| Checksums | Passed | 3/3 `release/CHECKSUMS.sha256` verified |
| Public Chrome QA (isolated) | Passed | Onboarding, Midnight Pass default, `Barlow Condensed` font ready, footer `MANIFEST / V1.3.0`, About `Manifest 1.3.0 · @paim41`, 6/6 textured preview WebPs decoded (480×192), `Match Accent` verified (`#FF4141`), 6/6 companion themes `Extensions.loadUnpacked` accepted, 0 errors, 0 warnings |
| Personal Chrome QA (isolated) | Passed | Onboarding, Obsidian Ribbon default (`local-a1bc4c5241220430.png`), font ready, footer `MANIFEST / V1.3.0`, About `Manifest 1.3.0 · @paim41`, 6/6 preview WebPs decoded, `Match Accent` verified, 6/6 companion themes accepted, 0 errors, 0 warnings |
| Obsolete `carbon.svg` preload | Passed | Zero references in `index.html`, `public/`, `src/`; zero preload warnings in runtime QA |
| Headful native Chrome theme rendering | Pending | Headless Chrome cannot screenshot native tab strip/toolbar/bookmarks chrome; owner manual visual inspection required |
| Full-duration live video / GPU / RAM matrix | Partially Verified | Inherited from V1.2.1; not re-benchmarked in V1.3.0 |
| Interactive optional favicon permission & live weather | Pending | Requires manual user grant and live network test |

## Captured Evidence

- [docs/public-v1.3.0-preview.png](file:///c:/Users/fahim/Projects/manifest/docs/public-v1.3.0-preview.png)
- [docs/public-v1.3.0-themes-preview.png](file:///c:/Users/fahim/Projects/manifest/docs/public-v1.3.0-themes-preview.png)
- [docs/v1.3.0-public-qa.json](file:///c:/Users/fahim/Projects/manifest/docs/v1.3.0-public-qa.json)
- `docs/v1.3.0-personal-qa.json` (gitignored, private)
