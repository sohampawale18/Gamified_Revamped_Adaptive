import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

// Light burst + particle streaks when the character runs through the chosen gate.
export default function GateTransitionEffect({ theme }) {
  const streaks = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        a: (i / 18) * Math.PI * 2,
        d: 180 + Math.random() * 220,
        delay: Math.random() * 0.1,
      })),
    []
  );
  const c = theme || { main: '#3aff8a', glow: '#3aff8a' };

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 7, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* flash */}
      <motion.div
        initial={{ opacity: 0.9, scale: 0.2 }}
        animate={{ opacity: 0, scale: 3 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 260,
          height: 260,
          marginLeft: -130,
          marginTop: -130,
          borderRadius: '50%',
          background: `radial-gradient(circle, #fff, ${c.glow} 40%, transparent 70%)`,
        }}
      />
      {/* ring */}
      <motion.div
        initial={{ opacity: 1, scale: 0.1 }}
        animate={{ opacity: 0, scale: 2.4 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        style={{
          position: 'absolute',
          left: '50%',
          top: '46%',
          width: 200,
          height: 200,
          marginLeft: -100,
          marginTop: -100,
          borderRadius: '50%',
          border: `6px solid ${c.main}`,
          boxShadow: `0 0 30px ${c.glow}`,
        }}
      />
      {/* streaks */}
      {streaks.map((s, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          animate={{ opacity: 0, x: Math.cos(s.a) * s.d, y: Math.sin(s.a) * s.d, scale: 0.2 }}
          transition={{ duration: 0.7, delay: s.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            left: '50%',
            top: '46%',
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: c.main,
            boxShadow: `0 0 12px ${c.glow}`,
          }}
        />
      ))}
    </div>
  );
}
