import React from 'react';
import { motion } from 'framer-motion';

// Vintage berry-red postbox with a Velvet Ember emblem. Reacts to the envelope:
//   'idle'   -> gentle sway
//   'open'   -> flap lifts, waiting to receive
//   'bounce' -> flap shuts + a happy bounce
// `slotRef` is attached to the slot so the delivery animation can target it.
export default function PostboxAnimation({ phase = 'idle', slotRef, scale = 1 }) {
  const open = phase === 'open';
  const bounce = phase === 'bounce';

  return (
    <motion.div
      animate={
        bounce
          ? { scale: [1, 1.12, 0.94, 1], y: [0, -8, 0] }
          : { rotate: [0, 1.5, 0, -1.5, 0] }
      }
      transition={
        bounce
          ? { duration: 0.6, ease: 'easeOut' }
          : { duration: 5, repeat: Infinity, ease: 'easeInOut' }
      }
      style={{ width: 150 * scale, transformOrigin: 'bottom center' }}
    >
      <svg viewBox="0 0 150 220" width={150 * scale} height={220 * scale}>
        {/* post */}
        <rect x="66" y="150" width="18" height="60" fill="#5A3A28" />
        <rect x="66" y="150" width="6" height="60" fill="#7B4B2A" />
        {/* body */}
        <rect x="26" y="40" width="98" height="130" rx="18" fill="#C8556A" />
        <rect x="26" y="40" width="98" height="130" rx="18" fill="none" stroke="#A23E52" strokeWidth="4" />
        {/* dome top */}
        <path d="M26 58 A49 30 0 0 1 124 58 Z" fill="#A23E52" />
        {/* highlight */}
        <rect x="34" y="50" width="12" height="112" rx="6" fill="#E27E90" opacity="0.6" />

        {/* emblem */}
        <circle cx="75" cy="98" r="18" fill="#F6E9D7" />
        <text x="75" y="104" textAnchor="middle" fontSize="18" fill="#7B4B2A">
          ☕
        </text>

        {/* slot (flight target) */}
        <g>
          {/* slot opening */}
          <rect ref={slotRef} x="48" y="66" width="54" height="10" rx="3" fill="#2A160F" />
          {/* flap */}
          <motion.g
            animate={open ? { rotate: -32 } : { rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            style={{ transformOrigin: '75px 66px' }}
          >
            <rect x="46" y="58" width="58" height="12" rx="4" fill="#7B4B2A" />
            <rect x="46" y="58" width="58" height="4" rx="2" fill="#C98A4B" />
          </motion.g>
        </g>

        {/* little legs */}
        <rect x="58" y="206" width="12" height="10" rx="3" fill="#3B2218" />
        <rect x="80" y="206" width="12" height="10" rx="3" fill="#3B2218" />
      </svg>
    </motion.div>
  );
}
