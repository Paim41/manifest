# Manifest 1.3.0 — Textured Identity & Release Optimization

- Six textured native Chrome companion themes built from owner-provided artwork (`Manifest Platinum`, `Manifest Acid Racing`, `Manifest Crimson` [`redline`], `Manifest Electric Blue`, `Manifest Amber GT`, `Manifest Ultraviolet`).
- Optimized native theme PNGs (`525,954` bytes across 24 surface assets, 96.3% smaller than the 14.05 MB raw PNG sources).
- Upgraded Appearance → Browser Themes with real textured mini-browser previews and independent `Match Accent` buttons.
- Clear separate installation and reset guidance (Chrome extensions cannot switch native browser themes automatically).
- `1.3.0` version synchronization across manifests, package metadata, footer, About, packaging, and verification scripts.
- Companion theme packaging now includes all 30 manifest + image entries and excludes `Cached Theme.pak` and temporary files.
- Verified with `typecheck`, ESLint, 22/22 unit tests, both builds, CRC/SHA-256 verification, 37 brand hashes, 6 source texture hashes, and isolated Chrome QA for both Personal and Public profiles.
