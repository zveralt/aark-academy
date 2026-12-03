/**
 * Watermarked copies of every Past Paper Hub file, served from /papers/.
 *
 *   npx tsx scripts/watermark-papers.mjs           # fetch + stamp files not yet in public/papers
 *   npx tsx scripts/watermark-papers.mjs --force   # re-stamp everything
 *
 * Source files are Cambridge's (cambridgeinternational.org/Images/<name>); src/data/pastPapers.ts
 * lists them by file name. Each page gets a faint tiled diagonal "AARK ACADEMY" mark and a footer
 * strip (logo, "Source: Cambridge International", file label). Cambridge's own copyright lines are
 * left untouched.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { CIE_SOURCE, pastPapers } from '../src/data/pastPapers.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public/papers');
const force = process.argv.includes('--force');
const SESSION = { 'Feb/Mar': 'Feb/March', 'May/Jun': 'May/June', 'Oct/Nov': 'Oct/Nov' };
const KIND = { qpUrl: 'Question Paper', msUrl: 'Mark Scheme', insertUrl: 'Insert', erUrl: 'Examiner Report' };

const NAVY = rgb(0.055, 0.227, 0.361);
const CRIMSON = rgb(0.906, 0.118, 0.247);
const GREY = rgb(0.42, 0.45, 0.5);

/** file name → footer label, from the paper data. */
function manifest() {
  const files = new Map();
  for (const p of pastPapers) {
    const code = `${p.code}/${p.variant === 0 ? `0${p.paper}` : `${p.paper}${p.variant}`}`;
    for (const key of Object.keys(KIND)) {
      const url = p[key];
      if (!url || !url.startsWith('/papers/')) continue;
      const name = url.slice('/papers/'.length);
      const label = key === 'erUrl'
        ? `${p.code} ${p.subject} Examiner Report · ${SESSION[p.session]} ${p.year}`
        : `${code} ${KIND[key]} · ${SESSION[p.session]} ${p.year}`;
      if (!files.has(name)) files.set(name, label);
    }
  }
  return files;
}

async function stamp(bytes, label, logoPng) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const logo = await doc.embedPng(logoPng);

  for (const page of doc.getPages()) {
    // Draw in the page's *displayed* frame (u right, v up), so pages with /Rotate get an upright
    // mark and a footer along the edge the reader sees at the bottom.
    const box = page.getMediaBox();
    const r = (((page.getRotation().angle % 360) + 360) % 360);
    const W = box.width;
    const H = box.height;
    const width = r % 180 ? H : W;
    const height = r % 180 ? W : H;
    const at = (u, v) => {
      const [x, y] = r === 90 ? [W - v, u] : r === 180 ? [W - u, H - v] : r === 270 ? [v, H - u] : [u, v];
      return { x: box.x + x, y: box.y + y };
    };
    const turn = (deg = 0) => degrees(deg + r);

    // Tiled diagonal mark at 5% opacity (PapaCambridge uses ~5.5%), faint enough to read through.
    const text = 'AARK ACADEMY';
    const size = Math.max(22, Math.min(width, height) * 0.05);
    const tw = bold.widthOfTextAtSize(text, size);
    const stepX = tw + size * 3;
    const stepY = size * 7.5;
    for (let v = -height * 0.2; v < height * 1.2; v += stepY) {
      const shift = (Math.round(v / stepY) % 2) * (stepX / 2);
      for (let u = -width * 0.3 + shift; u < width * 1.1; u += stepX) {
        page.drawText(text, { ...at(u, v), size, font: bold, color: NAVY, opacity: 0.05, rotate: turn(30) });
      }
    }

    // Footer strip along the displayed bottom edge.
    const strip = 15;
    page.drawRectangle({ ...at(0, 0), width, height: strip, color: rgb(1, 1, 1), opacity: 0.92, rotate: turn() });
    page.drawLine({ start: at(0, strip), end: at(width, strip), thickness: 0.4, color: CRIMSON, opacity: 0.7 });
    const lh = 9;
    const lw = (logo.width / logo.height) * lh;
    page.drawImage(logo, { ...at(14, 3), width: lw, height: lh, rotate: turn() });
    const left = 'Aark Academy Online  ·  Source: Cambridge International Education';
    page.drawText(left, { ...at(14 + lw + 6, 4.6), size: 6.2, font: regular, color: GREY, rotate: turn() });
    const rw = bold.widthOfTextAtSize(label, 6.2);
    page.drawText(label, { ...at(width - 14 - rw, 4.6), size: 6.2, font: bold, color: NAVY, rotate: turn() });
  }

  doc.setProducer('Aark Academy past paper pipeline');
  doc.setCreator('Aark Academy Online');
  doc.setSubject(`${label}. Source: Cambridge International Education. © UCLES.`);
  return doc.save({ useObjectStreams: true });
}

const logoPng = await sharp(path.join(root, 'public/brand/aark-logo.png')).ensureAlpha().resize({ height: 120 }).png().toBuffer();
fs.mkdirSync(outDir, { recursive: true });
const files = manifest();
let done = 0;
for (const [name, label] of files) {
  const out = path.join(outDir, name);
  if (!force && fs.existsSync(out)) continue;
  const res = await fetch(CIE_SOURCE + name, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  const src = new Uint8Array(await res.arrayBuffer());
  const stamped = await stamp(src, label, logoPng);
  fs.writeFileSync(out, stamped);
  done++;
  console.log(`${name}  ${(src.length / 1024).toFixed(0)}KB → ${(stamped.length / 1024).toFixed(0)}KB  ${label}`);
}
console.log(`${done} stamped, ${files.size} total in public/papers`);
