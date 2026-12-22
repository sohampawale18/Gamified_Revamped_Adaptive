// Real, in-browser face detection + landmark extraction via MediaPipe Tasks Vision.
//
// IMPORTANT: the selfie never leaves the browser. We download only the MediaPipe
// runtime (wasm) and the model weights from a CDN; the user's image is processed
// locally on-device and is never uploaded.
//
// Output: a clean, background-removed face crop (the identity source) built from
// the FaceLandmarker FACE_OVAL ring, plus landmark geometry for later use.

import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

const WASM_PATH =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_PATH =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let _landmarkerPromise = null;

async function getLandmarker() {
  if (!_landmarkerPromise) {
    _landmarkerPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
      return FaceLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: MODEL_PATH, delegate: 'GPU' },
        runningMode: 'IMAGE',
        numFaces: 1,
      });
    })().catch((err) => {
      // Reset so a later retry can try again (e.g. transient network issue).
      _landmarkerPromise = null;
      throw err;
    });
  }
  return _landmarkerPromise;
}

// Trace the FACE_OVAL connection pairs into a single ordered ring of indices.
function faceOvalRing() {
  const conns = FaceLandmarker.FACE_LANDMARKS_FACE_OVAL; // [{start,end}, ...]
  const nextOf = new Map();
  for (const c of conns) nextOf.set(c.start, c.end);
  const ring = [];
  let start = conns[0].start;
  let cur = start;
  const guard = conns.length + 2;
  for (let i = 0; i < guard; i++) {
    ring.push(cur);
    cur = nextOf.get(cur);
    if (cur === undefined || cur === start) break;
  }
  return ring;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load the selfie image.'));
    img.src = src;
  });
}

/**
 * Detect the face in a selfie and return a clean, cropped, background-removed
 * face image (square canvas, feathered oval mask).
 *
 * @param {string} selfieSrc data/blob URL of the uploaded selfie
 * @returns {Promise<{ok:boolean, reason?:string, faceCanvas?:HTMLCanvasElement,
 *                     faceCropUrl?:string, box?:object, landmarks?:Array}>}
 */
export async function extractFace(selfieSrc, { size = 512 } = {}) {
  const img = await loadImage(selfieSrc);
  const landmarker = await getLandmarker();
  const result = landmarker.detect(img);

  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return { ok: false, reason: 'no_face' };
  }

  const lm = result.faceLandmarks[0];
  const W = img.naturalWidth;
  const H = img.naturalHeight;

  // Bounding box over all landmarks, padded a touch to keep hair/forehead/chin.
  let minX = 1,
    minY = 1,
    maxX = 0,
    maxY = 0;
  for (const p of lm) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const padX = (maxX - minX) * 0.28;
  const padTop = (maxY - minY) * 0.55; // extra headroom for hair
  const padBottom = (maxY - minY) * 0.18;
  let bx = (minX - padX) * W;
  let by = (minY - padTop) * H;
  let bw = (maxX - minX + 2 * padX) * W;
  let bh = (maxY - minY + padTop + padBottom) * H;

  // Square it up around the center.
  const cx = bx + bw / 2;
  const cy = by + bh / 2;
  const side = Math.max(bw, bh);
  bx = cx - side / 2;
  by = cy - side / 2;
  bw = side;
  bh = side;

  // Draw the cropped region into a square canvas.
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, bx, by, bw, bh, 0, 0, size, size);

  // Build a feathered oval mask from the FACE_OVAL ring (keeps face + hair,
  // drops background) and apply it.
  const ring = faceOvalRing();
  const mask = document.createElement('canvas');
  mask.width = size;
  mask.height = size;
  const mctx = mask.getContext('2d');

  // Expand the oval outward a bit so hair above the forehead is kept.
  mctx.save();
  mctx.beginPath();
  const toLocal = (p) => ({
    x: ((p.x * W - bx) / bw) * size,
    y: ((p.y * H - by) / bh) * size,
  });
  // Compute centroid to push ring points outward slightly.
  const pts = ring.map((i) => toLocal(lm[i]));
  const ccx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const ccy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const grow = 1.14;
  const grown = pts.map((p) => ({
    x: ccx + (p.x - ccx) * grow,
    y: ccy + (p.y - ccy) * grow,
  }));
  grown.forEach((p, i) => (i === 0 ? mctx.moveTo(p.x, p.y) : mctx.lineTo(p.x, p.y)));
  mctx.closePath();
  mctx.fillStyle = '#fff';
  mctx.fill();
  mctx.restore();

  // Feather the mask edge.
  mctx.globalCompositeOperation = 'source-in';
  mctx.filter = 'blur(6px)';
  mctx.drawImage(mask, 0, 0);
  mctx.filter = 'none';
  mctx.globalCompositeOperation = 'source-over';

  // Apply mask to the face crop.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = 'source-over';

  const faceCropUrl = canvas.toDataURL('image/png');
  return {
    ok: true,
    faceCanvas: canvas,
    faceCropUrl,
    box: { x: bx, y: by, w: bw, h: bh },
    landmarks: lm,
  };
}

export function disposeFaceDetector() {
  // Best-effort release; MediaPipe landmarker has a .close().
  if (_landmarkerPromise) {
    _landmarkerPromise.then((l) => l?.close?.()).catch(() => {});
    _landmarkerPromise = null;
  }
}
