import React, { useRef, useEffect } from 'react';

// Elegant postcard writing area: a free-text, multiline, auto-growing textarea
// styled as ink on ruled parchment. Reports typing activity so the character can
// react, and supports keyboard / mouse / touch.
export default function LetterInput({ value, onChange, disabled, onEnterSend }) {
  const ref = useRef(null);

  // auto-grow
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 220) + 'px';
  }, [value]);

  return (
    <div style={{ position: 'relative' }}>
      <textarea
        ref={ref}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // Enter sends, Shift+Enter makes a new line
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onEnterSend?.();
          }
        }}
        rows={2}
        placeholder="Write your reply here…"
        aria-label="Your answer"
        className="cw-scroll"
        style={{
          width: '100%',
          minHeight: 72,
          maxHeight: 220,
          resize: 'none',
          padding: '12px 14px',
          borderRadius: 10,
          border: '2px solid rgba(201,138,75,0.5)',
          background:
            'repeating-linear-gradient(transparent, transparent 31px, rgba(123,75,42,0.18) 32px)',
          backgroundColor: 'rgba(255,255,255,0.55)',
          color: '#4a2a16',
          fontFamily: "'Baloo 2', 'Nunito', cursive",
          fontSize: 19,
          lineHeight: '32px',
          outline: 'none',
          caretColor: '#C8556A',
          boxShadow: 'inset 0 2px 6px rgba(123,75,42,0.12)',
          opacity: disabled ? 0.7 : 1,
          transition: 'opacity 0.3s',
        }}
      />
    </div>
  );
}
