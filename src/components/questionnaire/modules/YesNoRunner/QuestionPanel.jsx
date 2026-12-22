import React from 'react';
import { motion } from 'framer-motion';

// Floating futuristic question panel. Animates in when a new question appears and
// adapts to different question lengths. Never hardcodes question text.
export default function QuestionPanel({ questionNo, text }) {
  return (
    <motion.div
      key={questionNo}
      initial={{ opacity: 0, y: -30, rotateX: -30 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      style={{
        position: 'absolute',
        top: 'clamp(66px, 11vh, 104px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(640px, 92vw)',
        zIndex: 5,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          padding: '16px 24px',
          borderRadius: 16,
          background: 'linear-gradient(160deg, rgba(26,16,64,0.82), rgba(12,8,36,0.82))',
          border: '2px solid rgba(58,214,255,0.6)',
          boxShadow: '0 0 30px rgba(58,214,255,0.35), inset 0 0 20px rgba(138,60,255,0.25)',
          backdropFilter: 'blur(8px)',
          textAlign: 'center',
        }}
      >
        {/* top ticks */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 8 }}>
          <span style={chip('#3ad6ff')}>{questionNo}</span>
          <span style={chip('#ff3ad6')}>DECIDE & RUN</span>
        </div>
        <h2
          style={{
            fontFamily: "'Baloo 2', sans-serif",
            fontSize: 'clamp(18px, 2.8vw, 26px)',
            color: '#eafcff',
            lineHeight: 1.3,
            margin: 0,
            textShadow: '0 0 14px rgba(58,214,255,0.5)',
          }}
        >
          {text}
        </h2>
        <p style={{ margin: '8px 0 0', fontSize: 12.5, color: '#b9a9ff', fontWeight: 700 }}>
          Tap a gate — your runner sprints through it!
        </p>
      </div>
    </motion.div>
  );
}

const chip = (c) => ({
  fontFamily: "'Press Start 2P', monospace",
  fontSize: 9,
  color: '#0a0620',
  background: c,
  padding: '4px 7px',
  borderRadius: 4,
  boxShadow: `0 0 10px ${c}`,
});
