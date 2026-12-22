// High-level avatar orchestration used by the UI. Keeps the UI dumb about the
// MediaPipe / ONNX / canvas details.

import { extractFace } from './faceDetect.js';
import { stylizeFace } from './stylize.js';
import { buildAvatarSheet, urlToImage } from './compositeAvatar.js';

/**
 * Generate a personalized character from a selfie.
 *
 * Pipeline: MediaPipe face crop (real identity) -> optional ONNX toon stylization
 * -> composite onto pixel body.
 *
 * @returns {Promise<result>} where result has:
 *   ok, reason?, faceCropUrl, stylizationStatus ('done'|'unavailable'),
 *   stylizedFaceUrl?, sheet (buildAvatarSheet output)
 */
export async function generateFromSelfie(selfieUrl, customization, { tryStylize = true } = {}) {
  const face = await extractFace(selfieUrl);
  if (!face.ok) return { ok: false, reason: face.reason };

  let faceImg = face.faceCanvas;
  let stylizationStatus = 'unavailable';
  let stylizedFaceUrl = null;

  if (tryStylize) {
    try {
      const styled = await stylizeFace(face.faceCanvas);
      if (styled.available) {
        // Re-mask the stylized output with the original alpha so the clean oral
        // cutout is preserved (model runs on a white matte).
        faceImg = applyAlphaFrom(styled.canvas, face.faceCanvas);
        stylizedFaceUrl = faceImg.toDataURL('image/png');
        stylizationStatus = 'done';
      }
    } catch {
      stylizationStatus = 'unavailable';
    }
  }

  const sheet = await buildAvatarSheet({
    faceImg,
    outfitColor: customization.outfitColor,
    accessory: customization.accessory,
    hairstyle: customization.hairstyle,
  });

  return {
    ok: true,
    faceCropUrl: face.faceCropUrl,
    faceImg,
    stylizationStatus,
    stylizedFaceUrl,
    sheet,
  };
}

/** Rebuild the sheet after a customization change, reusing the same face image. */
export async function rebuildFromFace(faceImg, customization) {
  return buildAvatarSheet({
    faceImg,
    outfitColor: customization.outfitColor,
    accessory: customization.accessory,
    hairstyle: customization.hairstyle,
  });
}

/** Build a default (non-selfie) character. */
export async function buildDefault(defaultChar, customization) {
  const sheet = await buildAvatarSheet({
    defaultChar,
    skin: defaultChar.skin,
    hairColor: defaultChar.hair,
    outfitColor: customization.outfitColor || defaultChar.outfit,
    accessory: customization.accessory,
    hairstyle: customization.hairstyle,
  });
  return { ok: true, sheet };
}

export { urlToImage };

// Copy the alpha channel of `alphaSource` onto `rgbCanvas` (same size assumed or scaled).
function applyAlphaFrom(rgbCanvas, alphaSource) {
  const out = document.createElement('canvas');
  out.width = rgbCanvas.width;
  out.height = rgbCanvas.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(rgbCanvas, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(alphaSource, 0, 0, out.width, out.height);
  ctx.globalCompositeOperation = 'source-over';
  return out;
}
