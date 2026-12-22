// Builds the consistent character asset used across customization preview AND the
// Phaser platformer. The real selfie-derived face crop is composited onto a
// procedurally drawn pixel-art body. Changing clothing/accessories never touches
// the face crop, so facial identity stays stable.
//
// Produces a horizontal sprite sheet (idle + run + jump + land poses) so Phaser
// gets genuine frame animation, all sharing the same composited face.

export const FRAME_W = 200;
export const FRAME_H = 260;

// Named outfit colors -> [base, shade, highlight]
export const OUTFIT_COLORS = {
  caramel: ['#C98A4B', '#A66E36', '#E3B079'],
  berry: ['#C8556A', '#A23E52', '#E27E90'],
  cocoa: ['#5A3A28', '#3B2218', '#7B4B2A'],
  mint: ['#7BC9A6', '#539A7D', '#A6E3C9'],
  blueberry: ['#6A7BC8', '#4A5AA2', '#8E9EE3'],
  cream: ['#F0DCC0', '#D8BF9C', '#FFF4E6'],
};

export const DEFAULT_CHARACTERS = [
  { id: 'hazel', name: 'Hazel', skin: '#E7B98F', hair: '#4A2F1E', outfit: 'caramel' },
  { id: 'cocoa', name: 'Cocoa', skin: '#8D5A3C', hair: '#2A160F', outfit: 'berry' },
  { id: 'maple', name: 'Maple', skin: '#F2CBA3', hair: '#A6572C', outfit: 'mint' },
  { id: 'berry', name: 'Berry', skin: '#C98E6B', hair: '#1E1A17', outfit: 'blueberry' },
];

export const HAIRSTYLES = ['natural', 'short', 'bob', 'bun', 'cap-hair'];
export const ACCESSORIES = ['none', 'beanie', 'glasses', 'headphones', 'bow'];

const POSES = [
  { key: 'idle_a', legSwing: 0, armSwing: 0, bodyY: 0, squash: 0 },
  { key: 'idle_b', legSwing: 0, armSwing: 0, bodyY: -3, squash: -0.02 },
  { key: 'run_a', legSwing: 0.5, armSwing: -0.6, bodyY: -2, squash: 0.02 },
  { key: 'run_b', legSwing: 0, armSwing: 0, bodyY: -6, squash: 0.04 },
  { key: 'run_c', legSwing: -0.5, armSwing: 0.6, bodyY: -2, squash: 0.02 },
  { key: 'run_d', legSwing: 0, armSwing: 0, bodyY: -6, squash: 0.04 },
  { key: 'jump', legSwing: -0.3, armSwing: -0.9, bodyY: -10, squash: -0.08 },
  { key: 'land', legSwing: 0.2, armSwing: 0.3, bodyY: 4, squash: 0.12 },
];

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

// Draw a simple friendly face for default characters (no selfie).
function drawDefaultFace(ctx, cx, cy, r, skin, hair) {
  // hair back
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.1, r * 1.08, Math.PI, 0);
  ctx.fill();
  // head
  ctx.fillStyle = skin;
  rr(ctx, cx - r, cy - r, r * 2, r * 2.05, r * 0.7);
  ctx.fill();
  // cheeks
  ctx.fillStyle = 'rgba(200,85,106,0.25)';
  ctx.beginPath();
  ctx.arc(cx - r * 0.5, cy + r * 0.25, r * 0.2, 0, 7);
  ctx.arc(cx + r * 0.5, cy + r * 0.25, r * 0.2, 0, 7);
  ctx.fill();
  // eyes
  ctx.fillStyle = '#2A160F';
  ctx.beginPath();
  ctx.arc(cx - r * 0.38, cy - r * 0.05, r * 0.12, 0, 7);
  ctx.arc(cx + r * 0.38, cy - r * 0.05, r * 0.12, 0, 7);
  ctx.fill();
  // smile
  ctx.strokeStyle = '#2A160F';
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.15, r * 0.4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // hair fringe
  ctx.fillStyle = hair;
  ctx.beginPath();
  ctx.arc(cx, cy - r * 0.55, r * 0.95, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
}

function drawAccessory(ctx, cx, headTop, r, accessory) {
  switch (accessory) {
    case 'beanie':
      ctx.fillStyle = '#C8556A';
      rr(ctx, cx - r * 1.05, headTop - r * 0.35, r * 2.1, r * 0.85, r * 0.4);
      ctx.fill();
      ctx.fillStyle = '#F6E9D7';
      rr(ctx, cx - r * 1.05, headTop + r * 0.25, r * 2.1, r * 0.3, r * 0.15);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, headTop - r * 0.4, r * 0.22, 0, 7);
      ctx.fill();
      break;
    case 'glasses':
      ctx.strokeStyle = '#2A160F';
      ctx.lineWidth = r * 0.09;
      ctx.beginPath();
      ctx.arc(cx - r * 0.4, headTop + r * 0.95, r * 0.3, 0, 7);
      ctx.arc(cx + r * 0.4, headTop + r * 0.95, r * 0.3, 0, 7);
      ctx.moveTo(cx - r * 0.1, headTop + r * 0.95);
      ctx.lineTo(cx + r * 0.1, headTop + r * 0.95);
      ctx.stroke();
      break;
    case 'headphones':
      ctx.strokeStyle = '#3B2218';
      ctx.lineWidth = r * 0.16;
      ctx.beginPath();
      ctx.arc(cx, headTop + r * 0.1, r * 1.12, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = '#C8556A';
      rr(ctx, cx - r * 1.2, headTop + r * 0.5, r * 0.3, r * 0.6, r * 0.12);
      rr(ctx, cx + r * 0.9, headTop + r * 0.5, r * 0.3, r * 0.6, r * 0.12);
      ctx.fill();
      break;
    case 'bow':
      ctx.fillStyle = '#C8556A';
      ctx.beginPath();
      ctx.moveTo(cx, headTop - r * 0.1);
      ctx.lineTo(cx - r * 0.6, headTop - r * 0.4);
      ctx.lineTo(cx - r * 0.6, headTop + r * 0.2);
      ctx.closePath();
      ctx.moveTo(cx, headTop - r * 0.1);
      ctx.lineTo(cx + r * 0.6, headTop - r * 0.4);
      ctx.lineTo(cx + r * 0.6, headTop + r * 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, headTop - r * 0.1, r * 0.16, 0, 7);
      ctx.fill();
      break;
    default:
      break;
  }
}

function drawHairOverlay(ctx, cx, headTop, r, hairstyle, hairColor = '#3B2218') {
  if (hairstyle === 'natural' || hairstyle === 'cap-hair') return;
  ctx.fillStyle = hairColor;
  switch (hairstyle) {
    case 'short':
      ctx.beginPath();
      ctx.arc(cx, headTop + r * 0.15, r * 1.02, Math.PI * 1.02, Math.PI * 1.98);
      ctx.fill();
      break;
    case 'bob':
      rr(ctx, cx - r * 1.05, headTop - r * 0.1, r * 2.1, r * 1.5, r * 0.5);
      ctx.fill();
      // face hole is covered by the face crop drawn afterward
      break;
    case 'bun':
      ctx.beginPath();
      ctx.arc(cx, headTop - r * 0.25, r * 0.4, 0, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, headTop + r * 0.1, r * 1.0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      break;
    default:
      break;
  }
}

/**
 * Draw one frame of the character into ctx (local coords, origin top-left of frame).
 */
function drawCharacter(ctx, opts, pose) {
  const { faceImg, defaultChar, outfitColor, accessory, hairstyle } = opts;
  const colors = OUTFIT_COLORS[outfitColor] || OUTFIT_COLORS.caramel;
  const [base, shade, light] = colors;

  const cx = FRAME_W / 2;
  const groundY = FRAME_H - 16;
  const bodyY = pose.bodyY;
  const squash = pose.squash;

  ctx.save();
  ctx.translate(0, bodyY);

  // --- shadow on ground (drawn in parent, stays put) handled elsewhere ---

  // --- legs ---
  const legW = 26;
  const legH = 54 * (1 - squash);
  const hipY = groundY - legH - 4;
  const swing = pose.legSwing * 18;
  // back leg
  ctx.fillStyle = shade;
  rr(ctx, cx - legW - 4 - swing, hipY, legW, legH, 8);
  ctx.fill();
  // shoe back
  ctx.fillStyle = '#3B2218';
  rr(ctx, cx - legW - 8 - swing, hipY + legH - 10, legW + 8, 16, 7);
  ctx.fill();
  // front leg
  ctx.fillStyle = base;
  rr(ctx, cx + 4 + swing, hipY, legW, legH, 8);
  ctx.fill();
  ctx.fillStyle = '#2A160F';
  rr(ctx, cx + swing, hipY + legH - 10, legW + 8, 16, 7);
  ctx.fill();

  // --- torso ---
  const torsoW = 86;
  const torsoH = 78 * (1 + squash);
  const torsoX = cx - torsoW / 2;
  const torsoY = hipY - torsoH + 10;
  ctx.fillStyle = base;
  rr(ctx, torsoX, torsoY, torsoW, torsoH, 20);
  ctx.fill();
  // torso shading
  ctx.fillStyle = shade;
  rr(ctx, torsoX, torsoY + torsoH * 0.55, torsoW, torsoH * 0.45, 20);
  ctx.fill();
  // highlight collar
  ctx.fillStyle = light;
  rr(ctx, torsoX + 10, torsoY + 6, torsoW - 20, 14, 7);
  ctx.fill();
  // belt
  ctx.fillStyle = '#5A3A28';
  rr(ctx, torsoX, torsoY + torsoH - 18, torsoW, 14, 5);
  ctx.fill();
  ctx.fillStyle = '#F2C14E';
  rr(ctx, cx - 9, torsoY + torsoH - 17, 18, 12, 4);
  ctx.fill();

  // --- arms ---
  const armW = 20;
  const armH = 60 * (1 + squash * 0.5);
  const armSwing = pose.armSwing * 16;
  // back arm
  ctx.fillStyle = shade;
  rr(ctx, torsoX - armW + 4, torsoY + 8 - armSwing, armW, armH, 9);
  ctx.fill();
  ctx.fillStyle = opts.skin || '#E7B98F';
  ctx.beginPath();
  ctx.arc(torsoX - armW + 4 + armW / 2, torsoY + 8 - armSwing + armH, 11, 0, 7);
  ctx.fill();
  // front arm
  ctx.fillStyle = base;
  rr(ctx, torsoX + torsoW - 4, torsoY + 8 + armSwing, armW, armH, 9);
  ctx.fill();
  ctx.fillStyle = opts.skin || '#E7B98F';
  ctx.beginPath();
  ctx.arc(torsoX + torsoW - 4 + armW / 2, torsoY + 8 + armSwing + armH, 11, 0, 7);
  ctx.fill();

  // --- neck ---
  ctx.fillStyle = opts.skin || '#E7B98F';
  rr(ctx, cx - 14, torsoY - 16, 28, 24, 8);
  ctx.fill();

  // --- head ---
  const headR = 48;
  const headCy = torsoY - 16 - headR * 0.75;
  const headTop = headCy - headR;

  // hair behind
  drawHairOverlay(ctx, cx, headTop, headR, hairstyle, opts.hairColor);

  if (faceImg) {
    // Composite the REAL face crop, clipped to a soft rounded head.
    ctx.save();
    rr(ctx, cx - headR, headCy - headR, headR * 2, headR * 2.05, headR * 0.72);
    ctx.clip();
    ctx.drawImage(
      faceImg,
      cx - headR * 1.05,
      headCy - headR * 1.12,
      headR * 2.1,
      headR * 2.3
    );
    ctx.restore();
    // subtle outline to seat the head in the art style
    ctx.strokeStyle = 'rgba(42,22,15,0.25)';
    ctx.lineWidth = 3;
    rr(ctx, cx - headR, headCy - headR, headR * 2, headR * 2.05, headR * 0.72);
    ctx.stroke();
  } else if (defaultChar) {
    drawDefaultFace(ctx, cx, headCy, headR, defaultChar.skin, defaultChar.hair);
  }

  drawAccessory(ctx, cx, headTop, headR, accessory);

  ctx.restore();
}

/**
 * Build the full sprite sheet + metadata.
 * @returns {Promise<{sheetUrl, sheetCanvas, frameW, frameH, frames, previewUrl}>}
 */
export async function buildAvatarSheet(opts) {
  // opts: { faceImg?, defaultChar?, skin?, hairColor?, outfitColor, accessory, hairstyle }
  const sheet = document.createElement('canvas');
  sheet.width = FRAME_W * POSES.length;
  sheet.height = FRAME_H;
  const ctx = sheet.getContext('2d');

  const frames = {};
  POSES.forEach((pose, i) => {
    ctx.save();
    ctx.translate(i * FRAME_W, 0);
    // soft contact shadow
    ctx.fillStyle = 'rgba(42,22,15,0.16)';
    ctx.beginPath();
    ctx.ellipse(FRAME_W / 2, FRAME_H - 10, 54, 12, 0, 0, 7);
    ctx.fill();
    drawCharacter(ctx, opts, pose);
    ctx.restore();
    frames[pose.key] = i;
  });

  // Standalone preview (idle_a) for React screens.
  const preview = document.createElement('canvas');
  preview.width = FRAME_W;
  preview.height = FRAME_H;
  preview.getContext('2d').drawImage(sheet, 0, 0, FRAME_W, FRAME_H, 0, 0, FRAME_W, FRAME_H);

  return {
    sheetUrl: sheet.toDataURL('image/png'),
    sheetCanvas: sheet,
    previewUrl: preview.toDataURL('image/png'),
    frameW: FRAME_W,
    frameH: FRAME_H,
    frameCount: POSES.length,
    frames,
  };
}

// Helper to turn a dataURL/url into an Image for compositing.
export function urlToImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
