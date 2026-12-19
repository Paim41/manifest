# Manifest vector and motion assets

Eight SVG files: wordmark and symbol, each adaptive, black, white and platinum. Paths traced from approved raster alpha at 50% coverage; contours simplified at 0.35 source pixels. True vector paths, not embedded PNG. Minor edge differences are inherent in tracing. Tight viewBoxes remove transparent margins; retain PNGs for original square padding.

Open preview.html offline. For extension use, inline the adaptive SVG markup in the DOM (or import as a React component); currentColor does not inherit through an external img. Fixed-color SVGs work as img sources. Use manifest-motion.css as a local stylesheet. The preview embeds CSS and JS for standalone use; do not copy inline scripts into a Manifest V3 extension.

Apply manifest-transition on first installation, manifest-cinematic during the existing greeting transition (not an extra delay), manifest-fluid on About, and manifest-brand alone on subsequent tabs. Set data-motion="off" for Eco mode. System reduced motion is handled in CSS. No looping or dependencies. Context selection/session logic belongs to the extension.

Chrome extension icons remain the approved PNG pack. Browser performance and integration have not been tested.
