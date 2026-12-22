import React from 'react';
import { motion } from 'framer-motion';

// Glossy chocolate "Send" pill with a dripping chocolate edge and a paper-plane.
export default function SendButton({ onClick, disabled, sending }) {
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2, scale: 1.03 }}
      whileTap={disabled ? undefined : { y: 2, scale: 0.97 }}
      aria-label="Send your letter"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        padding: '15px 34px',
        borderRadius: 999,
        background: 'linear-gradient(180deg,#8a5330 0%,#5e3418 60%,#45260f 100%)',
        color: '#FFF4E6',
        fontFamily: "'Baloo 2', sans-serif",
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: 0.3,
        border: '2px solid rgba(255,244,230,0.25)',
        boxShadow:
          '0 7px 0 #3a1f0c, 0 16px 26px rgba(42,22,15,0.4), inset 0 3px 6px rgba(255,255,255,0.25), inset 0 -4px 8px rgba(0,0,0,0.35)',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled && !sending ? 0.7 : 1,
      }}
    >
      {/* glossy highlight */}
      <span
        style={{
          position: 'absolute',
          top: 5,
          left: 16,
          right: 16,
          height: 10,
          borderRadius: 999,
          background: 'linear-gradient(90deg, rgba(255,255,255,0.45), rgba(255,255,255,0.05))',
          pointerEvents: 'none',
        }}
      />
      {/* chocolate drips off the bottom-right */}
      <svg
        viewBox="0 0 80 30"
        width="80"
        height="30"
        style={{ position: 'absolute', right: 6, bottom: -14, pointerEvents: 'none' }}
      >
        <path
          d="M6 2 Q14 18 10 24 Q6 18 6 2 Z M30 2 Q34 26 30 30 Q26 26 26 2 Z M54 2 Q60 14 56 20 Q52 14 54 2 Z"
          fill="#45260f"
        />
        <ellipse cx="30" cy="29" rx="4" ry="4" fill="#45260f" />
      </svg>

      {/* paper plane */}
      <motion.svg
        viewBox="0 0 24 24"
        width="24"
        height="24"
        animate={sending ? { x: [0, 6, 0], rotate: [0, -8, 0] } : { x: 0 }}
        transition={{ duration: 0.6, repeat: sending ? Infinity : 0 }}
      >
        <path d="M2 12 L22 3 L15 21 L11 14 L2 12 Z" fill="#FFF4E6" />
        <path d="M11 14 L22 3 L13 12 Z" fill="#E3B079" />
      </motion.svg>
      <span style={{ position: 'relative' }}>{sending ? 'Sending…' : 'Send'}</span>
    </motion.button>
  );
}
