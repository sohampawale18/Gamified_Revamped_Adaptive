import React from 'react';
import { motion } from 'framer-motion';
import SpritePlayer from '../../../common/SpritePlayer.jsx';

// The reused onboarding avatar as the endless-runner. Front-facing so the user's
// real facial identity stays visible; the world rushes past to imply forward
// motion. Moves between lanes and bursts "through" the chosen gate.
//   lane: -1 (YES/left) | 0 (centre) | 1 (NO/right)
//   phase: 'run' | 'through'
export default function RunnerCharacter({ sheet, lane = 0, phase = 'run', laneOffset = 150 }) {
  const w = 150;
  const h = 196;

  return (
    <motion.div
      animate={{
        x: lane * laneOffset,
        scale: phase === 'through' ? 1.6 : 1,
        opacity: phase === 'through' ? 0 : 1,
        y: phase === 'through' ? -40 : 0,
      }}
      transition={{
        x: { type: 'spring', stiffness: 120, damping: 16 },
        scale: { duration: 0.7, ease: 'easeIn' },
        opacity: { duration: 0.7 },
        y: { duration: 0.7 },
      }}
      style={{
        position: 'absolute',
        left: '50%',
        bottom: '9%',
        width: w,
        marginLeft: -w / 2,
        zIndex: 3,
        pointerEvents: 'none',
      }}
    >
      {/* neon ground glow under feet */}
      <div
        style={{
          position: 'absolute',
          bottom: -6,
          left: '50%',
          transform: 'translateX(-50%)',
          width: w * 0.7,
          height: 18,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(58,214,255,0.6), transparent 70%)',
          filter: 'blur(2px)',
        }}
      />

      {/* character */}
      {sheet && (
        <SpritePlayer
          sheetUrl={sheet.sheetUrl}
          frameW={sheet.frameW}
          frameH={sheet.frameH}
          sequence={[2, 3, 4, 5]}
          fps={12}
          bob={false}
          width={w}
          height={h}
          style={{ filter: 'drop-shadow(0 0 10px rgba(138,60,255,0.6))' }}
        />
      )}

      {/* reflection */}
      {sheet && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            transform: 'scaleY(-1)',
            opacity: 0.2,
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 60%)',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent 60%)',
            filter: 'blur(1px)',
          }}
        >
          <SpritePlayer
            sheetUrl={sheet.sheetUrl}
            frameW={sheet.frameW}
            frameH={sheet.frameH}
            sequence={[2, 3, 4, 5]}
            fps={12}
            bob={false}
            width={w}
            height={h}
          />
        </div>
      )}
    </motion.div>
  );
}
