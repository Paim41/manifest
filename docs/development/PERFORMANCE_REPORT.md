## V1.3.0 delta vs V1.2.1

| Metric | V1.2.1 | V1.3.0 | Delta |
|---|---:|---:|---:|
| Raw JavaScript | 293.51 kB | 295.98 kB | +2.47 kB |
| Gzip JavaScript | 91.14 kB | 91.52 kB | +0.38 kB (+0.4%) |
| Public ZIP | 512,822 bytes | 588,129 bytes | +75,307 bytes (6 textured WebP previews) |
| Personal ZIP | 160,329,632 bytes | 160,404,939 bytes | +75,307 bytes (6 textured WebP previews) |
| Companion Themes ZIP | 2,742 bytes (color-only) | 529,600 bytes (24 textured PNGs + 6 manifests) | +526,858 bytes (96.3% smaller than 14.05 MB raw PNGs) |

## Previous V1.2.1 baseline

# Manifest V1.2.1 performance report

Reference Windows, Node 24.16.0, npm 11.13.0; real unpacked Chrome extensions in separate temporary headless profiles at 1440 × 900 requested viewport. Samples are individual runs, not benchmark averages. Dashboard commit is a React layout-effect mark; wallpaper readiness is image load. First paint is separate where Chrome provides it.

| Metric | V1.2 installed | V1.2.1 Personal | V1.2.1 Public |
|---|---:|---:|---:|
| Cold DOMContentLoaded | 133 ms | 133 ms | 168 ms |
| Cold dashboard commit | 278 ms | 326 ms | 342 ms |
| Cold wallpaper load | 293 ms | 354 ms | 375 ms |
| Warm DOMContentLoaded | 41 ms | 77 ms | 41 ms |
| Warm dashboard commit | 60 ms | 122 ms | 74 ms |
| Warm wallpaper load | 68 ms | 160 ms | 114 ms |
| Reported first paint, cold | Not measured | Not available | 316 ms |
| Reported first paint, warm | Not measured | 92 ms | Not available |
| Raw JavaScript | 287.16 kB | 293.51 kB | 293.51 kB |
| Compressed JavaScript | 89.81 kB | 91.14 kB | 91.14 kB |
| Release archive | 491,328 bytes | 160,329,632 bytes | 512,822 bytes |

Previous V1.1 loopback preview 344/84 ms cold/warm dashboard, 115 ms warm wallpaper, 86.85 kB gzip are historical and not directly comparable. V1.2.1 personal loads a supplied 4K PNG rather than a lightweight abstract SVG; performance increased in this single sample, so no unsupported speedup claim is made. Gzip JS grows about 1.5% versus V1.2. The default greeting remains 1500 ms; saved user durations are preserved.

## Personal video playback

One-second isolated Chrome sample for one selected 4K H.264 video. Aggregate Chrome CPU time sums processes and can exceed 1000 ms. V8 heap is not full process RAM.

| Mode | Video | JS heap | Task duration | Aggregate CPU time |
|---|---|---:|---:|---:|
| Balanced | Plays | 3.02 MB | 96 ms | 837 ms |
| Visual | Plays | 4.87 MB | 13 ms | 2671 ms |
| Eco | Poster | 3.45 MB | 4 ms | 1151 ms |

The short Eco aggregate CPU sample includes other Chrome work; renderer task duration fell and actual video element was absent. No CPU percentage or GPU/full RAM claim is made. Live video paused on hidden tab and resumed on activation. Thumbnails decode on access and the selected live thumbnail doubles as poster, avoiding duplicate copies.

## Media storage

Personal original static 30,831,376 bytes; original live 129,129,304 bytes; total bundled wallpaper directory 160,111,826 bytes including preview derivatives and catalogue. Public wallpaper directory 1,692 bytes, original vector and catalogue only. Companion archive 2,742 bytes. Actual source and archived original SHA-256 matched for all 16 media files.

Obsolete Carbon preload removed; no obsolete preload warning was captured. Both real Chrome checks confirmed preloaded local clock font readiness, wallpaper presence and greeting dashboard visibility. Continuous frame-by-frame startup flash/flicker tracking, GPU utilization, total RAM and multi-tab sustained load remain unmeasured.
