# Privacy

Manifest is local-first. Preferences, nickname and shortcuts are stored through Chrome storage, greeting coordination uses session storage, and wallpaper media uses IndexedDB. The browser preview uses localStorage for settings.

Manifest has no backend, analytics, advertising, account access, search history collection or browsing history collection. Search and shortcuts navigate to the selected external site by user action.

Optional weather requires permission for Open-Meteo geocoding and forecast hosts. City searches and configured coordinates are transmitted to Open-Meteo. Cached weather is stored locally. Weather is disabled by default. Open-Meteo's free API is for non-commercial usage and is subject to its terms. See https://open-meteo.com/en/terms and https://open-meteo.com/en/licence.

MotionBGs is an external website opened only on request. Downloaded files are uploaded locally by the user. Settings exports are user-controlled JSON files with personal preferences and shortcut URLs; wallpaper binaries are omitted.
## V1.1
No third-party brand logos or remote media are included in the bundled gallery. Six original lightweight SVG backgrounds are local. Shortcut catalogue uses generic Lucide icons pending verified brand redistribution rights. Search suggestions remain disabled; queries are sent only when users submit a search. Open-Meteo remains optional and uses selected city coordinates; non-commercial free service terms were reviewed at https://open-meteo.com/en/terms.
## V1.2
The optional Chrome favicon permission is requested only when the user selects Use cached website icon. The browser's locally available icon is read for the entered shortcut URL; no external favicon service, browsing-history API or broader website permission is used. Cached icon data stays in the shortcut settings. Wallpaper imports are local and stored in IndexedDB.
## V1.2.1

Preferences, nickname, shortcuts, favorites and imported media stay in local Chrome storage or IndexedDB. Personal build media files are copied locally during build; public contains only approved original media. At build time the personal-only favicon script requests listed catalogue site pages and their declared official favicon URLs, not the user's shortcut history. Those files are excluded from Public. At runtime an explicitly granted optional Chrome favicon permission enables caching icons from Chrome's own local favicon store; successful and failed lookups are cached to avoid repeated requests. No third-party favicon service, analytics, broadened host access or tracking is introduced. Weather may contact Open-Meteo only when enabled, and searches navigate to the selected search engine. Optional internet features require connectivity.
