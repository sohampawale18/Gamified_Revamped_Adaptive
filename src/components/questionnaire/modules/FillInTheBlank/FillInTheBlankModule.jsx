import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Screen from '../../../common/Screen.jsx';
import HUD from '../../HUD.jsx';
import { useStore } from '../../../../state/store.js';
import PostcardScene from './PostcardScene.jsx';
import PersonalizedCharacter from './PersonalizedCharacter.jsx';
import LetterInput from './LetterInput.jsx';
import SendButton from './SendButton.jsx';
import PostboxAnimation from './PostboxAnimation.jsx';
import LetterFoldAnimation from './LetterFoldAnimation.jsx';
import EnvelopeAnimation from './EnvelopeAnimation.jsx';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Split a question around its first underscore blank, and peel off a leading
// "heading:" clause so the sentence reads like the reference postcard.
function parseQuestion(text) {
  const m = String(text).match(/_{2,}/);
  if (!m) return { hasBlank: false, heading: null, lead: text, after: '' };
  const idx = m.index;
  let before = text.slice(0, idx);
  const after = text.slice(idx + m[0].length);
  let heading = null;
  const colon = before.indexOf(':');
  if (colon !== -1 && colon < before.length - 2) {
    heading = before.slice(0, colon + 1).trim();
    before = before.slice(colon + 1);
  }
  return { hasBlank: true, heading, lead: before, after };
}

// ---------------------------------------------------------------------------
// Module 02 — Fill in the Blank: the magical postcard experience.
// ---------------------------------------------------------------------------
export default function FillInTheBlankModule({ question }) {
  const name = useStore((s) => s.user.name);
  const avatar = useStore((s) => s.avatar);
  const coins = useStore((s) => s.questionnaire.coins);
  const currentIndex = useStore((s) => s.questionnaire.currentIndex);
  const total = useStore((s) => s.questionnaire.orderedQuestions.length);
  const commitAndAdvance = useStore((s) => s.commitAndAdvance);

  const [answer, setAnswer] = useState('');
  const [typingState, setTypingState] = useState('idle');
  const [stage, setStage] = useState('write'); // write | fold | envelope | delivered
  const [delivery, setDelivery] = useState({ rect: null, target: null });
  const [postbox, setPostbox] = useState('idle'); // idle | open | bounce
  const [emptyMsg, setEmptyMsg] = useState('');
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const postcardRef = useRef(null);
  const slotRef = useRef(null);
  const idleTimer = useRef(null);
  const submittedRef = useRef(false);
  const startRef = useRef(performance.now());
  const audioRef = useRef(null);

  useEffect(() => {
    startRef.current = performance.now();
    return () => clearTimeout(idleTimer.current);
  }, []);

  const playTick = useCallback(() => {
    if (muted) return;
    try {
      let ctx = audioRef.current;
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        audioRef.current = ctx;
      }
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.value = 420 + Math.random() * 120;
      g.gain.setValueAtTime(0.04, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.05);
    } catch {
      /* ignore */
    }
  }, [muted]);

  const onType = (val) => {
    if (stage !== 'write') return;
    const grew = val.length > answer.length;
    setAnswer(val);
    if (emptyMsg) setEmptyMsg('');
    if (val.trim() === '') {
      setTypingState('idle');
      clearTimeout(idleTimer.current);
      return;
    }
    setTypingState('typing');
    if (grew) playTick();
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setTypingState('thinking'), 1200);
  };

  const onSend = async () => {
    if (stage !== 'write' || submittedRef.current) return;
    if (!answer.trim()) {
      setEmptyMsg('Your postcard is blank — write a little something first! ✍️');
      return;
    }
    submittedRef.current = true;
    clearTimeout(idleTimer.current);
    setTypingState('idle');

    const pc = postcardRef.current?.getBoundingClientRect();
    const slot = slotRef.current?.getBoundingClientRect();
    const rect = pc ? { left: pc.left, top: pc.top, width: pc.width, height: pc.height } : null;
    const target = slot ? { x: slot.left + slot.width / 2, y: slot.top + slot.height / 2 } : null;
    setDelivery({ rect, target });

    setStage('fold');
    await sleep(1000);
    setStage('envelope');
    await sleep(600);
    setPostbox('open');
    await sleep(1100);
    setPostbox('bounce');
    setStage('delivered');
    await sleep(650);

    const time = Math.max(1, Math.round((performance.now() - startRef.current) / 1000));
    commitAndAdvance({
      question_no: question.question_no,
      question_type: question.question_type,
      question: question.question,
      answer: answer.trim(),
      time_taken_seconds: time,
    });
  };

  const delivering = stage !== 'write';
  const parsed = parseQuestion(question.question);

  const inlineInputWidth = `clamp(120px, ${Math.max(8, answer.length + 2)}ch, 320px)`;

  return (
    <Screen>
      <PostcardScene>
        <HUD
          name={name}
          avatarUrl={avatar.faceCropUrl || avatar.avatarSpriteUrl}
          index={currentIndex}
          total={total}
          coins={coins}
          onPause={() => setPaused(true)}
        />

        {/* ---- POSTCARD (centered) ---- */}
        <motion.div
          ref={postcardRef}
          initial={{ opacity: 0, y: 24, rotate: -1.5 }}
          animate={{ opacity: delivering ? 0 : 1, y: 0, rotate: -0.6 }}
          transition={{ duration: delivering ? 0.25 : 0.5 }}
          style={postcard}
        >
          <div style={airmailFrame} />

          {/* ChocoWarm badge */}
          <div style={badge}>
            <span style={{ fontSize: 20 }}>☕</span>
            <span style={{ fontFamily: "'Baloo 2', sans-serif", fontWeight: 800, color: '#7B4B2A', fontSize: 18 }}>
              ChocoWarm
            </span>
          </div>

          {/* stamp + postmark */}
          <div style={stampWrap}>
            <Postmark />
            <Stamp />
          </div>

          {/* letter body */}
          <div style={{ position: 'relative', zIndex: 2, padding: '20px clamp(24px,5vw,64px) 26px', textAlign: 'center' }}>
            {parsed.hasBlank ? (
              <>
                {parsed.heading && <div style={headingText}>{parsed.heading}</div>}
                <div style={sentenceText}>
                  <span>{parsed.lead}</span>
                  <input
                    value={answer}
                    disabled={delivering}
                    onChange={(e) => onType(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && onSend()}
                    placeholder="…"
                    aria-label="Your answer"
                    style={{ ...inlineInput, width: inlineInputWidth }}
                  />
                  <span>{parsed.after}</span>
                </div>
              </>
            ) : (
              <>
                <div style={headingText}>{question.question}</div>
                <div style={{ marginTop: 14, textAlign: 'left' }}>
                  <LetterInput value={answer} onChange={onType} disabled={delivering} onEnterSend={onSend} />
                </div>
              </>
            )}

            <AnimatePresence>
              {emptyMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={{ color: '#C8556A', fontWeight: 700, fontSize: 14, marginTop: 12 }}
                >
                  {emptyMsg}
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20 }}>
              <SendButton onClick={onSend} disabled={delivering} sending={delivering} />
              <button
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute typing sounds' : 'Mute typing sounds'}
                style={muteBtn}
                title={muted ? 'Typing sounds off' : 'Typing sounds on'}
              >
                {muted ? '🔇' : '🔊'}
              </button>
            </div>
          </div>

          <span style={{ position: 'absolute', bottom: 12, right: 18, fontSize: 18, opacity: 0.5, zIndex: 2 }}>✶</span>
        </motion.div>

        {/* ---- CHARACTER (overlaps bottom-left) ---- */}
        <div className="cw-fib-char" style={charWrap}>
          <PersonalizedCharacter avatar={avatar} state={typingState} />
        </div>

        {/* ---- POSTBOX (bottom-right on the ledge) ---- */}
        <div className="cw-fib-box" style={boxWrap}>
          <PostboxAnimation phase={postbox} slotRef={slotRef} />
        </div>

        {/* ---- delivery overlays ---- */}
        <AnimatePresence>
          {stage === 'fold' && <LetterFoldAnimation key="fold" rect={delivery.rect} />}
        </AnimatePresence>
        {stage === 'envelope' && (
          <EnvelopeAnimation startRect={delivery.rect} target={delivery.target} onDelivered={() => {}} />
        )}

        {/* ---- pause ---- */}
        <AnimatePresence>
          {paused && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={pauseWrap}>
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={pauseCard}>
                <h2 style={{ color: '#3B2218', marginBottom: 6 }}>Paused</h2>
                <p style={{ color: '#7B4B2A', marginBottom: 18, fontSize: 14 }}>Take a sip of cocoa. ☕</p>
                <button onClick={() => setPaused(false)} style={resumeBtn}>Resume</button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <style>{`
          @media (max-width: 820px) {
            .cw-fib-char { transform: scale(0.62) !important; left: -14px !important; bottom: 2% !important; }
            .cw-fib-box  { transform: scale(0.6) !important; right: -6px !important; }
          }
          @media (max-width: 560px) {
            .cw-fib-char { transform: scale(0.5) !important; }
            .cw-fib-box  { transform: scale(0.48) !important; }
          }
        `}</style>
      </PostcardScene>
    </Screen>
  );
}

function Stamp() {
  return (
    <div
      style={{
        width: 64,
        height: 78,
        background: '#FFF9F1',
        padding: 5,
        border: '2px dashed #9A5A28',
        borderRadius: 3,
        transform: 'rotate(5deg)',
        boxShadow: '0 2px 6px rgba(42,22,15,0.25)',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(170deg,#E7C6A0,#C98A4B)',
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
        }}
      >
        {/* hot chocolate with cream */}
        <svg viewBox="0 0 48 52" width="44" height="48">
          <ellipse cx="24" cy="18" rx="14" ry="7" fill="#FFF9F1" />
          <circle cx="16" cy="15" r="6" fill="#FFF9F1" />
          <circle cx="26" cy="12" r="7" fill="#FFF9F1" />
          <circle cx="33" cy="16" r="5" fill="#FFF9F1" />
          <path d="M11 20 h26 v10 a13 13 0 0 1 -13 13 h0 a13 13 0 0 1 -13 -13 Z" fill="#5A3A28" />
          <path d="M37 22 h4 a5 5 0 0 1 0 10 h-4" fill="none" stroke="#5A3A28" strokeWidth="3" />
          <circle cx="24" cy="10" r="2.4" fill="#C8556A" />
        </svg>
      </div>
    </div>
  );
}

function Postmark() {
  return (
    <svg viewBox="0 0 70 40" width="70" height="40" style={{ marginRight: -6, marginTop: 6, opacity: 0.55 }}>
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M4 ${8 + i * 7} q16 -6 62 0`} stroke="#7B4B2A" strokeWidth="2" fill="none" />
      ))}
    </svg>
  );
}

// ---- styles ----
const postcard = {
  position: 'absolute',
  top: 'clamp(84px, 13vh, 120px)',
  left: '50%',
  transform: 'translateX(-50%)',
  width: 'min(680px, 90vw)',
  minHeight: 260,
  background: 'linear-gradient(135deg,#FFF9F1 0%,#F6E9D7 55%,#EcD9BE 100%)',
  borderRadius: 18,
  boxShadow: '0 26px 60px rgba(42,22,15,0.5), 0 2px 0 rgba(255,255,255,0.6) inset',
  zIndex: 2,
};
const airmailFrame = {
  position: 'absolute',
  inset: 8,
  borderRadius: 12,
  border: '7px solid transparent',
  background:
    'repeating-linear-gradient(45deg, #C8556A 0 11px, #FFF9F1 11px 22px, #C98A4B 22px 33px, #FFF9F1 33px 44px) border-box',
  WebkitMask: 'linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0)',
  WebkitMaskComposite: 'xor',
  maskComposite: 'exclude',
  pointerEvents: 'none',
  opacity: 0.8,
};
const badge = {
  position: 'absolute',
  top: 16,
  left: 20,
  zIndex: 2,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '7px 16px',
  borderRadius: 14,
  border: '2px solid #C98A4B',
  background: 'rgba(255,249,241,0.7)',
};
const stampWrap = {
  position: 'absolute',
  top: 14,
  right: 16,
  zIndex: 2,
  display: 'flex',
  alignItems: 'flex-start',
};
const headingText = {
  fontFamily: "'Baloo 2', sans-serif",
  fontWeight: 800,
  fontSize: 'clamp(22px, 3.4vw, 34px)',
  color: '#5A3A28',
  marginBottom: 8,
};
const sentenceText = {
  fontFamily: "'Baloo 2', sans-serif",
  fontWeight: 700,
  fontSize: 'clamp(18px, 2.6vw, 26px)',
  color: '#3B2218',
  lineHeight: 1.6,
  display: 'inline',
};
const inlineInput = {
  display: 'inline-block',
  margin: '0 8px',
  padding: '6px 14px',
  borderRadius: 12,
  border: '2px solid #C98A4B',
  background: '#FFFDF8',
  color: '#3B2218',
  fontFamily: "'Baloo 2', sans-serif",
  fontSize: 'clamp(16px, 2.4vw, 24px)',
  fontWeight: 700,
  textAlign: 'center',
  outline: 'none',
  caretColor: '#C8556A',
  boxShadow: 'inset 0 2px 5px rgba(123,75,42,0.15)',
  verticalAlign: 'middle',
  maxWidth: '80%',
};
const charWrap = {
  position: 'absolute',
  left: 'clamp(-10px, 2vw, 70px)',
  bottom: 'clamp(70px, 15%, 150px)',
  transformOrigin: 'bottom left',
  zIndex: 3,
  pointerEvents: 'none',
};
const boxWrap = {
  position: 'absolute',
  right: 'clamp(4px, 3vw, 60px)',
  bottom: 'clamp(70px, 15%, 150px)',
  transformOrigin: 'bottom right',
  zIndex: 3,
};
const muteBtn = {
  width: 40,
  height: 40,
  borderRadius: 10,
  background: 'rgba(123,75,42,0.12)',
  fontSize: 18,
  flexShrink: 0,
};
const pauseWrap = { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: 'rgba(42,22,15,0.78)', zIndex: 70 };
const pauseCard = { background: '#FFF9F1', borderRadius: 22, padding: 28, textAlign: 'center', minWidth: 260 };
const resumeBtn = { padding: '13px 30px', borderRadius: 999, background: '#C98A4B', color: '#2A160F', fontWeight: 800, fontSize: 16 };
