/**
 * Build-time prerender (runs after `vite build` + the SSR build; see package.json "build").
 *
 * - dist/app.html = the untouched SPA shell, served for every route that is not prerendered (vercel.json rewrite).
 * - One HTML file per route in `prerenderRoutes` (src/entry-server.tsx): "/" -> dist/index.html,
 *   "/faculty" -> dist/faculty/index.html, ... Each carries the server-rendered page (hydrated by main.tsx), its own
 *   title / description / canonical, and a modulepreload for its page chunk so that JS downloads alongside the entry.
 * - The CSS that page's markup uses is inlined (beasties); the full stylesheet then loads without blocking paint.
 * On the homepage only above-the-fold sections render on the server; the rest are LazySection placeholders.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import Beasties from 'beasties';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const { render, prerenderRoutes } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!shell.includes('<div id="root"></div>')) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');
fs.writeFileSync(path.join(dist, 'app.html'), shell);

// Which source file renders each route (must match pageFor in src/routes.tsx).
const PAGE_SOURCES = [
  [/^\/about$/, 'src/pages/AboutPage.tsx'],
  [/^\/courses$/, 'src/pages/CoursesPage.tsx'],
  [/^\/courses\/(o-level|a-level)\/[^/]+$/, 'src/pages/CoursePage.tsx'],
  [/^\/faculty(\/(o-level|a-level))?$/, 'src/pages/FacultyPage.tsx'],
  [/^\/contact$/, 'src/pages/ContactPage.tsx'],
  [/^\/past-papers$/, 'src/pages/PastPapersPage.tsx'],
];

const manifestPath = path.join(dist, '.vite', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const entryKey = Object.keys(manifest).find((key) => manifest[key].isEntry);
if (!entryKey) throw new Error('prerender: no entry chunk in the Vite manifest');

/** A chunk and everything it statically imports. */
function chunkClosure(key, seen = new Set()) {
  if (seen.has(key) || !manifest[key]) return seen;
  seen.add(key);
  for (const dep of manifest[key].imports ?? []) chunkClosure(dep, seen);
  return seen;
}
const inEntry = chunkClosure(entryKey);

/** <link> tags for a page chunk that the entry chunk does not already load. */
function pageAssetLinks(route) {
  const source = PAGE_SOURCES.find(([pattern]) => pattern.test(route))?.[1];
  if (!source) return '';
  if (!manifest[source]) throw new Error(`prerender: ${source} is not in the Vite manifest`);
  const links = [];
  for (const key of chunkClosure(source)) {
    if (inEntry.has(key)) continue;
    links.push(`<link rel="modulepreload" crossorigin href="/${manifest[key].file}" />`);
    for (const css of manifest[key].css ?? []) links.push(`<link rel="stylesheet" crossorigin href="/${css}" />`);
  }
  return links.join('\n    ');
}

const heroPreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="/img/hero-480.avif 480w, /img/hero-800.avif 800w, /img/hero-1200.avif 1200w, /img/hero-1600.avif 1600w" imagesizes="(min-width: 1280px) 800px, (min-width: 1024px) 64vw, calc(100vw - 2.5rem)" fetchpriority="high" />`;

// If a host serves this file for another URL (or "?query" on a non-home page), drop the markup before it paints.
// Mirrors the check in src/main.tsx.
const guard = `<script>(function(){var r=document.getElementById('root'),p=r.getAttribute('data-prerendered');if(location.pathname!==p||(p!=='/'&&location.search)){r.innerHTML='';r.removeAttribute('data-prerendered')}})()</script>`;

const escapeAttr = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escapeText = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Replace exactly one occurrence of `pattern` in the shell head (so a changed index.html fails the build loudly). */
function replaceOnce(html, pattern, replacement, label) {
  const matches = html.match(new RegExp(pattern.source, 'g'));
  if (!matches || matches.length !== 1) throw new Error(`prerender: expected one ${label} in index.html, found ${matches?.length ?? 0}`);
  return html.replace(pattern, replacement);
}

// Critical CSS. The run sees <html class="dark lite"> so that dark-theme and low-end-device rules for the page's
// markup are inlined too (they only apply when the theme script sets those classes).
const beasties = new Beasties({
  path: dist,
  publicPath: '/',
  preload: 'media',
  pruneSource: false,
  inlineFonts: false,
  preloadFonts: false,
  reduceInlineStyles: false,
  logLevel: 'warn',
});
const HTML_TAG = '<html lang="en">';
const HTML_TAG_THEMED = '<html lang="en" class="dark lite">';
async function inlineCriticalCss(html) {
  if (!html.includes(HTML_TAG)) throw new Error(`prerender: ${HTML_TAG} not found in index.html`);
  const out = await beasties.process(html.replace(HTML_TAG, HTML_TAG_THEMED));
  // beasties also tags <html> with data-beasties-container; put the original tag back.
  const themedTag = /<html lang="en" class="dark lite"[^>]*>/;
  if (!themedTag.test(out)) throw new Error('prerender: <html> tag not found after inlining critical CSS');
  return out.replace(themedTag, HTML_TAG);
}

const canonicalBase = shell.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (!canonicalBase) throw new Error('prerender: canonical link not found in index.html');

for (const route of prerenderRoutes) {
  const body = await render(route.path);
  const url = new URL(route.path, canonicalBase).href;
  const title = escapeAttr(route.title);
  const description = escapeAttr(route.description);

  let page = shell;
  page = replaceOnce(page, /<title>[^<]*<\/title>/, `<title>${escapeText(route.title)}</title>`, '<title>');
  page = replaceOnce(page, /<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${description}" />`, 'meta description');
  page = replaceOnce(page, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`, 'og:title');
  page = replaceOnce(page, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`, 'og:description');
  page = replaceOnce(page, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`, 'og:url');
  page = replaceOnce(page, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`, 'twitter:title');
  page = replaceOnce(page, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`, 'twitter:description');
  page = replaceOnce(page, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`, 'canonical');

  const headExtras = [route.path === '/' ? heroPreload : '', pageAssetLinks(route.path)].filter(Boolean).join('\n    ');
  if (headExtras) page = page.replace('</head>', `  ${headExtras}\n  </head>`);
  page = page.replace('<div id="root"></div>', `<div id="root" data-prerendered="${route.path}">${body}</div>${guard}`);

  const file = route.path === '/' ? path.join(dist, 'index.html') : path.join(dist, ...route.path.split('/').filter(Boolean), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const final = await inlineCriticalCss(page);
  fs.writeFileSync(file, final);
  const inlined = (final.match(/<style>([\s\S]*?)<\/style>/g) ?? []).join('').length;
  console.log(`prerendered ${route.path.padEnd(28)} ${String(Math.round(body.length / 1024)).padStart(4)} KB of HTML, ${String(Math.round(inlined / 1024)).padStart(3)} KB critical CSS`);
}

fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true });
fs.rmSync(ssrDir, { recursive: true, force: true });
