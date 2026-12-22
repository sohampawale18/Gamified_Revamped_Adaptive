import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Minimal stand-in for the (future) fill-up module so the sample survey runs
// end-to-end. Clearly labelled as a lightweight text module — the rich fill-up
// experience is a later milestone (only the MCQ module is fully built now).
export default function FillUpPanel({ onSubmit }) {
  const [value, setValue] = useState('');
  const submit = () => {
    const v = value.trim();
    if (!v) return;
    onSubmit(v);
  };
  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      style={{
        position: 'absolute',
        bottom: 'clamp(16px, 4vh, 40px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(520px, 92vw)',
        zIndex: 9,
        background: 'linear-gradient(180deg,#FFF9F1,#F6E9D7)',
        border: '4px solid #7B4B2A',
        borderRadius: 16,
        padding: 16,
        boxShadow: '0 10px 0 #5A3A28, 0 20px 40px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, color: '#C8556A', marginBottom: 8, letterSpacing: 0.5 }}>
        ✍️ TEXT ANSWER · lightweight module (full fill-up experience coming later)
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Type your answer…"
          style={{
            flex: 1,
            padding: '12px 14px',
            borderRadius: 12,
            border: '2px solid #C98A4B',
            background: '#FFF9F1',
            fontSize: 16,
            color: '#3B2218',
            outline: 'none',
          }}
        />
        <button
          onClick={submit}
          disabled={!value.trim()}
          style={{
            padding: '12px 20px',
            borderRadius: 12,
            background: value.trim() ? '#C8556A' : '#C9a',
            color: '#fff',
            fontWeight: 800,
            fontSize: 15,
            opacity: value.trim() ? 1 : 0.5,
          }}
        >
          Submit
        </button>
      </div>
    </motion.div>
  );
}
