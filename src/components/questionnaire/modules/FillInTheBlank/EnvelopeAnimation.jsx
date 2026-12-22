import React from 'react';
import { motion } from 'framer-motion';

// Stages 2 + 3: the folded letter becomes a sealed envelope (wax seal + sparkle),
// then flies along a curved path to the postbox slot (with a motion trail).
export default function EnvelopeAnimation({ startRect, target, onDelivered }) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const W = Math.min((startRect?.width || 360) * 0.5, 300);
  const H = W * 0.64;
  const cx = startRect ? startRect.left + startRect.width / 2 : vw / 2;
  const cy = startRect ? startRect.top + startRect.height / 2 : vh / 2;
  const left = cx - W / 2;
  const top = cy - H / 2;

  const tx = target?.x ?? vw - 90;
  const ty = target?.y ?? vh / 2;
  const dx = tx - cx;
  const dy = ty - cy;

  const flyX = [0, dx * 0.5, dx];
  const flyY = [0, dy * 0.5 - 150, dy];
  const flyTransition = { duration: 1.1, delay: 0.6, times: [0, 0.5, 1], ease: 'easeInOut' };

  const base = {
    position: 'fixed',
    left,
    top,
    width: W,
    height: H,
    zIndex: 61,
    pointerEvents: 'none',
  };

  const Envelope = ({ sealed }) => (
    <svg viewBox="0 0 100 64" width="100%" height="100%" style={{ display: 'block' }}>
      <rect x="2" y="4" width="96" height="58" rx="6" fill="#F3E3CB" stroke="#C98A4B" strokeWidth="2" />
      <path d="M3 7 L50 38 L97 7" fill="none" stroke="#C98A4B" strokeWidth="2" />
      <path d="M2 60 L38 34 M98 60 L62 34" stroke="#E3B079" strokeWidth="1.5" fill="none" />
      {/* closed flap */}
      <path d="M2 6 L50 36 L98 6 L98 10 L50 40 L2 10 Z" fill="#E7C89B" />
      {sealed && <circle cx="50" cy="40" r="2" fill="none" />}
    </svg>
  );

  return (
    <>
      {/* motion trail ghosts */}
      {[0.06, 0.12].map((d, i) => (
        <motion.div
          key={i}
          initial={{ x: 0, y: 0, opacity: 0, scale: 1 }}
          animate={{ x: flyX, y: flyY, opacity: [0, 0.35, 0], scale: [1, 0.8, 0.3], rotate: [0, 10, 24] }}
          transition={{ ...flyTransition, delay: 0.6 + d }}
          style={{ ...base, zIndex: 60, filter: 'blur(1px)' }}
        >
          <Envelope />
        </motion.div>
      ))}

      {/* the envelope */}
      <motion.div
        initial={{ x: 0, y: 0, rotate: -3, scale: 1 }}
        animate={{ x: flyX, y: flyY, rotate: [-3, 10, 25], scale: [1, 0.85, 0.3] }}
        transition={flyTransition}
        onAnimationComplete={() => onDelivered?.()}
        style={base}
      >
        <div style={{ position: 'relative', width: '100%', height: '100%', filter: 'drop-shadow(0 10px 16px rgba(42,22,15,0.35))' }}>
          <Envelope sealed />
          {/* wax seal */}
          <motion.div
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: [0, 1.25, 1], rotate: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: 'backOut' }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '58%',
              width: W * 0.2,
              height: W * 0.2,
              transform: 'translate(-50%,-50%)',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #D86A7E, #9A2E44 70%)',
              boxShadow: 'inset 0 -2px 4px rgba(0,0,0,0.4), 0 2px 5px rgba(0,0,0,0.3)',
              display: 'grid',
              placeItems: 'center',
              color: '#FFF4E6',
              fontSize: W * 0.1,
            }}
          >
            ☕
          </motion.div>
          {/* sparkles on seal */}
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.4, 0] }}
              transition={{ duration: 0.6, delay: 0.35 + i * 0.12 }}
              style={{
                position: 'absolute',
                left: `${40 + i * 12}%`,
                top: `${44 + (i % 2) * 14}%`,
                color: '#FFE8A0',
                fontSize: 14,
              }}
            >
              ✦
            </motion.span>
          ))}
        </div>
      </motion.div>
    </>
  );
}
