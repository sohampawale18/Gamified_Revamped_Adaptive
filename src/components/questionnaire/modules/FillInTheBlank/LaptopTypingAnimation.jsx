import React from 'react';
import { motion } from 'framer-motion';

// A cozy laptop with two little hands that tap the keys. `state` drives motion:
// 'typing' -> hands tap quickly + screen flickers; 'thinking'/'idle' -> hands rest.
export default function LaptopTypingAnimation({ state = 'idle', width = 150 }) {
  const typing = state === 'typing';
  const h = width * 0.62;

  const handTap = (delay) =>
    typing
      ? { y: [0, -7, 0], transition: { duration: 0.22, repeat: Infinity, delay, ease: 'easeInOut' } }
      : { y: 0 };

  return (
    <div style={{ width, height: h, position: 'relative' }}>
      <svg viewBox="0 0 150 93" width={width} height={h}>
        {/* screen */}
        <g>
          <rect x="30" y="4" width="90" height="56" rx="6" fill="#2A160F" />
          <rect x="35" y="9" width="80" height="46" rx="3" fill="#5A3A28" />
          <motion.rect
            x="35"
            y="9"
            width="80"
            height="46"
            rx="3"
            fill="#C98A4B"
            animate={typing ? { opacity: [0.25, 0.5, 0.25] } : { opacity: 0.2 }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
          {/* little text lines on screen */}
          {typing &&
            [16, 24, 32, 40].map((y, i) => (
              <motion.rect
                key={y}
                x="41"
                y={y}
                height="4"
                rx="2"
                fill="#FFF9F1"
                initial={{ width: 0 }}
                animate={{ width: [0, 40 + (i % 2) * 20, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.2 }}
              />
            ))}
          {/* café emblem on lid back is hidden; add a small heart */}
          <text x="75" y="52" textAnchor="middle" fontSize="7" fill="#FFF9F1" opacity="0.5">
            ♥ café
          </text>
        </g>
        {/* base / keyboard */}
        <path d="M18 60 h114 l12 26 H6 Z" fill="#7B4B2A" />
        <path d="M18 60 h114 l12 26 H6 Z" fill="none" stroke="#5A3A28" strokeWidth="2" />
        <rect x="22" y="66" width="106" height="14" rx="3" fill="#3B2218" opacity="0.5" />
        {/* trackpad */}
        <rect x="64" y="81" width="22" height="3" rx="1.5" fill="#F6E9D7" opacity="0.6" />
      </svg>

      {/* tapping hands */}
      <motion.div
        animate={handTap(0)}
        style={{ position: 'absolute', left: width * 0.3, top: h * 0.64, ...hand }}
      />
      <motion.div
        animate={handTap(0.11)}
        style={{ position: 'absolute', left: width * 0.56, top: h * 0.64, ...hand }}
      />
    </div>
  );
}

const hand = {
  width: 18,
  height: 14,
  borderRadius: '50% 50% 40% 40%',
  background: 'radial-gradient(circle at 40% 30%, #F0C9A3, #D79A6B)',
  boxShadow: '0 2px 3px rgba(42,22,15,0.3)',
};
