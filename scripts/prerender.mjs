/**
 * Build-time prerender of the homepage (runs after `vite build` + the SSR build; see package.json "build").
 *
 * - dist/app.html  = the untouched SPA shell, served for every other route (vercel.json rewrite).
 * - dist/index.html = shell + server-rendered "/" (hydrated by main.tsx) + the hero image preload.
 * Only above-the-fold sections render on the server; the rest are LazySection placeholders.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = process.cwd();
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
const { render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
if (!shell.includes('<div id="root"></div>')) throw new Error('prerender: <div id="root"></div> not found in dist/index.html');
fs.writeFileSync(path.join(dist, 'app.html'), shell);

const html = render('/');
const heroPreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="/img/hero-480.avif 480w, /img/hero-800.avif 800w, /img/hero-1200.avif 1200w, /img/hero-1600.avif 1600w" imagesizes="(min-width: 1280px) 800px, (min-width: 1024px) 64vw, calc(100vw - 2.5rem)" fetchpriority="high" />`;
// If a host ever serves this file for another path, drop the homepage markup before it paints.
const guard = `<script>(function(){var r=document.getElementById('root');if(location.pathname!==r.getAttribute('data-prerendered')){r.innerHTML='';r.removeAttribute('data-prerendered')}})()</script>`;

const page = shell
  .replace('<title>', `${heroPreload}\n    <title>`)
  .replace('<div id="root"></div>', `<div id="root" data-prerendered="/">${html}</div>${guard}`);
fs.writeFileSync(path.join(dist, 'index.html'), page);
fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`prerendered / (${Math.round(html.length / 1024)} KB of HTML)`);
