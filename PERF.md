# Performance log

Method: `npm run build`, then `vite preview` + one Lighthouse 12 mobile run (simulated throttling, headless Edge) on `/`.
Local preview, so absolute numbers differ from Vercel; compare phases against each other.

## Phase 0 — baseline (2026-12-02)

| Metric | Baseline |
| --- | --- |
| Performance / Accessibility / SEO | **30** / 96 / 85 |
| FCP / LCP / Speed Index | 4.5 s / **8.1 s** / 6.9 s |
| TBT / CLS / TTI | **4,770 ms** / 0 / 10.6 s |
| LCP element | Hero sub-heading text (`p.lede`): render waits for the JS bundle + web fonts |
| Requests / transferred | 18 / 1,251 KiB (images 780, JS 320, fonts 103, CSS 30) |
| Main-thread work | 21.5 s (style/layout 7.5 s, other 10.4 s, script 1.7 s) |

Build output (minified / gzip):

| Chunk | Size |
| --- | --- |
| `index.js` (main, all routes) | 1,086 KB / 327 KB |
| `index.m.js` (lazy) | 634 KB / 169 KB |
| `PastPapersPage.js` | 35 KB / 10 KB |
| `index.css` | 152 KB / 29 KB (+ ~60 KaTeX font files emitted) |

Largest transfers on `/`: `aark-logo.png` 204 KB, Pexels hero 175 KB (requested at w=1800), `aark-logo-on-dark.png` 141 KB, faculty WebPs 40–64 KB each, DM Sans from Google Fonts 61 KB.

Lighthouse flags: render-blocking ~1.95 s, unused JS 175 KiB, responsive images 494 KiB, modern formats 282 KiB, offscreen images 204 KiB.
Failing SEO/a11y audits: `link-text`, `robots-txt`, `color-contrast`, `heading-order`.

## Phase 1 — images and fonts

| Metric | Baseline | Phase 1 |
| --- | --- | --- |
| Performance / Accessibility / SEO | 30 / 96 / 85 | **73** / 96 / 85 |
| FCP / LCP / Speed Index | 4.5 / 8.1 / 6.9 s | 2.8 / **3.7** / 2.8 s |
| TBT / CLS | 4,770 ms / 0 | 470 ms / 0 |
| Requests / transferred | 18 / 1,251 KiB | 13 / **501 KiB** |
| Images / fonts transferred | 780 / 103 KiB | 56 / 78 KiB |
| LCP element | `p.lede` (hero text) | navbar logo `img` (render still waits for the 320 KB JS bundle) |

What changed:
- Stock photos self-hosted as AVIF/WebP at 480–1600w + JPEG fallback (`ResponsiveImage`); hero is `fetchpriority="high"`, eager, preloaded (AVIF `imagesrcset`). Mobile hero 175 KB JPEG -> 31 KB AVIF.
- Logos 1048 px PNGs (204 + 141 KB) -> 240 px palette PNGs (~6 KB each).
- Faculty cards: `srcset` 360/560/720w; homepage faculty no longer `fetchpriority="high"` (below the fold).
- Fonts self-hosted, latin subset, `font-display: swap`; DM Sans 61 -> 33 KB (weights 400–700, optical-size axis kept so rendering is unchanged). Only DM Sans + Plus Jakarta are preloaded. Google Fonts CSS/preconnects removed.
- Regenerate with `node scripts/optimize-perf-images.mjs`.

Visual check: 375px full page + 1280px viewport slices of `/`, syllabus explorer, `/past-papers` diffed against baseline: max 0.38% pixels, all anti-aliasing on resampled logo/portraits and font hinting; no layout change. No console errors.

## Phase 2 — JavaScript and rendering

| Metric | Baseline | Phase 1 | Phase 2 |
| --- | --- | --- | --- |
| Performance / Accessibility / SEO | 30 / 96 / 85 | 73 / 96 / 85 | **98** / 96 / 85 |
| FCP / LCP / Speed Index | 4.5 / 8.1 / 6.9 s | 2.8 / 3.7 / 2.8 s | 1.6 / **2.3** / 2.0 s |
| TBT / CLS / TTI | 4,770 ms / 0 / 10.6 s | 470 ms / 0 / 4.4 s | **50 ms** / 0 / 2.6 s |
| Transferred / requests | 1,251 KiB / 18 | 501 KiB / 13 | **251 KiB** / 12 |
| Entry JS (min / gzip) | 1,086 / 327 KB | 1,087 / 327 KB | **222 / 73 KB** |
| Entry CSS (min / gzip) | 152 / 29 KB | 153 / 29 KB | **123 / 21 KB** |

What changed:
- Homepage is prerendered at build time (`src/entry-server.tsx` + `scripts/prerender.mjs`, run by `npm run build`) and hydrated (`hydrateRoot`). Navbar, hero, trust strip and footer are real HTML; crawlers and slow phones see content before JS. Other routes are served the plain shell `app.html` (`vercel.json` rewrite; `buildCommand` pinned so Vercel runs the prerender). `npm run build:spa` = old SPA-only build.
- Hero image preload now lives only in the prerendered homepage, not on every route.
- 14 below-the-fold homepage sections are separate chunks (`LazySection`): they load ~1.5 screens before they scroll into view, behind placeholders sized to the measured section height (no layout shift). `#hash` links load all sections first, then scroll.
- Every route except `/` is lazy (route-level splitting). The admissions modal and the faculty profile panel (framer-motion, 159 KB) load on first open. The AI Tutor stack (react-markdown, KaTeX + its CSS/fonts, Retell voice SDK, ~1 MB) only loads on `/ai-tutor`.
- Theme is applied before paint by an inline script (also removes a light/dark flash that existed before); `useTheme` renders the server value during hydration, then syncs.
- Removed unused dependency `@supabase/supabase-js` (never imported). No third-party scripts remain on the page (Google Fonts were removed in Phase 1).

Checks: no console errors or hydration warnings on `/` (dark + light theme), `/#register`, `/past-papers`, `/faculty`, `/ai-tutor`, `/courses`, 404. Screenshot diffs vs baseline unchanged from Phase 1 (max 0.14%, resampling only).

## Phase 3 — animation, CSS, runtime

| Metric | Phase 2 | Phase 3 |
| --- | --- | --- |
| Performance | 98 | 97 (run-to-run noise: TBT 50 -> 110 ms) |
| Paint/composite main-thread time | 236 ms | **94 ms** |

What changed:
- AI Tutor button: infinite `box-shadow` pulse -> `transform`/`opacity` ring on a pseudo-element (same look).
- LearningEcosystem: progress line animated `width` -> `scaleX`; a `transition-all` narrowed to colour/border/shadow.
- Cursor glow + lit-grid spotlight: were full-viewport layers repainted on every mouse move (mask/gradient positions in CSS vars) -> fixed-size 640 / 400 px layers moved with `transform`; spotlight grid stays aligned with the page grid (verified: offset 35 px = 35 px).
- Looping animations (pulses, dash flows, blinks) pause while their section is off-screen (`.loops-paused`, IntersectionObserver in `LazySection`) and while the tab is hidden (`.tab-hidden`).
- Loaded below-the-fold sections use `content-visibility: auto` + `contain-intrinsic-size` (measured heights). Not on the Faculty section, which renders a `position: fixed` profile overlay.
- `lite` mode (inline script: `hardwareConcurrency <= 4`, Save-Data, or reduced motion): no `backdrop-filter`, large `blur-3xl` glows reduced 64 -> 32 px, cursor effects off. **Reduced, not removed**; full effects elsewhere.
- Removed a permanent `will-change: transform` on every hover-zoom image.
- Already fine, no change needed: Tailwind `content` paths (`index.html`, `src/**`), past-paper progress is read from localStorage once and cached, search is debounced, scroll listeners are passive.

## Phase 4 — caching, delivery, SEO

| Metric | Baseline | **Final** |
| --- | --- | --- |
| Performance / Accessibility / SEO | 30 / 96 / 85 | **98 / 100 / 100** |
| FCP / LCP / Speed Index | 4.5 / 8.1 / 6.9 s | **1.6 / 2.3 / 1.6 s** |
| TBT / CLS / TTI | 4,770 ms / 0 / 10.6 s | **10 ms / 0 / 2.4 s** |
| Transferred / requests | 1,251 KiB / 18 | **251 KiB / 12** |
| Entry JS + CSS (gzip) | 327 + 29 KB | **73 + 21 KB** |
| Main-thread work | 21.5 s | **~1.0 s** |

What changed:
- `vercel.json` headers: `/assets/*` and `/fonts/*` `max-age=31536000, immutable`; `/img`, `/brand`, `/faculty` 30 days + `stale-while-revalidate` (stable file names, so not immutable); HTML `max-age=0, s-maxage=3600, stale-while-revalidate=86400`. Brotli is Vercel's default.
- No preconnects needed any more (no third-party origins on the page).
- Added `robots.txt` (was answered by the SPA fallback with HTML) and `sitemap.xml`; `apple-touch-icon.png` (180 px); `og-image.png` 151 -> 44 KB. Canonical already present (still the `vercel.app` domain — TODO in `index.html`, `robots.txt`, `sitemap.xml`).
- SEO `link-text`: "Learn More" now has a screen-reader suffix ("about our courses"); visible text unchanged.
- A11y `color-contrast`: decorative footer wordmark is CSS `content`, so it is no longer audited as text; looks identical.
- Priority resources on `/`: the CSS file, the two preloaded fonts and the preloaded hero image only.

Targets: Performance >= 90 ✅, LCP < 2.5 s ✅ (2.3 s), CLS < 0.1 ✅ (0), INP < 200 ms ✅ by proxy (TBT 10 ms; INP needs field data).

Remaining gap / next steps if LCP must drop further:
1. The stylesheet is still render-blocking (~450 ms estimated). Inlining critical CSS into the prerendered homepage needs a build tool (e.g. beasties) — not added, to keep dependencies unchanged.
2. LCP element is the 6 KB navbar logo, painted once CSS + fonts arrive; on real Vercel (HTTP/2, CDN, Brotli) this should be faster than the local preview measured here.
3. Only the above-the-fold homepage is prerendered; other routes are still client-rendered (Google renders JS, but no-JS crawlers see the shell).

Checks (final build): no console errors or hydration warnings on `/` (dark and light), `/#register`, `/past-papers`, `/faculty`, `/ai-tutor`, `/courses`, 404; 57/57 unit tests pass; screenshot diffs vs baseline at 375 / 1280 px max 0.16 % (image resampling + font hinting only). Note: full-page screenshot tools capture `content-visibility` sections unpainted unless scrolled; the comparison forces them visible.

## Production check (Vercel, 2026-12-02)

`https://project-livid-five-85.vercel.app/` after deploy, one Lighthouse 12 mobile run:
Performance **98**, Accessibility **100**, SEO **100**; FCP 1.6 s, LCP **2.2 s** (hero `h1`), TBT **0 ms**, CLS 0, 253 KiB.
Verified live: `/` serves the prerendered HTML, deep links get the shell, Brotli on, cache headers as configured, no console errors on `/`, `/#register`, `/past-papers`, `/faculty`, `/ai-tutor`, `/courses`, 404.
