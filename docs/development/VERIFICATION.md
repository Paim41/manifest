# Verification report — Manifest 1.0.0

## Executed
- Brand inventory: all 37 SHA-256 entries match.
- Type checking: passed.
- ESLint: passed.
- Vitest: 10/10 tests passed (settings defaults, normalization, URL security, search, import, nickname and shortcut ordering).
- Vite production build: passed. Lucide emits a module-level directive warning during bundling.
- MV3 static manifest verification and ZIP root listing: passed.
- JavaScript: 251.96 kB uncompressed, 79.65 kB gzip.
- Release ZIP: 457,539 bytes.
- Reference build environment: Windows, Node 24.16.0, npm 11.13.0.
- Runtime render timing and frame rate: unmeasured.
- Browser preview attempted via Playwright; localhost connection timed out. Chrome extension installation and interactive checks remain pending.

## Manual acceptance checklist

1. Load dist/ unpacked via chrome://extensions/ and open a new tab. Confirm onboarding, nickname, signature reveal and subsequent tabs.
2. Restart Chrome and check stored settings. Open simultaneous tabs and check session greeting only occurs once. Test daily, always and disabled options.
3. Try each search engine, an HTTPS website, and an ordinary search query; edit, add, delete and drag shortcuts. Test keyboard arrows in Shortcut settings.
4. Switch both themes and each of six accents. Check compact layout, 12/24-hour time, seconds and date formats.
5. Enable weather; grant permission, find a city, select it, check units and cache, then disconnect network and verify stale/error state.
6. Upload JPEG/PNG/WebP and MP4/WebM. Verify selection, deletion, file size, media fallback, tab visibility pause, Eco and overlay/blur.
7. Export JSON, import it, try malformed JSON and verify reset. Verify missing media fallback.
8. Use system reduced motion, inspect focus and keyboard navigation, resize window, and inspect Chrome console and network for unexpected requests.
9. Use Chrome DevTools Performance to measure first render and frame rate. Check wallpaper playback and multiple open tabs.

## Known gaps

Wallpaper uploads generate local previews and static video posters; browser integration of media decoding, thumbnail generation and fallback remains unverified. Dedicated runtime tests for storage concurrency, weather, media, motion and accessibility remain pending. Greeting uses progressive clipping, not individual handwriting strokes. No public release was made.

