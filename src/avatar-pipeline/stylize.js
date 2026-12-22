// Optional local toon-stylization using ONNX Runtime Web.
//
// This is a REAL model-inference pipeline, not a CSS filter. It runs a
// cartoonization model (e.g. AnimeGANv2 / white-box cartoonization, exported to
// ONNX) fully in-browser. The selfie-derived face crop is the only input and it
// never leaves the device.
//
// Drop a model at: public/models/cartoonize.onnx
//   - Default I/O assumption: NCHW 1x3xHxW, RGB, normalized to [-1, 1],
//     output same range. Adjust MODEL_SPEC below to match your exported model.
//
// If no model file is present, loadStylizer() resolves to { available:false }
// and the UI must clearly report that stylization is PENDING (we never pretend a
// non-stylized or placeholder image was AI-generated).

import * as ort from 'onnxruntime-web';

const MODEL_URL = '/models/cartoonize.onnx';

export const MODEL_SPEC = {
  size: 256, // square input
  layout: 'NCHW',
  channels: 'RGB',
  inMin: -1,
  inMax: 1, // input normalization range
  outMin: -1,
  outMax: 1, // output denormalization range
};

let _sessionPromise = null;

async function modelExists() {
  try {
    const res = await fetch(MODEL_URL, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Attempt to load the stylization session.
 * @returns {Promise<{available:boolean, session?:ort.InferenceSession, reason?:string}>}
 */
export async function loadStylizer() {
  if (_sessionPromise) return _sessionPromise;
  _sessionPromise = (async () => {
    if (!(await modelExists())) {
      return { available: false, reason: 'no_model_file' };
    }
    try {
      ort.env.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 2);
      const session = await ort.InferenceSession.create(MODEL_URL, {
        executionProviders: ['webgpu', 'wasm'],
        graphOptimizationLevel: 'all',
      });
      return { available: true, session };
    } catch (err) {
      return { available: false, reason: 'load_failed', error: String(err) };
    }
  })();
  return _sessionPromise;
}

function canvasToTensor(canvas) {
  const { size, inMin, inMax } = MODEL_SPEC;
  const tmp = document.createElement('canvas');
  tmp.width = size;
  tmp.height = size;
  const ctx = tmp.getContext('2d');
  // White matte behind the transparent face so the model sees a clean image.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(canvas, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);

  const chw = new Float32Array(3 * size * size);
  const span = inMax - inMin;
  for (let i = 0; i < size * size; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    chw[i] = r * span + inMin; // R plane
    chw[size * size + i] = g * span + inMin; // G plane
    chw[2 * size * size + i] = b * span + inMin; // B plane
  }
  return new ort.Tensor('float32', chw, [1, 3, size, size]);
}

function tensorToCanvas(tensor) {
  const { size, outMin, outMax } = MODEL_SPEC;
  const data = tensor.data;
  const out = document.createElement('canvas');
  out.width = size;
  out.height = size;
  const ctx = out.getContext('2d');
  const img = ctx.createImageData(size, size);
  const span = outMax - outMin;
  for (let i = 0; i < size * size; i++) {
    const r = (data[i] - outMin) / span;
    const g = (data[size * size + i] - outMin) / span;
    const b = (data[2 * size * size + i] - outMin) / span;
    img.data[i * 4] = Math.max(0, Math.min(255, r * 255));
    img.data[i * 4 + 1] = Math.max(0, Math.min(255, g * 255));
    img.data[i * 4 + 2] = Math.max(0, Math.min(255, b * 255));
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

/**
 * Run stylization on a face canvas.
 * @returns {Promise<{available:boolean, canvas?:HTMLCanvasElement, url?:string, reason?:string}>}
 */
export async function stylizeFace(faceCanvas) {
  const loaded = await loadStylizer();
  if (!loaded.available) return { available: false, reason: loaded.reason };

  const { session } = loaded;
  const input = canvasToTensor(faceCanvas);
  const feeds = { [session.inputNames[0]]: input };
  const results = await session.run(feeds);
  const output = results[session.outputNames[0]];
  const canvas = tensorToCanvas(output);
  return { available: true, canvas, url: canvas.toDataURL('image/png') };
}
