import React from 'react';
import { motion } from 'framer-motion';

// Game HUD: greeting, avatar, progress, question number, coins, pause.
export default function HUD({ name, avatarUrl, index, total, coins, onPause }) {
  const progress = total ? (index / total) * 100 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: 'clamp(8px,1.6vw,14px) clamp(10px,2vw,20px)',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        zIndex: 10,
        pointerEvents: 'none',
      }}
    >
      {/* avatar + greeting */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(42,22,15,0.55)',
          backdropFilter: 'blur(6px)',
          padding: '6px 14px 6px 6px',
          borderRadius: 999,
          pointerEvents: 'auto',
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2px solid #F2C14E',
            background: '#7B4B2A',
            flexShrink: 0,
          }}
        >
          {avatarUrl && (
            <img
              src={avatarUrl}
              alt=""
              style={{ width: '100%', height: '160%', objectFit: 'cover', objectPosition: 'top' }}
            />
          )}
        </div>
        <span style={{ color: '#FFF9F1', fontWeight: 800, fontFamily: "'Baloo 2',sans-serif", fontSize: 15, whiteSpace: 'nowrap' }}>
          Hey, {name || 'Explorer'}!
        </span>
      </div>

      {/* progress */}
      <div style={{ flex: 1, minWidth: 90 }}>
        <div
          style={{
            height: 14,
            borderRadius: 999,
            background: 'rgba(42,22,15,0.45)',
            overflow: 'hidden',
            border: '2px solid rgba(255,249,241,0.5)',
          }}
        >
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            style={{
              height: '100%',
              background: 'linear-gradient(90deg,#F2C14E,#C98A4B)',
              borderRadius: 999,
            }}
          />
        </div>
        <div style={{ color: '#FFF9F1', fontSize: 11, fontWeight: 700, marginTop: 3, textShadow: '0 1px 3px rgba(0,0,0,0.6)' }}>
          Question {Math.min(index + 1, total)} / {total}
        </div>
      </div>

      {/* coins */}
      <motion.div
        key={coins}
        initial={{ scale: 1 }}
        animate={{ scale: [1.25, 1] }}
        transition={{ duration: 0.3 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'rgba(42,22,15,0.55)',
          padding: '6px 14px',
          borderRadius: 999,
          color: '#F2C14E',
          fontWeight: 800,
          pointerEvents: 'auto',
        }}
      >
        <span style={{ fontSize: 18 }}>🪙</span>
        {coins}
      </motion.div>

      {/* pause */}
      <button
        onClick={onPause}
        aria-label="Pause"
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: 'rgba(42,22,15,0.55)',
          color: '#FFF9F1',
          fontSize: 16,
          fontWeight: 800,
          pointerEvents: 'auto',
        }}
      >
        II
      </button>
    </div>
  );
}
