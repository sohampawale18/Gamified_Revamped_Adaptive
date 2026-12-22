import React, { forwardRef } from 'react';

// A large futuristic answer gate. The module positions it in 3D (writes the
// root transform each frame for the endless-runner approach); this component owns
// the visuals: glowing frame, semi-transparent energy field, label, particles and
// a floor reflection.
const GW = 230;
const GH = 300;

const AnswerGate = forwardRef(function AnswerGate(
  { label, theme, selected, dimmed, onSelect },
  ref
) {
  const c = theme; // { main, glow, field }

  const Face = ({ mirror }) => (
    <div
      style={{
        position: 'relative',
        width: GW,
        height: GH,
        transform: mirror ? 'scaleY(-1)' : 'none',
        opacity: mirror ? 0.22 : 1,
        WebkitMaskImage: mirror ? 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 70%)' : 'none',
        maskImage: mirror ? 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 70%)' : 'none',
        filter: mirror ? 'blur(1.5px)' : 'none',
      }}
    >
      {/* energy field */}
      <div
        style={{
          position: 'absolute',
          inset: 16,
          borderRadius: 10,
          background: `linear-gradient(160deg, ${c.field}, transparent 60%)`,
          boxShadow: `inset 0 0 40px ${c.glow}`,
          backdropFilter: 'blur(2px)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `repeating-linear-gradient(0deg, ${c.glow}22 0 2px, transparent 2px 14px)`,
            animation: 'cw-gate-scan 2.2s linear infinite',
            opacity: 0.6,
          }}
        />
      </div>

      {/* glowing frame */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: 14,
          border: `6px solid ${c.main}`,
          boxShadow: `0 0 24px ${c.glow}, 0 0 60px ${c.glow}, inset 0 0 24px ${c.glow}`,
          animation: selected ? 'cw-gate-pulse 0.5s ease-in-out infinite' : 'none',
        }}
      />
      {/* corner nodes */}
      {[
        { top: -8, left: -8 },
        { top: -8, right: -8 },
        { bottom: -8, left: -8 },
        { bottom: -8, right: -8 },
      ].map((p, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: c.main,
            boxShadow: `0 0 14px ${c.glow}`,
            ...p,
          }}
        />
      ))}

      {/* label */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontFamily: "'Baloo 2', sans-serif",
          fontWeight: 800,
          fontSize: 56,
          letterSpacing: 2,
          color: '#fff',
          textShadow: `0 0 10px ${c.glow}, 0 0 24px ${c.glow}, 0 0 40px ${c.main}`,
        }}
      >
        {label}
      </div>

      {/* particles */}
      {!mirror &&
        [0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            style={{
              position: 'absolute',
              left: `${12 + i * 18}%`,
              bottom: 8,
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: c.main,
              boxShadow: `0 0 8px ${c.glow}`,
              animation: `cw-gate-rise ${1.6 + i * 0.3}s ${i * 0.2}s ease-in infinite`,
            }}
          />
        ))}
    </div>
  );

  return (
    <div
      ref={ref}
      onClick={onSelect}
      role="button"
      aria-label={`Answer ${label}`}
      style={{
        position: 'absolute',
        left: '50%',
        top: '40%',
        width: GW,
        height: GH,
        marginLeft: -GW / 2,
        marginTop: -GH / 2,
        cursor: dimmed ? 'default' : 'pointer',
        willChange: 'transform, opacity',
        // opacity + transform are written by the game loop (module RAF)
        pointerEvents: dimmed ? 'none' : 'auto',
      }}
    >
      <Face />
      {/* reflection */}
      <div style={{ position: 'absolute', top: '100%', left: 0 }}>
        <Face mirror />
      </div>
    </div>
  );
});

export default AnswerGate;
export { GW, GH };
