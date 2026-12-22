import React, { useEffect, useRef } from 'react';

// Plays a looping frame animation from a generated sprite sheet onto a canvas.
// Used for idle previews in React screens (Phaser handles the in-game animation).
export default function SpritePlayer({
  sheetUrl,
  frameW,
  frameH,
  sequence = [0, 1], // frame indices to cycle
  fps = 2,
  bob = true,
  width = 200,
  height = 260,
  style,
}) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!sheetUrl) return;
    const img = new Image();
    let mounted = true;
    img.onload = () => {
      if (!mounted) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = true;

      let start = performance.now();
      const frameDur = 1000 / fps;

      const loop = (t) => {
        const elapsed = t - start;
        const idx = sequence[Math.floor(elapsed / frameDur) % sequence.length];
        const bobY = bob ? Math.sin(elapsed / 500) * 4 : 0;
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(
          img,
          idx * frameW,
          0,
          frameW,
          frameH,
          0,
          bobY,
          width,
          height
        );
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    };
    img.src = sheetUrl;
    return () => {
      mounted = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [sheetUrl, frameW, frameH, fps, width, height, bob, sequence.join(',')]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height, display: 'block', ...style }}
      aria-label="Your character"
    />
  );
}
