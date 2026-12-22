import React, { useMemo } from 'react';

// Deep-space futuristic café backdrop + scrolling neon glass floor.
// Rendered as flat z-indexed layers (bg behind, floor above it); the gates live
// in a separate perspective layer owned by the module, so stacking stays simple.
export default function FuturisticCafeScene() {
  const stars = useMemo(
    () =>
      Array.from({ length: 70 }).map(() => ({
        x: Math.random() * 100,
        y: Math.random() * 60,
        s: Math.random() * 2 + 1,
        d: Math.random() * 4,
        t: 2 + Math.random() * 3,
      })),
    []
  );

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {/* deep space gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(120% 90% at 50% 8%, #3a1b6b 0%, #241049 36%, #120a2e 70%, #0a0620 100%)',
        }}
      />
      {/* nebula glows */}
      <div style={nebula('14%', '18%', 'rgba(214,60,175,0.33)', 420)} />
      <div style={nebula('80%', '12%', 'rgba(58,214,207,0.3)', 380)} />
      <div style={nebula('50%', '2%', 'rgba(138,60,255,0.33)', 520)} />

      {/* stars */}
      {stars.map((st, i) => (
        <span
          key={i}
          style={{
            position: 'absolute',
            left: `${st.x}%`,
            top: `${st.y}%`,
            width: st.s,
            height: st.s,
            borderRadius: '50%',
            background: '#fff',
            opacity: 0.8,
            animation: `cw-tw ${st.t}s ${st.d}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* planet */}
      <div
        style={{
          position: 'absolute',
          top: '4%',
          left: '16%',
          width: 120,
          height: 120,
          borderRadius: '50%',
          background:
            'radial-gradient(circle at 35% 30%, #6a8cff 0%, #3a4db0 45%, #1a1f5a 80%)',
          boxShadow: '0 0 60px rgba(90,120,255,0.5), inset -12px -8px 30px rgba(0,0,0,0.5)',
        }}
      />
      {/* shooting hex shards */}
      {[
        { x: '6%', y: '28%', c: '#3ad6ff' },
        { x: '90%', y: '22%', c: '#ff3ad6' },
        { x: '84%', y: '40%', c: '#3aff8a' },
      ].map((h, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: h.x,
            top: h.y,
            width: 26,
            height: 26,
            background: h.c,
            opacity: 0.25,
            clipPath: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)',
            animation: `cw-float ${5 + i}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* horizon glow line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '52%',
          height: 3,
          background: 'linear-gradient(90deg, transparent, #ff3ad6, #3ad6ff, transparent)',
          boxShadow: '0 0 24px #a93cff',
        }}
      />

      {/* scrolling neon glass floor */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '52%',
          bottom: 0,
          perspective: 420,
          perspectiveOrigin: '50% 0%',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '-50%',
            width: '200%',
            top: 0,
            height: '320%',
            transformOrigin: '50% 0%',
            transform: 'rotateX(68deg)',
            background:
              'linear-gradient(90deg, rgba(58,214,255,0.5) 1px, transparent 1px) 0 0 / 80px 100%,' +
              'linear-gradient(rgba(255,58,214,0.45) 2px, transparent 2px) 0 0 / 100% 80px,' +
              'linear-gradient(180deg, #160a33 0%, #0a0620 100%)',
            animation: 'cw-floor 1.1s linear infinite',
          }}
        />
        {/* glossy reflection sheen + lane glows */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(60% 80% at 50% 100%, rgba(138,60,255,0.25), transparent 70%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      <style>{`
        @keyframes cw-tw { 0%,100%{opacity:0.25} 50%{opacity:1} }
        @keyframes cw-floor { from{ background-position: 0 0, 0 0, 0 0 } to { background-position: 0 0, 0 80px, 0 0 } }
        @keyframes cw-float { 0%,100%{ transform: translateY(0) rotate(0) } 50%{ transform: translateY(-14px) rotate(20deg) } }
        @keyframes cw-gate-scan { from{ transform: translateY(0) } to { transform: translateY(14px) } }
        @keyframes cw-gate-pulse { 0%,100%{ filter: brightness(1) } 50%{ filter: brightness(1.5) } }
        @keyframes cw-gate-rise { 0%{ transform: translateY(0); opacity:0 } 20%{opacity:1} 100%{ transform: translateY(-${0 + 120}px); opacity:0 } }
      `}</style>
    </div>
  );
}

const nebula = (left, top, color, size) => ({
  position: 'absolute',
  left,
  top,
  width: size,
  height: size,
  transform: 'translate(-50%,-30%)',
  background: `radial-gradient(circle, ${color} 0%, transparent 60%)`,
  filter: 'blur(10px)',
  pointerEvents: 'none',
});
