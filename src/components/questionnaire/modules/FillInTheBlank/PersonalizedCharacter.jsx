import React, { useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DEFAULT_CHARACTERS } from '../../../../avatar-pipeline/compositeAvatar.js';

// Seated, cross-legged character typing on a laptop (illustrated for this module).
// Reuses the SAME onboarding identity: the real detected face crop is composited
// onto the head. Default-character users get their chosen preset's face colours.
//   idle     -> gentle breathing + occasional blink
//   typing   -> hands tap the keyboard + spark lines + screen flickers
//   thinking -> slow breathing + a thought bubble
export default function PersonalizedCharacter({ avatar, state = 'idle', scale = 1 }) {
  const uid = useId().replace(/:/g, '');
  const typing = state === 'typing';
  const faceUrl = avatar?.faceCropUrl || null;
  const preset = avatar?.defaultId
    ? DEFAULT_CHARACTERS.find((c) => c.id === avatar.defaultId)
    : null;
  const skin = preset?.skin || '#EAB58C';
  const hair = preset?.hair || '#3A2416';

  const W = 300 * scale;
  const H = 330 * scale;

  const tap = (delay) =>
    typing
      ? { y: [0, -5, 0], transition: { duration: 0.2, repeat: Infinity, delay, ease: 'easeInOut' } }
      : { y: 0 };

  return (
    <div style={{ position: 'relative', width: W, height: H }}>
      <motion.div
        animate={{ scaleY: [1, 1, 0.99, 1, 1], y: [0, -3, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ width: W, height: H, transformOrigin: 'bottom center' }}
      >
        <svg viewBox="0 0 300 330" width={W} height={H}>
          <defs>
            <clipPath id={`head-${uid}`}>
              <path d="M150 56 q54 0 54 54 q0 50 -54 54 q-54 -4 -54 -54 q0 -54 54 -54 Z" />
            </clipPath>
            <linearGradient id={`hoodie-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#A6443F" />
              <stop offset="1" stopColor="#7E2F2C" />
            </linearGradient>
            <linearGradient id={`jeans-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3B4A78" />
              <stop offset="1" stopColor="#2A3559" />
            </linearGradient>
          </defs>

          {/* ground shadow */}
          <ellipse cx="150" cy="316" rx="124" ry="15" fill="rgba(42,22,15,0.28)" />

          {/* ---- crossed legs ---- */}
          <path
            d="M46 300 Q44 256 96 252 L204 252 Q256 256 254 300 Q150 326 46 300 Z"
            fill={`url(#jeans-${uid})`}
          />
          {/* crossed shins */}
          <path d="M96 258 Q150 248 196 286 Q150 300 96 288 Z" fill="#2A3559" />
          <path d="M204 258 Q150 248 104 286 Q150 300 204 288 Z" fill="#33406B" opacity="0.95" />
          {/* shoes */}
          <g fill="#F4F1EA" stroke="#C7C1B4" strokeWidth="2">
            <ellipse cx="96" cy="298" rx="26" ry="15" />
            <ellipse cx="204" cy="298" rx="26" ry="15" />
          </g>
          <path d="M74 300 q22 10 44 0" stroke="#C7C1B4" strokeWidth="2" fill="none" />
          <path d="M182 300 q22 10 44 0" stroke="#C7C1B4" strokeWidth="2" fill="none" />

          {/* ---- hood behind neck ---- */}
          <path d="M112 150 L188 150 L196 184 L104 184 Z" fill="#6E2A27" />

          {/* ---- torso hoodie ---- */}
          <path
            d="M104 176 Q100 150 150 146 Q200 150 196 176 L210 250 Q150 266 90 250 Z"
            fill={`url(#hoodie-${uid})`}
          />
          {/* pocket */}
          <path d="M118 224 Q150 240 182 224" stroke="#6E2A27" strokeWidth="4" fill="none" />
          {/* drawstrings */}
          <line x1="140" y1="162" x2="138" y2="196" stroke="#F0E3D0" strokeWidth="3" />
          <line x1="160" y1="162" x2="162" y2="196" stroke="#F0E3D0" strokeWidth="3" />

          {/* ---- neck + head ---- */}
          <rect x="138" y="150" width="24" height="18" rx="8" fill={skin} />
          {faceUrl ? (
            <>
              <image
                href={faceUrl}
                x="90"
                y="48"
                width="120"
                height="128"
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#head-${uid})`}
              />
              <path
                d="M150 56 q54 0 54 54 q0 50 -54 54 q-54 -4 -54 -54 q0 -54 54 -54 Z"
                fill="none"
                stroke="rgba(42,22,15,0.18)"
                strokeWidth="2"
              />
            </>
          ) : (
            <DrawnFace skin={skin} hair={hair} />
          )}

          {/* ---- laptop on the lap ---- */}
          {/* lid (back, facing away from us) */}
          <path d="M104 244 L196 244 L186 196 L114 196 Z" fill="#AEB6BF" />
          <path d="M104 244 L196 244 L186 196 L114 196 Z" fill="none" stroke="#8A929C" strokeWidth="3" />
          {/* café emblem on lid */}
          <g transform="translate(150 220)">
            <circle r="13" fill="#EFE7DA" />
            <text x="0" y="5" textAnchor="middle" fontSize="15">☕</text>
          </g>
          {/* base / keyboard */}
          <path d="M92 244 L208 244 L218 262 L82 262 Z" fill="#C7CCD2" />
          <path d="M92 244 L208 244 L218 262 L82 262 Z" fill="none" stroke="#9AA3AD" strokeWidth="2" />
          <rect x="104" y="248" width="92" height="9" rx="2" fill="#9AA3AD" opacity="0.7" />

          {/* ---- arms + typing hands ---- */}
          <motion.g animate={tap(0)}>
            <path d="M110 182 Q92 210 118 240" stroke={`#A6443F`} strokeWidth="20" strokeLinecap="round" fill="none" />
            <circle cx="122" cy="244" r="12" fill={skin} />
          </motion.g>
          <motion.g animate={tap(0.1)}>
            <path d="M190 182 Q208 210 182 240" stroke={`#8E3734`} strokeWidth="20" strokeLinecap="round" fill="none" />
            <circle cx="178" cy="244" r="12" fill={skin} />
          </motion.g>

          {/* ---- typing sparks ---- */}
          <motion.g
            animate={typing ? { opacity: [0.2, 1, 0.2] } : { opacity: 0 }}
            transition={{ duration: 0.4, repeat: Infinity }}
            stroke="#F2C14E"
            strokeWidth="4"
            strokeLinecap="round"
          >
            <line x1="214" y1="96" x2="230" y2="86" />
            <line x1="220" y1="112" x2="238" y2="108" />
            <line x1="212" y1="128" x2="230" y2="128" />
          </motion.g>
        </svg>
      </motion.div>

      {/* thought bubble */}
      <AnimatePresence>
        {state === 'thinking' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6 }}
            style={bubble}
          >
            💭
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DrawnFace({ skin, hair }) {
  return (
    <g>
      {/* hair back */}
      <path d="M96 104 q0 -54 54 -54 q54 0 54 54 q-10 -22 -54 -22 q-44 0 -54 22 Z" fill={hair} />
      {/* face */}
      <path d="M150 56 q54 0 54 54 q0 50 -54 54 q-54 -4 -54 -54 q0 -54 54 -54 Z" fill={skin} />
      {/* fringe */}
      <path d="M100 96 q16 -30 50 -30 q34 0 50 30 q-22 -14 -50 -14 q-28 0 -50 14 Z" fill={hair} />
      {/* eyes */}
      <g fill="#2A160F">
        <circle cx="128" cy="108" r="7" />
        <circle cx="172" cy="108" r="7" />
      </g>
      <circle cx="126" cy="106" r="2" fill="#fff" />
      <circle cx="170" cy="106" r="2" fill="#fff" />
      {/* cheeks */}
      <g fill="rgba(200,85,106,0.25)">
        <circle cx="120" cy="126" r="9" />
        <circle cx="180" cy="126" r="9" />
      </g>
      {/* smile */}
      <path d="M134 132 q16 16 32 0" stroke="#2A160F" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
}

const bubble = {
  position: 'absolute',
  top: 2,
  right: 6,
  width: 40,
  height: 40,
  borderRadius: '50%',
  background: '#FFF9F1',
  display: 'grid',
  placeItems: 'center',
  fontSize: 20,
  boxShadow: '0 4px 10px rgba(42,22,15,0.25)',
  zIndex: 4,
};
