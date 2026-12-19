# Manifest 1.3.0 — Progress

**Official GitHub Release `v1.3.0` is LIVE.** Website & authentic `/demo` are built, QA-verified, committed, and pushed with `vercel.json`. Vercel production deployment awaits owner import/connection in Vercel (Vercel CLI is not installed locally).

| Phase | Status | Evidence |
|---|---|---|
| 1 Textured Companion Themes | Passed | 6 owner PNGs in `ThemeTextures/` preserved untouched; 24 optimized native PNGs (`525,954` bytes, 96.3% reduction) + 6 WebP previews (`73,306` bytes). All 6 manifests at `1.3.0` with `theme_frame`, `theme_frame_inactive`, `theme_toolbar`, `theme_tab_background`. |
| 2 Theme Experience & UX Polish | Passed | Textured previews, `Apply Dashboard Accent` / `Dashboard Accent Active`, separate `Get Chrome Theme` linking to verified `v1.3.0` GitHub Release asset with `THEME_LINKS` support for future Chrome Web Store URLs. |
| 3 Official Website & `/demo` | Passed | `website/` built independently to `dist-website/` reusing `public/` and actual `src/main.tsx` (`mountManifest`) for 1:1 authentic `/demo`. Verified with `scripts/qa-website.mjs` (0 errors, 6 themes, 12 features, 0 overflow). Screenshots: `docs/website-landing-preview.png`, `docs/website-demo-preview.png`. |
| 4 GitHub Repository & Release | Passed | Clean `main` branch pushed (`7c11364`, 256 public-safe files, 0 forbidden files, 0 `.zip`, 0 `Cached Theme.pak`). Official release `v1.3.0` published with `Manifest-v1.3.0-Public.zip`, `Manifest-Companion-Themes-v1.3.0.zip`, and `CHECKSUMS.sha256`. |
| 5 Vercel Production Deployment | Pending owner action | `vercel.json` committed (`buildCommand: npm run build:website`, `outputDirectory: dist-website`, SPA rewrite for `/demo`). Vercel CLI is not installed in this environment; import `Paim41/manifest` at https://vercel.com/new to deploy and attach `manifest.paim.my` when ready. |
| 6 Post-Launch Repository Cleanup | Passed | Reorganized docs into `docs/`, `docs/development/`, `docs/releases/`, and `docs/assets/`; safely untracked 6 superseded pre-V1.3.0 QA artifacts; streamlined `README.md`; updated `scripts/package.mjs`, `website/src/Landing.tsx`, and `.gitignore`. |

## Live URLs

- Repository: https://github.com/Paim41/manifest
- Release: https://github.com/Paim41/manifest/releases/tag/v1.3.0
- Public Extension ZIP: https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-v1.3.0-Public.zip (`588,933` bytes)
- Companion Themes ZIP: https://github.com/Paim41/manifest/releases/download/v1.3.0/Manifest-Companion-Themes-v1.3.0.zip (`529,600` bytes)
- Checksums: https://github.com/Paim41/manifest/releases/download/v1.3.0/CHECKSUMS.sha256 (`291` bytes)
