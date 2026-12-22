import React from 'react';
import { motion } from 'framer-motion';

// Displays the actual backend question on the postcard. Underscore blanks in the
// wording are preserved and gently highlighted.
export default function PostcardQuestion({ questionNo, text }) {
  // Highlight any run of underscores (the "blank") without altering the wording.
  const parts = String(text).split(/(_{2,})/g);

  return (
    <div style={{ textAlign: 'center' }}>
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 2,
          color: '#A66E36',
          textTransform: 'uppercase',
        }}
      >
        <span>✈</span> A letter from the café · {questionNo}
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        style={{
          fontFamily: "'Baloo 2', sans-serif",
          fontSize: 'clamp(18px, 2.6vw, 26px)',
          color: '#3B2218',
          lineHeight: 1.3,
          margin: '6px 0 0',
          textShadow: '0 1px 0 rgba(255,255,255,0.6)',
        }}
      >
        {parts.map((p, i) =>
          /^_{2,}$/.test(p) ? (
            <span
              key={i}
              style={{
                display: 'inline-block',
                minWidth: 90,
                margin: '0 4px',
                borderBottom: '3px dashed #C8556A',
                color: 'transparent',
              }}
            >
              {p}
            </span>
          ) : (
            <span key={i}>{p}</span>
          )
        )}
      </motion.h2>
    </div>
  );
}
