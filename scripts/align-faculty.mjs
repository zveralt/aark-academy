/**
 * Uniform faculty portraits: same face size, same eye line, face centred, on every card.
 *
 *   node scripts/align-faculty.mjs          # measure and print, change nothing
 *   node scripts/align-faculty.mjs --write  # write each member's `frame` into src/data/faculty.ts
 *
 * Face landmarks come from BlazeFace on the full cutout (composited on the stage navy). The
 * frame is then solved for the card's real rendering (see .faculty-portrait-img in index.css):
 * a 3:4 stage, the image `object-fit: cover` + `object-position: center bottom`, then
 * `translate(x, y) scale(s)` about the bottom centre, with translate % of the stage box.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import * as tf from '@tensorflow/tfjs';
import { setWasmPaths } from '@tensorflow/tfjs-backend-wasm';
import * as blazeface from '@tensorflow-models/blazeface';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const facultyTs = path.join(root, 'src/data/faculty.ts');
const write = process.argv.includes('--write');

/** Targets, as fractions of the stage height: eye line, and face size (see faceSize). */
const TARGET_EYE_Y = Number(process.env.EYE_Y ?? 0.3);
const TARGET_FACE = Number(process.env.FACE ?? 0.141);
const STAGE_W = 3;
const STAGE_H = 4;

const require = createRequire(import.meta.url);
setWasmPaths(path.join(path.dirname(require.resolve('@tensorflow/tfjs-backend-wasm/package.json')), 'dist') + path.sep);

function roster(src) {
  const out = [];
  const re = /id:\s*'([^']+)'[\s\S]*?image:\s*cutout\('([^']+)'\)/g;
  let m;
  while ((m = re.exec(src))) out.push({ id: m[1], file: m[2].replace(/\.png$/i, '.webp') });
  return out;
}

async function landmarks(model, file) {
  const { data, info } = await sharp(file).flatten({ background: '#0a1528' }).raw().toBuffer({ resolveWithObject: true });
  const t = tf.tensor3d(data, [info.height, info.width, 3]);
  try {
    const preds = await model.estimateFaces(t, false);
    if (!preds?.length) return null;
    const f = preds.reduce((a, b) => (b.bottomRight[1] - b.topLeft[1] > a.bottomRight[1] - a.topLeft[1] ? b : a));
    const [re, le, , mouth] = f.landmarks;
    const n = ([x, y]) => [x / info.width, y / info.height];
    const headWidth = await silhouetteWidth(file, (re[0] + le[0]) / 2, (re[1] + le[1]) / 2);
    return { w: info.width, h: info.height, rightEye: n(re), leftEye: n(le), mouth: n(mouth), headWidth };
  } finally {
    t.dispose();
  }
}

/**
 * Width (fraction of image width) of the opaque cut-out at the eye line, i.e. the head across
 * the temples/ears. Median over a few rows around the eyes; walks out from the eye midpoint.
 */
async function silhouetteWidth(file, cx, cy) {
  const { data, info } = await sharp(file).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const widths = [];
  for (let dy = -6; dy <= 6; dy += 2) {
    const y = Math.round(cy + dy);
    const row = y * info.width;
    let l = Math.round(cx);
    let r = Math.round(cx);
    while (l > 0 && data[row + l - 1] > 128) l--;
    while (r < info.width - 1 && data[row + r + 1] > 128) r++;
    widths.push(r - l);
  }
  widths.sort((a, b) => a - b);
  return widths[Math.floor(widths.length / 2)] / info.width;
}

/** Image fraction (u, v) → untransformed stage position, for cover + center bottom. */
function coverPoint(u, v, iw, ih) {
  const k = Math.max(STAGE_W / iw, STAGE_H / ih);
  const dw = iw * k;
  const dh = ih * k;
  return [(STAGE_W - dw) / 2 + u * dw, STAGE_H - dh + v * dh];
}

/**
 * Face size on the untransformed stage, blending two measures that fail on different people:
 * - landmarks: mean of eye-to-mouth height and eye spacing (thrown off by smiles, white beards);
 * - head: silhouette width at the eye line (thrown off by full hair at the sides).
 * The geometric mean of the two (head rescaled to landmark units) keeps either error to half.
 */
const EYE_SPACING_TO_MOUTH = 0.81;
const HEAD_TO_LANDMARKS = 2.4; // roster median of head width ÷ landmark size
function faceSize(lm) {
  const [ax, ey] = coverPoint(lm.rightEye[0], (lm.rightEye[1] + lm.leftEye[1]) / 2, lm.w, lm.h);
  const [bx] = coverPoint(lm.leftEye[0], lm.leftEye[1], lm.w, lm.h);
  const [, my] = coverPoint(lm.mouth[0], lm.mouth[1], lm.w, lm.h);
  const landmarkSize = ((my - ey) + Math.abs(bx - ax) / EYE_SPACING_TO_MOUTH) / 2;
  const head = (lm.headWidth * lm.w * Math.max(STAGE_W / lm.w, STAGE_H / lm.h)) / HEAD_TO_LANDMARKS;
  return Math.sqrt(landmarkSize * head);
}

function solve(lm) {
  const eyeU = (lm.rightEye[0] + lm.leftEye[0]) / 2;
  const eyeV = (lm.rightEye[1] + lm.leftEye[1]) / 2;
  const [ex, ey] = coverPoint(eyeU, eyeV, lm.w, lm.h);
  const s = (TARGET_FACE * STAGE_H) / faceSize(lm);
  const tx = -(s * (ex - STAGE_W / 2)) / STAGE_W;
  const ty = (TARGET_EYE_Y * STAGE_H - STAGE_H - s * (ey - STAGE_H)) / STAGE_H;
  return { s, tx, ty };
}

/** Where the current frame puts the eyes and how big the face is, for the report. */
function current(lm, frame) {
  const eyeU = (lm.rightEye[0] + lm.leftEye[0]) / 2;
  const eyeV = (lm.rightEye[1] + lm.leftEye[1]) / 2;
  const [ex, ey] = coverPoint(eyeU, eyeV, lm.w, lm.h);
  const Y = (STAGE_H + frame.s * (ey - STAGE_H) + frame.ty * STAGE_H) / STAGE_H;
  const X = (STAGE_W / 2 + frame.s * (ex - STAGE_W / 2) + frame.tx * STAGE_W) / STAGE_W;
  return { eyeY: Y, eyeX: X, face: (frame.s * faceSize(lm)) / STAGE_H };
}

function readFrame(src, id) {
  const block = src.slice(src.indexOf(`id: '${id}'`));
  const m = block.match(/frame:\s*\{\s*scale:\s*([0-9.]+),\s*x:\s*'(-?[0-9.]+)%',\s*y:\s*'(-?[0-9.]+)%'/);
  return m ? { s: +m[1], tx: +m[2] / 100, ty: +m[3] / 100 } : null;
}

await tf.setBackend('wasm');
await tf.ready();
const model = await blazeface.load();
let src = fs.readFileSync(facultyTs, 'utf8');
const rows = [];
for (const { id, file } of roster(src)) {
  const lm = await landmarks(model, path.join(root, 'public/faculty', file));
  if (!lm) {
    console.log(`${id.padEnd(18)} NO FACE — frame left as is`);
    continue;
  }
  const before = readFrame(src, id);
  const now = before ? current(lm, before) : null;
  const next = solve(lm);
  rows.push({ id, now, next });
  console.log(
    `${id.padEnd(18)} now eyeY ${now?.eyeY.toFixed(3)} eyeX ${now?.eyeX.toFixed(3)} face ${now?.face.toFixed(3)}  →  scale ${next.s.toFixed(3)} x ${(next.tx * 100).toFixed(1)}% y ${(next.ty * 100).toFixed(1)}%${next.ty < 0 ? '  (bottom gap!)' : ''}`,
  );
  if (write) {
    const start = src.indexOf(`id: '${id}'`);
    const fStart = src.indexOf('frame: {', start);
    const fEnd = src.indexOf('}', fStart) + 1;
    src =
      src.slice(0, fStart) +
      `frame: { scale: ${next.s.toFixed(3)}, x: '${(next.tx * 100).toFixed(1)}%', y: '${(next.ty * 100).toFixed(1)}%' }` +
      src.slice(fEnd);
  }
}
const med = (k) => {
  const v = rows.map((r) => r.now?.[k]).filter((x) => x != null).sort((a, b) => a - b);
  return v[Math.floor(v.length / 2)];
};
console.log(`median now: eyeY ${med('eyeY')?.toFixed(3)} face ${med('face')?.toFixed(3)}`);
if (write) {
  fs.writeFileSync(facultyTs, src);
  console.log(`wrote ${rows.length} frames`);
}
