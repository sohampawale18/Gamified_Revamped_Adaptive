import React from 'react';
import { motion } from 'framer-motion';

// Friendly rounded button with a tactile press + optional chocolate "pour" fill
// overlay (used by the Start the Adventure button).
export default function CocoaButton({
  children,
  onClick,
  variant = 'primary',
  pouring = false,
  disabled = false,
  full = false,
  style,
  type = 'button',
}) {
  const variants = {
    primary: { bg: '#C98A4B', text: '#2A160F', edge: '#A66E36' },
    berry: { bg: '#C8556A', text: '#FFF9F1', edge: '#A23E52' },
    ghost: { bg: 'rgba(255,249,241,0.14)', text: '#FFF9F1', edge: 'rgba(255,249,241,0.3)' },
    cream: { bg: '#FFF9F1', text: '#5A3A28', edge: '#E3B079' },
  };
  const v = variants[variant] || variants.primary;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || pouring}
      whileHover={disabled ? undefined : { y: -2, scale: 1.02 }}
      whileTap={disabled ? undefined : { y: 2, scale: 0.98 }}
      style={{
        position: 'relative',
        overflow: 'hidden',
        width: full ? '100%' : undefined,
        padding: '15px 30px',
        borderRadius: 999,
        fontFamily: "'Baloo 2', sans-serif",
        fontWeight: 700,
        fontSize: 18,
        letterSpacing: 0.3,
        color: v.text,
        background: v.bg,
        boxShadow: `0 6px 0 ${v.edge}, 0 14px 26px rgba(42,22,15,0.28)`,
        opacity: disabled ? 0.55 : 1,
        cursor: disabled || pouring ? 'default' : 'pointer',
        ...style,
      }}
    >
      {pouring && (
        <motion.span
          initial={{ y: '-100%' }}
          animate={{ y: '0%' }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, #7B4B2A, #3B2218)',
            borderRadius: 999,
          }}
        />
      )}
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {pouring ? 'Pouring…' : children}
      </span>
    </motion.button>
  );
}
