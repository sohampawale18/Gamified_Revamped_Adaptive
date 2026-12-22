import React from 'react';
import { motion } from 'framer-motion';

// "How to play" overlay for the single_choice Mario module.
export default function Instructions({ onStart }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        background: 'rgba(42,22,15,0.8)',
        zIndex: 40,
        padding: 18,
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        style={{
          background: '#FFF9F1',
          borderRadius: 20,
          padding: 'clamp(20px,3vw,30px)',
          maxWidth: 520,
          width: '100%',
          textAlign: 'center',
          border: '4px solid #7B4B2A',
          boxShadow: '0 12px 0 #5A3A28',
        }}
      >
        <div style={{ fontSize: 40 }}>🍄</div>
        <h2 style={{ color: '#3B2218', marginTop: 6, fontSize: 24 }}>How to play</h2>
        <p style={{ color: '#7B4B2A', fontSize: 14, margin: '6px 0 16px' }}>
          Each question is a mini Mario level. Choose your answer by smashing its block!
        </p>

        <div style={{ display: 'grid', gap: 10, textAlign: 'left' }}>
          {[
            ['⬅️ ➡️', 'Arrow keys (or A / D) to walk and run'],
            ['⬆️ / Space', 'Jump'],
            ['🧱', 'Jump UP into an answer block to pick that answer'],
            ['👆', 'Or just click / tap an answer block — your hero runs over and smashes it'],
            ['🪙', 'Smashed blocks burst coins — collect them all!'],
          ].map(([k, v]) => (
            <div key={v} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <span
                style={{
                  minWidth: 74,
                  textAlign: 'center',
                  fontWeight: 800,
                  background: '#C98A4B',
                  color: '#2A160F',
                  borderRadius: 8,
                  padding: '6px 4px',
                  fontSize: 13,
                }}
              >
                {k}
              </span>
              <span style={{ color: '#3B2218', fontSize: 14, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </div>

        <p style={{ color: '#A66E36', fontSize: 12, margin: '14px 0 16px' }}>
          There are no wrong answers — this is a fun survey. Pick what feels right!
        </p>

        <button
          onClick={onStart}
          style={{
            padding: '14px 34px',
            borderRadius: 999,
            background: '#C8556A',
            color: '#fff',
            fontWeight: 800,
            fontSize: 18,
            boxShadow: '0 6px 0 #A23E52',
          }}
        >
          Let's go! ▶
        </button>
      </motion.div>
    </motion.div>
  );
}
