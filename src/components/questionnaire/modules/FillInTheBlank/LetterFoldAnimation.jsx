import React from 'react';
import { motion } from 'framer-motion';

// Stage 1: the open postcard folds (tri-fold) into a compact letter, with a 3D
// depth effect. Positioned over the real postcard via the measured `rect`.
export default function LetterFoldAnimation({ rect }) {
  if (!rect) return null;
  const panelH = rect.height / 3;

  const panelBase = {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: panelH,
    background: 'linear-gradient(180deg,#FFF9F1,#F3E3CB)',
    boxSizing: 'border-box',
    backfaceVisibility: 'hidden',
  };

  return (
    <motion.div
      initial={{ scaleY: 1, opacity: 1 }}
      animate={{ scaleY: [1, 1, 0.36], opacity: [1, 1, 0] }}
      transition={{ duration: 1.0, times: [0, 0.55, 1], ease: 'easeInOut' }}
      style={{
        position: 'fixed',
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        perspective: 1400,
        transformStyle: 'preserve-3d',
        transformOrigin: 'center center',
        zIndex: 60,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 20px 30px rgba(42,22,15,0.4))',
      }}
    >
      {/* top flap folds down onto the middle */}
      <motion.div
        initial={{ rotateX: 0 }}
        animate={{ rotateX: 174 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        style={{
          ...panelBase,
          top: 0,
          transformOrigin: 'center bottom',
          borderTopLeftRadius: 14,
          borderTopRightRadius: 14,
          borderBottom: '1px solid rgba(123,75,42,0.35)',
          boxShadow: 'inset 0 -8px 14px rgba(123,75,42,0.18)',
        }}
      />
      {/* middle panel stays */}
      <div
        style={{
          ...panelBase,
          top: panelH,
          boxShadow: 'inset 0 0 20px rgba(201,138,75,0.15)',
        }}
      />
      {/* bottom flap folds up onto the middle */}
      <motion.div
        initial={{ rotateX: 0 }}
        animate={{ rotateX: -174 }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
        style={{
          ...panelBase,
          top: panelH * 2,
          transformOrigin: 'center top',
          borderBottomLeftRadius: 14,
          borderBottomRightRadius: 14,
          borderTop: '1px solid rgba(123,75,42,0.35)',
          boxShadow: 'inset 0 8px 14px rgba(123,75,42,0.18)',
        }}
      />
    </motion.div>
  );
}
