import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

// Magical hot-chocolate café ambience: warm radial lighting, drifting steam/cocoa
// motes, and soft bokeh. Pure CSS/SVG + Framer Motion so it's cheap and reusable.

function Motes({ count = 18 }) {
  const motes = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 4 + Math.random() * 10,
        delay: Math.random() * 8,
        dur: 9 + Math.random() * 10,
        drift: (Math.random() - 0.5) * 60,
        opacity: 0.15 + Math.random() * 0.35,
      })),
    [count]
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {motes.map((m) => (
        <motion.span
          key={m.id}
          initial={{ y: '110%', x: 0, opacity: 0 }}
          animate={{ y: '-15%', x: m.drift, opacity: [0, m.opacity, m.opacity, 0] }}
          transition={{ duration: m.dur, delay: m.delay, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            left: `${m.left}%`,
            bottom: 0,
            width: m.size,
            height: m.size,
            borderRadius: '50%',
            background:
              'radial-gradient(circle at 30% 30%, #FFF9F1, #C98A4B 70%, transparent)',
            filter: 'blur(0.5px)',
          }}
        />
      ))}
    </div>
  );
}

export default function AmbientBackground({ variant = 'cafe', children }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          variant === 'cafe'
            ? 'radial-gradient(120% 90% at 50% 10%, #5A3A28 0%, #3B2218 55%, #2A160F 100%)'
            : 'radial-gradient(120% 100% at 50% 0%, #F7D9C4 0%, #F6E9D7 60%, #E3B079 100%)',
        overflow: 'hidden',
      }}
    >
      {/* warm key light */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          left: '50%',
          width: '80vmax',
          height: '80vmax',
          transform: 'translateX(-50%)',
          background:
            'radial-gradient(circle, rgba(242,193,78,0.28) 0%, rgba(201,138,75,0.12) 35%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />
      {/* soft café bokeh lights */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(circle at 15% 80%, rgba(255,249,241,0.10) 0 1.5%, transparent 2%),' +
            'radial-gradient(circle at 85% 65%, rgba(255,249,241,0.08) 0 1%, transparent 1.5%),' +
            'radial-gradient(circle at 70% 85%, rgba(242,193,78,0.10) 0 2%, transparent 2.5%)',
          pointerEvents: 'none',
        }}
      />
      <Motes count={variant === 'cafe' ? 20 : 12} />
      {/* vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 180px rgba(0,0,0,0.45)',
          pointerEvents: 'none',
        }}
      />
      {children}
    </div>
  );
}
