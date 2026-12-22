import React, { useState } from 'react';
import { motion } from 'framer-motion';

// Interim panel for question types whose dedicated game module isn't built yet
// (yes_no, scale, multi_select, fill_up). Clearly labelled, but still functional
// so the survey completes and real answers are captured.
export default function ComingSoonPanel({ question, onSubmit }) {
  const { question_type, options = [], max_response } = question;
  const [text, setText] = useState('');
  const [multi, setMulti] = useState([]);

  const typeName = {
    yes_no: 'Yes / No',
    scale: 'Scale',
    multi_select: 'Multi-select',
    fill_up: 'Fill-up',
  }[question_type] || question_type;

  const toggleMulti = (opt) => {
    setMulti((cur) => {
      if (cur.includes(opt)) return cur.filter((o) => o !== opt);
      if (max_response && cur.length >= max_response) return cur;
      return [...cur, opt];
    });
  };

  return (
    <motion.div
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 60, opacity: 0 }}
      style={{
        position: 'absolute',
        bottom: 'clamp(14px, 3vh, 34px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(620px, 94vw)',
        zIndex: 12,
        background: 'linear-gradient(180deg,#FFF9F1,#F6E9D7)',
        border: '4px solid #7B4B2A',
        borderRadius: 16,
        padding: 16,
        boxShadow: '0 10px 0 #5A3A28, 0 20px 40px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, color: '#C8556A', marginBottom: 10, letterSpacing: 0.4 }}>
        🚧 {typeName} MODULE COMING SOON · interim answer (the single-choice Mario module is the one built now)
      </div>

      {question_type === 'fill_up' && (
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && text.trim() && onSubmit(text.trim())}
            placeholder="Type your answer…"
            style={inputStyle}
          />
          <button onClick={() => text.trim() && onSubmit(text.trim())} disabled={!text.trim()} style={submitBtn(!!text.trim())}>
            Submit
          </button>
        </div>
      )}

      {(question_type === 'yes_no' || question_type === 'scale') && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {options.map((opt) => (
            <button key={opt} onClick={() => onSubmit(opt)} style={optBtn(false)}>
              {opt}
            </button>
          ))}
        </div>
      )}

      {question_type === 'multi_select' && (
        <div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {options.map((opt) => (
              <button key={opt} onClick={() => toggleMulti(opt)} style={optBtn(multi.includes(opt))}>
                {multi.includes(opt) ? '✓ ' : ''}
                {opt}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <span style={{ fontSize: 12, color: '#7B4B2A', fontWeight: 700 }}>
              {multi.length}/{max_response} selected
            </span>
            <button onClick={() => multi.length && onSubmit(multi)} disabled={!multi.length} style={submitBtn(!!multi.length)}>
              Done
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

const inputStyle = {
  flex: 1,
  padding: '12px 14px',
  borderRadius: 12,
  border: '2px solid #C98A4B',
  background: '#FFF9F1',
  fontSize: 16,
  color: '#3B2218',
  outline: 'none',
};
const submitBtn = (on) => ({
  padding: '12px 20px',
  borderRadius: 12,
  background: on ? '#C8556A' : '#d8c3b0',
  color: '#fff',
  fontWeight: 800,
  fontSize: 15,
  opacity: on ? 1 : 0.6,
});
const optBtn = (active) => ({
  padding: '10px 16px',
  borderRadius: 999,
  background: active ? '#C98A4B' : '#FFF9F1',
  border: active ? '2px solid #7B4B2A' : '2px solid #E3B079',
  color: '#5A3A28',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
});
