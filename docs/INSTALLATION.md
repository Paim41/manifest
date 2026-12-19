# Installation and upgrade

## Personal installation

Use the personal output at C:/Users/fahim/Projects/manifest/dist on the project owner's machine, or extract Manifest-v1.3.0-Personal.zip to a permanent folder. It contains all 16 supplied wallpapers. Do not upload, share or publish this personal archive.

For an existing V1.2 installation, keep the exact previously loaded directory. Export settings via Advanced > Data Management. If already loaded from dist, open chrome://extensions, click Reload for Manifest, and open a new tab. If installed from an extracted directory, replace its previous extension files with the new Personal archive contents in the same directory, then Reload. Settings and IndexedDB stay with the existing extension identity. Avoid uninstalling, which can remove local data. Settings JSON excludes media files.

## Public installation (when approved and published)

1. Download Manifest-v1.3.0-Public.zip from the GitHub release when published.
2. Right-click the ZIP and select Extract All.
3. Open chrome://extensions.
4. Enable Developer Mode.
5. Click Load unpacked.
6. Select the extracted folder containing manifest.json.
7. Open a new tab and complete onboarding.

The public folder can be built independently as dist-public. It uses Midnight Pass, an original MIT-licensed vector, and retains static/live local media import. The extension cannot be directly installed by a GitHub Pages page.

## Companion browser themes

Extract Manifest-Companion-Themes-v1.3.0.zip. Select one of its six named folders (acid-racing, amber-gt, electric-blue, platinum, redline [Crimson], ultraviolet), each containing its own manifest.json and textured `images/` directory. Use chrome://extensions > Developer mode > Load unpacked to select the theme folder. To match the dashboard accent to your chosen theme, open Manifest Settings > Appearance > Browser Themes and click **Match Accent**. Dashboard accents and native themes are selected separately; Chrome extensions cannot switch native browser themes automatically. Restore Chrome defaults using chrome://settings/appearance > Reset to default.

If a package appears empty, download the current archive again and use Windows Extract All. The final ZIP entries use standard root paths.
