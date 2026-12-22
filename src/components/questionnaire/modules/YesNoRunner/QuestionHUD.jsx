import React from 'react';
import { motion } from 'framer-motion';

// Futuristic HUD. Reuses the shared questionnaire data (name, avatar, index,
// total) but styled to match the neon runner world.
export default function QuestionHUD({ name, avatarUrl, index, total }) {
  const progress = total ? (index / total) * 100 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: 'clamp(8px,1.6vw,14px) clamp(10px,2vw,22px)',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        zIndex: 6,
      }}
    >
      {/* avatar + greeting */}
      <div style={panel}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            overflow: 'hidden',
            border: '2px solid #3ad6ff',
            boxShadow: '0 0 12px #3ad6ff',
            flexShrink: 0,
            background: '#1a1040',
          }}
        >
          {avatarUrl && (
            <img src={avatarUrl} alt="" style={{ width: '100%', height: '160%', objectFit: 'cover', objectPosition: 'top' }} />
          )}
        </div>
        <span style={{ color: '#eafcff', fontWeight: 800, fontFamily: "'Baloo 2',sans-serif", fontSize: 15, whiteSpace: 'nowrap' }}>
          Hey, {name || 'Runner'}!
        </span>
      </div>

      {/* progress */}
      <div style={{ flex: 1, minWidth: 90 }}>
        <div
          style={{
            height: 14,
            borderRadius: 999,
            background: 'rgba(10,6,32,0.7)',
            border: '2px solid rgba(58,214,255,0.5)',
            boxShadow: '0 0 10px rgba(58,214,255,0.4)',
            overflow: 'hidden',
          }}
        >
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            style={{ height: '100%', background: 'linear-gradient(90deg,#ff3ad6,#3ad6ff)', boxShadow: '0 0 14px #3ad6ff' }}
          />
        </div>
        <div style={{ color: '#b9a9ff', fontSize: 11, fontWeight: 700, marginTop: 3, textShadow: '0 0 6px #6a3cff' }}>
          Question {Math.min(index + 1, total)} / {total} · CYBER CAFÉ — SECTOR 7
        </div>
      </div>

      {/* level chip */}
      <div style={{ ...panel, color: '#3aff8a', textShadow: '0 0 8px #3aff8a', fontWeight: 800 }}>
        ⚡ RUN
      </div>
    </div>
  );
}

const panel = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  background: 'rgba(16,10,44,0.6)',
  backdropFilter: 'blur(6px)',
  padding: '6px 14px',
  borderRadius: 12,
  border: '1px solid rgba(138,60,255,0.5)',
  boxShadow: '0 0 16px rgba(138,60,255,0.3)',
};
