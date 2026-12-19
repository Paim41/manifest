# Manifest 1.3.0 — Progress

V1.3.0 local release candidate complete. No Git init, commits, pushes, deletions, or publication performed.

| Phase | Status | Evidence |
|---|---|---|
| 1 Textured Companion Themes | Passed | 6 owner PNGs in `ThemeTextures/` preserved untouched (hashes verified); 24 optimized native PNGs generated (`525,954` bytes vs `14,053,629` bytes raw, 96.3% reduction) + 6 WebP previews (`73,306` bytes). All 6 manifests updated to `1.3.0` with `theme_frame`, `theme_frame_inactive`, `theme_toolbar`, `theme_tab_background`. |
| 2 Theme Experience & Settings Polish | Passed | Textured browser mockups in Appearance → Browser Themes, explicit `Apply Dashboard Accent` / `Dashboard Accent Active` controls, separate `Get Chrome Theme` action with inline manual install guide and future `THEME_LINKS` config for GitHub Release / Chrome Web Store URLs, Title Case label polish. No fake native theme switcher or detection claims. |
| 3 Startup, Wallpaper & Performance | Passed | Zero `carbon.svg` preload references/warnings; clock/signature fonts preloaded; Personal 10 static + 6 live preserved; Public Midnight Pass preserved; 90-entry shortcut catalogue untouched; gzip JS `91.52 kB`. |
| 4 Build System & Release Optimization | Passed | `1.3.0` synced across `package.json`, `package-lock.json`, `public/manifest.json`, and 6 companion themes. `scripts/package.mjs` explicitly packages 30 companion entries excluding `Cached Theme.pak`. `scripts/verify-release.mjs` uses dynamic version and checks PNG headers, contrast, brand hashes (37), texture hashes (6), and checksums (3). |
| 5 Final QA | Passed / partially verified | `typecheck`, `lint`, 22/22 unit tests, both builds, CRC + forbidden-entry audit, isolated Chrome QA for both Public and Personal (0 errors, 0 warnings, 6/6 preview decodes, 6/6 companion `loadUnpacked` accepted). Headful native Chrome toolbar visual QA remains pending owner check. |
| 6 GitHub Readiness & Docs | Passed | `.gitignore`, `ASSET_ATTRIBUTION.json`, `CHANGELOG.md`, `RELEASE_NOTES.md`, `INSTALLATION.md`, `README.md`, `QA_REPORT.md`, and `PERFORMANCE_REPORT.md` updated. Cleanup audit prepared; nothing deleted. |

## Release Artifacts (local)

- `release/Manifest-v1.3.0-Personal.zip` — `160,404,939` bytes (private; do not publish)
- `release/Manifest-v1.3.0-Public.zip` — `588,129` bytes
- `release/Manifest-Companion-Themes-v1.3.0.zip` — `529,600` bytes (30 entries)
- `release/CHECKSUMS.sha256` — 3 entries verified

Remaining: owner headful visual inspection of native Chrome theme surfaces, confirmation of public redistribution rights for the 6 owner-provided `ThemeTextures` PNGs, approval of `release/` cleanup candidates, and explicit approval before initializing Git / pushing / publishing.
