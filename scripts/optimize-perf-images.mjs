/**
 * Responsive, modern-format copies of the marketing images (run: node scripts/optimize-perf-images.mjs).
 *
 * - Stock photos (Pexels, free licence) are self-hosted under public/img at the widths actually displayed,
 *   as AVIF + WebP, plus one JPEG fallback.
 * - Logos are resized to 2x their largest displayed size (footer h-20 = 80px tall -> 240px wide).
 * - Faculty cutouts get 360w / 560w WebP variants (2x the card width on phones / desktop).
 * Re-running is safe: outputs are overwritten, sources are never modified.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const pub = (...p) => path.join(root, 'public', ...p);
fs.mkdirSync(pub('img'), { recursive: true });

const stock = [
  { name: 'hero', id: 7972959, widths: [480, 800, 1200, 1600] },
  { name: 'about', id: 7156144, widths: [480, 800, 1200] },
  { name: 'program-o-level', id: 8199151, widths: [480, 800] },
  { name: 'program-igcse', id: 5234745, widths: [480, 800] },
  { name: 'program-gce', id: 8199761, widths: [480, 800] },
  { name: 'program-subject', id: 5896681, widths: [480, 800] },
];

for (const s of stock) {
  const url = `https://images.pexels.com/photos/${s.id}/pexels-photo-${s.id}.jpeg?auto=compress&cs=tinysrgb&w=2000`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const src = Buffer.from(await res.arrayBuffer());
  for (const w of s.widths) {
    const base = sharp(src).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 50, effort: 6 }).toFile(pub('img', `${s.name}-${w}.avif`));
    await base.clone().webp({ quality: 72 }).toFile(pub('img', `${s.name}-${w}.webp`));
  }
  const fallback = s.widths.includes(800) ? 800 : s.widths[s.widths.length - 1];
  await sharp(src).resize({ width: fallback }).jpeg({ quality: 72, mozjpeg: true }).toFile(pub('img', `${s.name}-${fallback}.jpg`));
  console.log('stock', s.name);
}

for (const f of ['aark-logo', 'aark-logo-on-dark']) {
  const img = sharp(pub('brand', `${f}.png`)).resize({ width: 240 });
  // Palette PNG beats WebP for this flat-colour logo (~6 KB vs ~13 KB).
  await img.clone().png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(pub('brand', `${f}-240.png`));
  console.log('logo', f);
}

const facultyFiles = ['', 'mirrored'].flatMap((dir) =>
  fs.existsSync(pub('faculty', dir)) ? fs.readdirSync(pub('faculty', dir)).map((n) => path.join(dir, n)) : [],
);
for (const f of facultyFiles.filter((n) => n.endsWith('.webp') && !/-(360|560)\.webp$/.test(n) && !path.basename(n).startsWith('_'))) {
  for (const w of [360, 560]) {
    await sharp(pub('faculty', f)).resize({ width: w, withoutEnlargement: true }).webp({ quality: 80, alphaQuality: 90 }).toFile(pub('faculty', f.replace(/\.webp$/, `-${w}.webp`)));
  }
}
console.log('faculty done');
