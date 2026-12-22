import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

// Warm chocolate-fantasy world: soft sky, clouds, a castle, a drifting hot-air
// balloon, chocolate cliffs framing the scene and a brick ledge the characters
// sit on. Purely decorative; renders children above.
export default function PostcardScene({ children }) {
  const clouds = useMemo(
    () => [
      { x: 14, y: 12, s: 1 },
      { x: 62, y: 8, s: 1.3 },
      { x: 84, y: 20, s: 0.9 },
      { x: 38, y: 22, s: 0.8 },
    ],
    []
  );

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        backgroundColor: '#bcd8ea',
      }}
    >
      {/* sky -> warm ground gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(158,203,232,1) 0%, rgba(199,221,236,1) 28%, rgba(236,206,166,1) 52%, rgba(176,110,62,1) 74%, rgba(110,66,40,1) 100%)',
        }}
      />

      {/* sun glow */}
      <div
        style={{
          position: 'absolute',
          top: '-12%',
          right: '12%',
          width: '46vmax',
          height: '46vmax',
          background:
            'radial-gradient(circle, rgba(255,240,200,0.5) 0%, rgba(242,193,78,0.14) 40%, transparent 65%)',
          pointerEvents: 'none',
        }}
      />

      {/* clouds */}
      {clouds.map((c, i) => (
        <motion.div
          key={i}
          animate={{ x: [0, 16, 0] }}
          transition={{ duration: 14 + i * 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', left: `${c.x}%`, top: `${c.y}%`, transform: `scale(${c.s})` }}
        >
          <Cloud />
        </motion.div>
      ))}

      {/* hot-air balloon */}
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', top: '8%', right: '20%' }}
      >
        <Balloon />
      </motion.div>

      {/* castle (right) */}
      <div style={{ position: 'absolute', right: '2%', bottom: '24%', opacity: 0.92 }}>
        <Castle />
      </div>

      {/* chocolate cliffs framing left & right */}
      <Cliff side="left" />
      <Cliff side="right" />

      {/* brick ledge along the bottom */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '16%',
          minHeight: 90,
          background:
            'repeating-linear-gradient(90deg,#7a4428 0 46px,#6b3a22 46px 48px),' +
            'linear-gradient(180deg,#8a542f,#5a371f)',
          boxShadow: 'inset 0 10px 0 rgba(255,255,255,0.08), inset 0 6px 14px rgba(0,0,0,0.25)',
          borderTop: '4px solid #4a2c18',
        }}
      >
        {/* brick mortar rows */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'repeating-linear-gradient(0deg, transparent 0 30px, rgba(0,0,0,0.18) 30px 32px)',
          }}
        />
      </div>

      {/* vignette */}
      <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 180px rgba(42,22,15,0.35)', pointerEvents: 'none' }} />

      {children}
    </div>
  );
}

function Cloud() {
  return (
    <svg width="130" height="54" viewBox="0 0 130 54">
      <g fill="#ffffff" opacity="0.92">
        <circle cx="30" cy="34" r="20" />
        <circle cx="58" cy="26" r="26" />
        <circle cx="92" cy="34" r="22" />
        <rect x="24" y="34" width="80" height="18" rx="9" />
      </g>
    </svg>
  );
}

function Balloon() {
  return (
    <svg width="90" height="120" viewBox="0 0 90 120">
      <path d="M45 6 C18 6 10 34 10 48 C10 70 34 86 45 92 C56 86 80 70 80 48 C80 34 72 6 45 6 Z" fill="#E27E90" />
      <path d="M45 6 C34 6 30 34 30 48 C30 70 40 86 45 92 C45 92 45 6 45 6 Z" fill="#C8556A" opacity="0.6" />
      <path d="M58 10 C70 18 74 38 70 58 C68 72 58 84 52 90" fill="#F6E9D7" opacity="0.5" />
      <path d="M36 90 L54 90 L50 100 L40 100 Z" fill="#7B4B2A" />
      <rect x="39" y="100" width="12" height="9" rx="2" fill="#5A3A28" />
      <line x1="40" y1="90" x2="41" y2="100" stroke="#5A3A28" strokeWidth="1.5" />
      <line x1="50" y1="90" x2="49" y2="100" stroke="#5A3A28" strokeWidth="1.5" />
    </svg>
  );
}

function Castle() {
  return (
    <svg width="220" height="240" viewBox="0 0 220 240" style={{ filter: 'saturate(0.9)' }}>
      <g fill="#5a382a">
        <rect x="40" y="90" width="140" height="150" />
        <rect x="20" y="120" width="40" height="120" />
        <rect x="160" y="120" width="40" height="120" />
        {/* battlements */}
        {[20, 44, 160, 184].map((x) => (
          <rect key={x} x={x} y="112" width="16" height="16" />
        ))}
        {[40, 70, 100, 130, 164].map((x) => (
          <rect key={`t${x}`} x={x} y="82" width="14" height="14" />
        ))}
      </g>
      {/* roofs */}
      <g fill="#7B4B2A">
        <path d="M14 120 L40 86 L66 120 Z" />
        <path d="M154 120 L180 86 L206 120 Z" />
        <path d="M60 90 L110 44 L160 90 Z" />
      </g>
      {/* windows */}
      <g fill="#2A160F">
        <rect x="100" y="150" width="20" height="40" rx="10" />
        <rect x="34" y="150" width="12" height="20" rx="6" />
        <rect x="174" y="150" width="12" height="20" rx="6" />
      </g>
      {/* flags */}
      <g stroke="#3B2218" strokeWidth="2">
        <line x1="110" y1="44" x2="110" y2="28" />
      </g>
      <path d="M110 28 L126 33 L110 40 Z" fill="#C8556A" />
    </svg>
  );
}

function Cliff({ side }) {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 200 400"
      preserveAspectRatio="none"
      style={{
        position: 'absolute',
        bottom: '12%',
        [isLeft ? 'left' : 'right']: 0,
        width: 'clamp(90px, 16vw, 230px)',
        height: '70%',
        transform: isLeft ? 'none' : 'scaleX(-1)',
        opacity: 0.96,
      }}
    >
      <path d="M0 400 L0 120 Q40 90 60 140 Q90 110 110 170 Q150 150 160 230 Q120 260 140 320 Q90 340 100 400 Z" fill="#6b3a22" />
      <path d="M0 400 L0 120 Q40 90 60 140 Q70 150 70 180 L50 400 Z" fill="#7a4428" opacity="0.8" />
      {/* frosting drips */}
      <path d="M60 150 q6 24 0 40 q-8 -8 -8 -20 q0 -12 8 -20 Z" fill="#F6E9D7" opacity="0.7" />
    </svg>
  );
}
