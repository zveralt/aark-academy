/**
 * Build display WebP cutouts from master PNGs.
 *
 * Masters stay under /public/faculty (for measure scripts).
 * Cards load /public/faculty/*.webp — same path, .webp extension.
 *
 * Usage: node scripts/optimize-faculty-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const facultyDir = path.join(root, 'public', 'faculty');
const facultyTs = path.join(root, 'src', 'data', 'faculty.ts');

/** Max longest edge for 2× retina card (~450 CSS px). */
const MAX_EDGE = 900;
const WEBP_QUALITY = 78;
const WEBP_ALPHA_QUALITY = 85;

function collectCutoutFiles(src) {
  const files = new Set();
  const re = /cutout\('([^']+)'\)/g;
  let m;
  while ((m = re.exec(src))) files.add(m[1]);
  return [...files];
}

async function optimizeOne(relPng) {
  const input = path.join(facultyDir, relPng);
  if (!fs.existsSync(input)) {
    return { relPng, ok: false, reason: 'missing' };
  }

  const outRel = relPng.replace(/\.png$/i, '.webp');
  const output = path.join(facultyDir, outRel);
  fs.mkdirSync(path.dirname(output), { recursive: true });

  const meta = await sharp(input).metadata();
  const width = meta.width || MAX_EDGE;
  const height = meta.height || MAX_EDGE;
  const longest = Math.max(width, height);
  const resize =
    longest > MAX_EDGE
      ? {
          width: width >= height ? MAX_EDGE : undefined,
          height: height > width ? MAX_EDGE : undefined,
          fit: 'inside',
          withoutEnlargement: true,
        }
      : null;

  let pipeline = sharp(input).ensureAlpha();
  if (resize) pipeline = pipeline.resize(resize);

  const { size } = await pipeline
    .webp({
      quality: WEBP_QUALITY,
      alphaQuality: WEBP_ALPHA_QUALITY,
      effort: 6,
      smartSubsample: true,
    })
    .toFile(output);

  const inSize = fs.statSync(input).size;
  return {
    relPng,
    outRel,
    ok: true,
    inKb: Math.round(inSize / 1024),
    outKb: Math.round(size / 1024),
    ratio: Math.round((100 * size) / inSize),
  };
}

async function main() {
  const src = fs.readFileSync(facultyTs, 'utf8');
  const files = collectCutoutFiles(src);
  if (!files.length) {
    console.error('No cutout() paths found in faculty.ts');
    process.exit(1);
  }

  console.log(`Optimising ${files.length} faculty cutouts → WebP @ max ${MAX_EDGE}px\n`);

  const results = [];
  for (const file of files) {
    const result = await optimizeOne(file);
    results.push(result);
    if (!result.ok) {
      console.log(`FAIL  ${file} (${result.reason})`);
      continue;
    }
    console.log(
      `OK    ${result.outRel.padEnd(48)} ${String(result.inKb).padStart(5)}KB → ${String(result.outKb).padStart(4)}KB  (${result.ratio}%)`,
    );
  }

  const ok = results.filter((r) => r.ok);
  const inTotal = ok.reduce((s, r) => s + r.inKb, 0);
  const outTotal = ok.reduce((s, r) => s + r.outKb, 0);
  console.log(
    `\nDone: ${ok.length}/${files.length}  ${inTotal}KB → ${outTotal}KB  (−${Math.round(100 - (100 * outTotal) / inTotal)}%)`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
