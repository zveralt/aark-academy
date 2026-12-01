/**
 * Face measurement → writes frame { scale, x, y, clip } into faculty.ts
 *
 * Scale: previous (pre-zoom) baseline × 0.95 — never grows to hide edges.
 * Bands/lines: per-teacher clip-path inset; stage navy shows through.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import * as tf from '@tensorflow/tfjs';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import * as blazeface from '@tensorflow-models/blazeface';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const facultyTs = path.join(root, 'src/data/faculty.ts');
const framedDir = path.join(root, 'public/faculty/framed');

const TARGET_EYE_Y = 0.3;
/** Pre-zoom scales from the last good measure (MIN_SCALE 1.12 run). */
const BASELINE_SCALE = {
  'abid-ali-umang': 1.316,
  'adeel-jatoi': 1.681,
  'adeel-paperwala': 1.372,
  'ahmed-bawany': 1.355,
  'ali-hassan': 1.727,
  'anees-masood': 1.351,
  'asif-farooq': 1.27,
  'babar-hussain': 1.438,
  'fahad-asif': 1.414,
  'faizan-ahmed-faiz': 1.225,
  'faizan-fazal': 1.496,
  'ghazi-hassan': 1.442,
  'haisam-javed': 1.446,
  'jalal-azam': 1.414,
  'kamran-ghulam': 1.319,
  'kashif-ismail': 1.194,
  'khurram-ghazali': 1.366,
  'm-ali-khan': 1.259,
  'rehan-rehman': 1.12,
  'rohail-ahmed': 1.353,
  'saad-pancha': 1.324,
  'saeed-surti': 1.335,
  'sami-khatri': 1.356,
  'samiullah-pathan': 1.342,
  'umer-soni': 1.332,
  'usama-rasheed': 1.336,
  'yahya-khan': 1.287,
  'yousuf-panwala': 1.214,
  'zafar-ali-khan': 1.378,
  'zain-merchant': 1.331,
};
const ZOOM_OUT = 0.95;

const require = createRequire(import.meta.url);
const wasmDir = path.join(
  path.dirname(require.resolve('@tensorflow/tfjs-backend-wasm/package.json')),
  'dist',
);
setWasmPaths(wasmDir + path.sep);

function parseRoster(src) {
  const members = [];
  const re =
    /id:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?image:\s*(?:cutout\('([^']+)'\)|framed\('([^']+)'\)|'([^']+)')/g;
  let m;
  while ((m = re.exec(src))) {
    members.push({
      id: m[1],
      name: m[2],
      file: m[3] || m[4] || null,
      imagePath: m[5] || null,
    });
  }
  return members;
}

function eyeYFromLandmarks(landmarks) {
  if (!landmarks || landmarks.length < 2) return null;
  return (landmarks[0][1] + landmarks[1][1]) / 2;
}

function imgYToStage(imgY, scale, yFrac) {
  return 1 - (1 - imgY) * scale + yFrac;
}

function imgXToStage(imgX, scale, xFrac) {
  return 0.5 + (imgX - 0.5) * scale + xFrac;
}

async function detectEdgeBands(filePath) {
  const { data, info } = await sharp(filePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const ch = info.channels;
  const get = (x, y) => {
    const i = (y * w + x) * ch;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const lum = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

  // Only thin edge seams (not the circular head glow).
  const edgeL = lum(get(2, 2));
  const cx = Math.floor(w / 2);
  let top = 0;
  const maxTop = Math.floor(h * 0.035);
  for (let y = 0; y < maxTop; y++) {
    const row = [];
    for (let x = Math.floor(w * 0.25); x < Math.floor(w * 0.75); x += 3) {
      row.push(lum(get(x, y)));
    }
    const avg = row.reduce((a, b) => a + b, 0) / row.length;
    if (avg > edgeL + 6 && avg < edgeL + 55) top = y + 1;
    else if (top > 0 && avg <= edgeL + 5) break;
  }

  const rowY = Math.floor(h * 0.08);
  let left = 0;
  let right = 0;
  const maxSide = Math.floor(w * 0.04);
  const midL = lum(get(Math.floor(w * 0.15), rowY));
  for (let x = 0; x < maxSide; x++) {
    const L = lum(get(x, rowY));
    if (L < midL - 8) left = x + 1;
  }
  for (let x = 0; x < maxSide; x++) {
    const xi = w - 1 - x;
    const L = lum(get(xi, rowY));
    if (L < midL - 8) right = x + 1;
  }

  let bottom = 0;
  const maxBot = Math.floor(h * 0.025);
  for (let y = 0; y < maxBot; y++) {
    const yi = h - 1 - y;
    const L = lum(get(cx, yi));
    if (L > edgeL + 12 && L < edgeL + 50) bottom = y + 1;
  }

  return {
    top: top / h,
    right: right / w,
    bottom: bottom / h,
    left: left / w,
  };
}

function computeFrame(det, scale) {
  const eyeFrac = det.eyeY / det.imgH;
  const cxFrac = det.faceCx / det.imgW;
  const faceH = (det.faceBottom - det.faceTop) / det.imgH;

  let yFrac = TARGET_EYE_Y - (1 - (1 - eyeFrac) * scale);
  if (yFrac < 0) yFrac = 0;

  const xFrac = -(cxFrac - 0.5) * scale;
  const pct = (v) => `${Math.round(v * 1000) / 10}%`;

  return {
    scale: Math.round(scale * 1000) / 1000,
    x: pct(xFrac),
    y: pct(yFrac),
    eyeY: 1 - (1 - eyeFrac) * scale + yFrac,
    faceH: faceH * scale,
  };
}

async function detectFace(model, filePath) {
  const { data, info } = await sharp(filePath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const tensor = tf.tensor3d(data, [info.height, info.width, 3]);
  try {
    const preds = await model.estimateFaces(tensor, false);
    if (!preds?.length) return null;
    const face = preds.reduce((a, b) => {
      const ah = a.bottomRight[1] - a.topLeft[1];
      const bh = b.bottomRight[1] - b.topLeft[1];
      return bh > ah ? b : a;
    });
    return {
      faceTop: face.topLeft[1],
      faceBottom: face.bottomRight[1],
      faceCx: (face.topLeft[0] + face.bottomRight[0]) / 2,
      eyeY:
        eyeYFromLandmarks(face.landmarks) ??
        face.topLeft[1] + (face.bottomRight[1] - face.topLeft[1]) * 0.42,
      imgW: info.width,
      imgH: info.height,
    };
  } finally {
    tensor.dispose();
  }
}

function resolveFilePath(m) {
  if (m.file) {
    // cutout('path') or framed('file') — cutouts live under public/faculty
    const cutoutPath = path.join(root, 'public/faculty', m.file);
    if (fs.existsSync(cutoutPath)) return cutoutPath;
    const framedPath = path.join(framedDir, m.file);
    if (fs.existsSync(framedPath)) return framedPath;
  }
  if (m.imagePath) {
    return path.join(root, 'public', m.imagePath.replace(/^\//, '').split('?')[0]);
  }
  return null;
}

function patchFacultyTs(src, framesById) {
  let out = src.replace(
    /export type PortraitFrame = \{[\s\S]*?\};/,
    `export type PortraitFrame = {
  /** Cover zoom — baseline×0.95; never raised to hide edges. */
  scale: number;
  /** Horizontal nudge, e.g. '0%' or '2%'. */
  x: string;
  /** Vertical nudge after scale so eyes sit on the shared eye line. */
  y: string;
};`,
  );

  out = out.replace(
    /(id:\s*'([^']+)'[\s\S]*?frame:\s*)\{[^}]+\}/g,
    (full, prefix, id) => {
      const f = framesById[id];
      if (!f) return full;
      return `${prefix}{ scale: ${f.scale}, x: '${f.x.replace('%', '')}%', y: '${f.y.replace('%', '')}%' }`;
    },
  );

  const kf = framesById['kamran-ghulam'];
  out = out.replace(
    /id: 'kamran-ghulam',[\s\S]*?frame: \{[^}]+\}/,
    `id: 'kamran-ghulam',
    slug: 'kamran-ghulam',
    name: 'Kamran Ghulam',
    image: '/faculty/Kamran Ghulam.png?v=23',
    sourceImage: '/faculty/Kamran Ghulam.png',
    subject: null,
    objectPosition: '50% 50%',
    portrait: { scale: 1.08, offsetX: 0, offsetY: -35, mirrored: false },
    frame: { scale: ${kf?.scale ?? 1.253}, x: '${(kf?.x ?? '0%').replace('%', '')}%', y: '${(kf?.y ?? '0%').replace('%', '')}%' }`,
  );

  out = out.replace(
    /export const mirroredFacultyImages = \[[\s\S]*?\];/,
    `export const mirroredFacultyImages = [
  'Jalal Azam.png',
  'Faizan Ahmed Faiz.png',
  'Haisam Javed.png',
  'Rehan Rehman.png',
  'M Ali Khan.png',
];`,
  );

  return out;
}

async function main() {
  await tf.setBackend('wasm');
  await tf.ready();

  const model = await blazeface.load();
  const src = fs.readFileSync(facultyTs, 'utf8');
  const roster = parseRoster(src);

  const framesById = {};
  const table = [];
  const failed = [];

  for (const m of roster) {
    const filePath = resolveFilePath(m);
    if (!filePath || !fs.existsSync(filePath)) {
      failed.push({ ...m, reason: 'missing file' });
      continue;
    }
    const baseline = BASELINE_SCALE[m.id];
    if (!baseline) {
      failed.push({ ...m, reason: 'no baseline scale' });
      continue;
    }
    const scale = Math.round(baseline * ZOOM_OUT * 1000) / 1000;
    const det = await detectFace(model, filePath);
    if (!det) {
      failed.push({ ...m, reason: 'no face' });
      continue;
    }
    const frame = computeFrame(det, scale);
    framesById[m.id] = frame;
    table.push({
      id: m.id,
      scale: frame.scale,
      x: frame.x,
      y: frame.y,
      eyeY: frame.eyeY * 100,
      faceH: frame.faceH * 100,
    });
  }

  if (failed.length) {
    console.error('\nFAILED:');
    for (const f of failed) console.error(` - ${f.name} (${f.id}): ${f.reason}`);
  }

  console.log('\nTABLE:');
  console.log(
    'id'.padEnd(22),
    'eyeY'.padStart(6),
    'faceH'.padStart(7),
    'scale'.padStart(7),
    'x'.padStart(7),
    'y'.padStart(7),
    );
  for (const r of table) {
    console.log(
      r.id.padEnd(22),
      r.eyeY.toFixed(1).padStart(6),
      r.faceH.toFixed(1).padStart(7),
      String(r.scale).padStart(7),
      r.x.padStart(7),
      r.y.padStart(7),
    );
  }

  if (table.length) {
    const eyes = table.map((r) => r.eyeY);
    const faces = table.map((r) => r.faceH);
    const scales = table.map((r) => r.scale);
    console.log(
      `\neyeY spread: ${(Math.max(...eyes) - Math.min(...eyes)).toFixed(2)}pp | faceH spread: ${(Math.max(...faces) - Math.min(...faces)).toFixed(2)}pp | scale max: ${Math.max(...scales)} (baseline max was ${Math.max(...Object.values(BASELINE_SCALE))})`,
    );
  }

  if (failed.length === 0 && table.length === roster.length) {
    fs.writeFileSync(facultyTs, patchFacultyTs(src, framesById));
    console.log(`\nWrote ${table.length} frames → src/data/faculty.ts`);
  } else {
    console.error('\nDid not write (incomplete).');
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
