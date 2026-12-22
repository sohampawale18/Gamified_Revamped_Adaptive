import React from 'react';

// On-screen D-pad + jump for touch devices. Each button reports press/release to
// the Phaser scene via setTouch. Hidden on devices without touch.
export default function TouchControls({ onTouch }) {
  const hasTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  if (!hasTouch) return null;

  const bind = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      onTouch({ [key]: true });
    },
    onPointerUp: (e) => {
      e.preventDefault();
      onTouch({ [key]: false });
    },
    onPointerLeave: () => onTouch({ [key]: false }),
    onPointerCancel: () => onTouch({ [key]: false }),
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 18,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'space-between',
        padding: '0 18px',
        zIndex: 13,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', gap: 12, pointerEvents: 'auto' }}>
        <button aria-label="Move left" style={padBtn} {...bind('left')}>
          ◀
        </button>
        <button aria-label="Move right" style={padBtn} {...bind('right')}>
          ▶
        </button>
      </div>
      <button aria-label="Jump" style={{ ...padBtn, background: 'rgba(200,85,106,0.85)' }} {...bind('jump')}>
        ⤒
      </button>
    </div>
  );
}

const padBtn = {
  width: 64,
  height: 64,
  borderRadius: 16,
  background: 'rgba(42,22,15,0.55)',
  color: '#FFF9F1',
  fontSize: 26,
  fontWeight: 800,
  touchAction: 'none',
  userSelect: 'none',
  boxShadow: '0 4px 0 rgba(0,0,0,0.3)',
};
