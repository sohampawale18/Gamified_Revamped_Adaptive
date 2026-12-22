import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import Screen from '../common/Screen.jsx';
import AmbientBackground from '../common/AmbientBackground.jsx';
import SpritePlayer from '../common/SpritePlayer.jsx';
import CocoaButton from '../common/CocoaButton.jsx';
import { useStore, STAGES } from '../../state/store.js';

export default function CompletionScreen() {
  const user = useStore((s) => s.user);
  const avatar = useStore((s) => s.avatar);
  const { answers, coins, raw } = useStore((s) => s.questionnaire);
  const reset = useStore((s) => s.reset);
  const [showJson, setShowJson] = useState(false);

  // Build the payload exactly as it would be sent to the backend (all answers
  // together, in survey sequence order).
  const payload = useMemo(() => {
    const order = raw?.sequence || Object.keys(answers);
    return {
      user,
      answers: order.map((no) => answers[no]).filter(Boolean),
      coins,
    };
  }, [user, answers, coins, raw]);

  return (
    <Screen>
      <AmbientBackground variant="light">
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            padding: 20,
            overflowY: 'auto',
          }}
          className="cw-scroll"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 150, damping: 18 }}
            style={{
              background: 'rgba(255,249,241,0.97)',
              borderRadius: 26,
              padding: 'clamp(20px,3vw,34px)',
              boxShadow: '0 24px 60px rgba(42,22,15,0.28)',
              maxWidth: 620,
              width: '100%',
              textAlign: 'center',
            }}
          >
            {avatar.sheet && (
              <div style={{ display: 'grid', placeItems: 'center', marginBottom: 6 }}>
                <SpritePlayer
                  sheetUrl={avatar.sheet.sheetUrl}
                  frameW={avatar.sheet.frameW}
                  frameH={avatar.sheet.frameH}
                  sequence={[7, 6, 0, 1]}
                  fps={4}
                  width={160}
                  height={208}
                />
              </div>
            )}

            <motion.div
              animate={{ rotate: [0, -8, 8, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ fontSize: 42 }}
            >
              🎉
            </motion.div>
            <h1 style={{ color: '#3B2218', fontSize: 'clamp(26px,4vw,38px)', marginTop: 4 }}>
              Adventure complete, {user.name || 'Explorer'}!
            </h1>
            <p style={{ color: '#7B4B2A', marginTop: 8, fontSize: 16 }}>
              You answered all {payload.answers.length} questions and collected
            </p>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                margin: '10px 0 4px',
                padding: '10px 22px',
                borderRadius: 999,
                background: '#3B2218',
                color: '#F2C14E',
                fontWeight: 800,
                fontSize: 22,
              }}
            >
              🪙 {coins} coins
            </div>

            <div style={{ marginTop: 18, textAlign: 'left' }}>
              {payload.answers.map((a) => (
                <div
                  key={a.question_no}
                  style={{
                    display: 'flex',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'rgba(201,138,75,0.12)',
                    marginBottom: 8,
                  }}
                >
                  <span style={{ fontWeight: 800, color: '#C8556A', minWidth: 34 }}>
                    {a.question_no}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: '#5A3A28', fontWeight: 700 }}>
                      {a.question}
                    </div>
                    <div style={{ fontSize: 14, color: '#3B2218', marginTop: 2 }}>
                      ➜{' '}
                      <strong>
                        {Array.isArray(a.answer) ? a.answer.join(', ') : a.answer}
                      </strong>{' '}
                      <span style={{ color: '#A66E36', fontSize: 12 }}>
                        ({a.time_taken_seconds}s)
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 14, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowJson((v) => !v)}
                style={{
                  padding: '12px 20px',
                  borderRadius: 999,
                  background: 'transparent',
                  border: '2px solid #C98A4B',
                  color: '#7B4B2A',
                  fontWeight: 800,
                }}
              >
                {showJson ? 'Hide' : 'Preview'} backend payload
              </button>
              <CocoaButton variant="berry" onClick={reset}>
                Play again
              </CocoaButton>
            </div>

            {showJson && (
              <pre
                className="cw-scroll"
                style={{
                  textAlign: 'left',
                  marginTop: 14,
                  padding: 14,
                  borderRadius: 12,
                  background: '#2A160F',
                  color: '#F6E9D7',
                  fontSize: 12,
                  maxHeight: 240,
                  overflow: 'auto',
                }}
              >
                {JSON.stringify(payload, null, 2)}
              </pre>
            )}
          </motion.div>
        </div>
      </AmbientBackground>
    </Screen>
  );
}
