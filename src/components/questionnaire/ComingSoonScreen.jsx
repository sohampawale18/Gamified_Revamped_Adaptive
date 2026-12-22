import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Screen from '../common/Screen.jsx';
import AmbientBackground from '../common/AmbientBackground.jsx';
import HUD from './HUD.jsx';
import QuestionCard from './QuestionCard.jsx';
import ComingSoonPanel from './ComingSoonPanel.jsx';
import { useStore } from '../../state/store.js';

// Standalone interim screen for question types whose dedicated module isn't built
// yet (yes_no, scale, multi_select). Reuses the shared HUD, question card and
// centralized answer flow.
export default function ComingSoonScreen({ question }) {
  const name = useStore((s) => s.user.name);
  const avatar = useStore((s) => s.avatar);
  const coins = useStore((s) => s.questionnaire.coins);
  const currentIndex = useStore((s) => s.questionnaire.currentIndex);
  const total = useStore((s) => s.questionnaire.orderedQuestions.length);
  const commitAndAdvance = useStore((s) => s.commitAndAdvance);

  const startRef = useRef(performance.now());
  const submittedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    startRef.current = performance.now();
    submittedRef.current = false;
  }, [question.question_no]);

  const submit = (answer) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const time = Math.max(1, Math.round((performance.now() - startRef.current) / 1000));
    commitAndAdvance({
      question_no: question.question_no,
      question_type: question.question_type,
      question: question.question,
      answer,
      time_taken_seconds: time,
    });
  };

  return (
    <Screen>
      <AmbientBackground variant="cafe">
        <HUD
          name={name}
          avatarUrl={avatar.faceCropUrl || avatar.avatarSpriteUrl}
          index={currentIndex}
          total={total}
          coins={coins}
          onPause={() => setPaused(true)}
        />
        <QuestionCard
          question={question}
          index={currentIndex}
          total={total}
          hint="Answer below to continue your adventure."
        />
        <ComingSoonPanel question={question} onSubmit={submit} />

        <AnimatePresence>
          {paused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={pauseWrap}
            >
              <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} style={pauseCard}>
                <h2 style={{ color: '#3B2218', marginBottom: 6 }}>Paused</h2>
                <p style={{ color: '#7B4B2A', marginBottom: 18, fontSize: 14 }}>Take a sip of cocoa. ☕</p>
                <button onClick={() => setPaused(false)} style={resumeBtn}>
                  Resume
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </AmbientBackground>
    </Screen>
  );
}

const pauseWrap = {
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  background: 'rgba(42,22,15,0.78)',
  zIndex: 30,
};
const pauseCard = {
  background: '#FFF9F1',
  borderRadius: 22,
  padding: 28,
  textAlign: 'center',
  minWidth: 260,
};
const resumeBtn = {
  padding: '13px 30px',
  borderRadius: 999,
  background: '#C98A4B',
  color: '#2A160F',
  fontWeight: 800,
  fontSize: 16,
};
