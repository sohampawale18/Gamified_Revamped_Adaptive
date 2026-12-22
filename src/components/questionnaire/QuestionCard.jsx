import React from 'react';
import { motion } from 'framer-motion';

const TYPE_LABEL = {
  single_choice: 'Pick one',
  yes_no: 'Yes or no',
  scale: 'How likely?',
  multi_select: 'Choose up to',
  fill_up: 'Type your answer',
};

// Retro parchment question card. Shows the actual backend question (never hardcoded).
export default function QuestionCard({ question, index, total, hint }) {
  if (!question) return null;
  const typeLabel =
    question.question_type === 'multi_select'
      ? `Choose up to ${question.max_response}`
      : TYPE_LABEL[question.question_type] || 'Answer';

  return (
    <motion.div
      key={question.question_no}
      initial={{ y: -30, opacity: 0, rotate: -1 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      style={{
        position: 'absolute',
        top: 'clamp(66px, 10vh, 92px)',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(620px, 92vw)',
        zIndex: 9,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(180deg,#FFF9F1,#F6E9D7)',
          border: '4px solid #7B4B2A',
          borderRadius: 16,
          padding: '14px 20px 16px',
          boxShadow: '0 10px 0 #5A3A28, 0 24px 40px rgba(0,0,0,0.4)',
        }}
      >
        {/* pixel corner pins */}
        {[
          { top: 6, left: 6 },
          { top: 6, right: 6 },
          { bottom: 6, left: 6 },
          { bottom: 6, right: 6 },
        ].map((pos, i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              width: 8,
              height: 8,
              background: '#C98A4B',
              boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.25)',
              ...pos,
            }}
          />
        ))}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <span
            style={{
              fontFamily: "'Press Start 2P', monospace",
              fontSize: 10,
              color: '#FFF9F1',
              background: '#C8556A',
              padding: '5px 8px',
              borderRadius: 4,
            }}
          >
            {question.question_no}
          </span>
          <span style={{ fontWeight: 800, fontSize: 12, color: '#A66E36', textTransform: 'uppercase', letterSpacing: 1 }}>
            {typeLabel}
          </span>
          <span style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 12, color: '#7B4B2A' }}>
            {index + 1}/{total}
          </span>
        </div>

        <h2
          style={{
            fontFamily: "'Baloo 2', sans-serif",
            fontSize: 'clamp(16px, 2.4vw, 22px)',
            color: '#3B2218',
            lineHeight: 1.22,
          }}
        >
          {question.question}
        </h2>

        <p style={{ margin: '6px 0 0', fontSize: 12.5, color: '#7B4B2A', fontWeight: 600 }}>
          {hint}
        </p>
      </div>
    </motion.div>
  );
}
