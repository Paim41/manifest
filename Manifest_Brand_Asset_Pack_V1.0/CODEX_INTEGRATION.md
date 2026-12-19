# Codex integration
Treat all assets as locked. Do not regenerate or redesign. Copy only required production assets into the Vite extension build. Keep reference PNGs outside dist. Use inline adaptive SVG as React components for currentColor; external img SVGs should use fixed-colour variants. Preserve viewBox and aspect ratio. Import manifest-motion.css locally. Apply manifest-brand plus manifest-fluid, manifest-transition or manifest-cinematic as appropriate; see vector-motion/README.md and preview markup. Set data-motion="off" for Eco; honor prefers-reduced-motion. Use local assets only; do not copy preview inline scripts into MV3 pages.

Chrome manifest.json (separate from asset inventory):
```json
{"icons":{"16":"icons/icon-16.png","32":"icons/icon-32.png","48":"icons/icon-48.png","128":"icons/icon-128.png"},"action":{"default_icon":{"16":"icons/icon-16.png","32":"icons/icon-32.png"}}}
```
Copy icons to public/icons if using Vite; merge with existing MV3 configuration. Use favicon.ico locally. Keep nickname greeting separate, session state in chrome.storage.session (service worker if needed for access), preferences in chrome.storage.local. Do not add extra startup delays. Test unpacked extension, light/dark toolbar, video contrast, reduced motion and performance before release. No GitHub push without approval.
