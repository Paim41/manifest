# Manifest 1.3.0 — Textured Identity & Release Optimization

- Upgraded all six companion Chrome themes (`platinum`, `acid-racing`, `redline` [Manifest Crimson], `electric-blue`, `amber-gt`, `ultraviolet`) with custom-cropped, optimized PNG textures for `theme_frame`, `theme_frame_inactive`, `theme_toolbar`, and `theme_tab_background`.
- Reduced total companion theme texture footprint from 14.05 MB (6 raw PNGs) to 525.95 KB (24 optimized PNGs, 96.3% reduction) while preserving source artwork hashes untouched.
- Upgraded Appearance → Browser Themes gallery with real textured browser preview mockups (6 WebP previews, 73.3 KB total), independent `Match Accent` buttons, and concise manual Chrome theme installation/reset instructions.
- Polished Settings label casing to Title Case while preserving the five-category layout, expanded defaults, native cursor, fixed header, and independent scrolling.
- Synchronized version `1.3.0` across `package.json`, `package-lock.json`, `public/manifest.json`, and all six companion theme manifests.
- Updated `scripts/package.mjs` to explicitly package all companion theme image assets (30 entries) and exclude `Cached Theme.pak` and temporary files.
- Updated `scripts/verify-release.mjs` to read the shared version dynamically and verify PNG headers, contrast ratios, brand asset hashes (37), theme texture source hashes (6), and `CHECKSUMS.sha256`.
- Verified both Personal and Public profiles in isolated Chrome with zero runtime errors, zero warnings, 6/6 preview decodes, and 6/6 companion theme loads accepted.

# Manifest 1.2.1 — Pre-release polish

- Separate personal and public profiles. Personal includes all ten supplied static images and six live 4K videos with cached thumbnails/posters. Public includes the original, redistributable Midnight Pass default and local-media import.
- Removed six legacy gallery wallpapers; saved legacy IDs now map to the profile default. Imported media and customization remain intact.
- Gallery has All, Static, Live and Favorites filters, clickable thumbnails, current selection, and a single Apply action in the preview. Selected live media pauses while a preview video runs.
- Settings start fully expanded, preserve manual collapse across category changes, and reset on reopen. Fixed header, separately scrolling content, no native triangular markers.
- Companion themes moved into Appearance with manifest-derived colour previews and separate manual installation.
- All 90 personal shortcut entries render authentic service artwork: 82 reviewed public marks and eight personal-only website-declared favicons. Public retains eight monogram/optional Chrome cached favicon fallbacks.
- Removed obsolete Carbon preload, retained early local clock font loading and automatic Signature Reveal.
- Encoding corrected. Version 1.2.1 shown consistently.
- Actual isolated Chrome tests passed for both profiles. All six native companion themes accepted. Release archives remain local pending approval.

# Manifest 1.2.0 — Identity & Experience Refinement

- Cinematic three-step onboarding with an offline default wallpaper, local media import and six accent cards. Existing users retain completed onboarding.
- Signature Reveal defaults to 1.5 seconds for new installations and completes automatically. The nickname field has no handwritten preview.
- Adaptive accent clock outline, five settings categories, collapsible advanced controls and fixed, scrollable shortcut catalogue.
- 73 catalogue entries use 72 individually reviewed offline brand SVGs. The remaining 17 use monograms or explicitly requested Chrome cached favicons.
- Inventory of 10 supplied static 4K images and six 4K H.264 videos; 10 thumbnails and six posters generated locally. The originals are preserved, excluded from redistribution, and importable into user-owned local storage.
- Existing six companion themes preserved, with Crimson naming and a one-RGB-step Electric Blue toolbar darkening to meet 4.5:1 contrast.
- Schema 3 preserves V1.0 and V1.1 preference values and media IDs. The preceding settings version is retained on first write.
- UTF-8 UI text repaired, local clock/font startup and early selected wallpaper staging improved.

Core and companion theme ZIPs are prepared locally. No external wallpaper package is produced because attribution and redistribution rights for all 16 supplied files are unverified.

# Manifest 1.1.0 — Experience & Personalization Update

- Preloaded local fonts, saved preference initialization and poster-first video startup.
- Signature Reveal with adjustable background, timing, typography, interaction and transition.
- Tactical Glassmorphism, dashboard visibility/size/layout, revised settings categories and companion browser theme packages.
- Searchable shortcut catalogue and original lightweight wallpaper gallery.
- Expanded wallpaper effects, favourites, recent selections and local cache cleanup.
- Versioned migration preserving prior settings and IndexedDB media.
- Improved weather presentation and manual refresh.

The catalogue uses generic local Lucide icons where brand redistribution rights are unresolved. Six original vector backgrounds are included; third-party static and live wallpaper packs remain optional future assets. Full media backup is deferred. Chrome native theme rendering and runtime performance measurements remain pending.

# 1.0.0

- Initial Manifest New Tab dashboard, onboarding, greeting and personalization.
- Local settings, search and shortcuts, themes, optional weather and wallpaper library.
- Settings backup and performance controls.



