import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore, STAGES, selectCurrentQuestion } from '../../state/store.js';
import PlatformerCanvas from '../../game/platformer/PlatformerCanvas.jsx';
import HUD from './HUD.jsx';
import QuestionCard from './QuestionCard.jsx';
import ComingSoonPanel from './ComingSoonPanel.jsx';
import Instructions from './Instructions.jsx';
import TouchControls from './TouchControls.jsx';
import { resolveModule, MODULES } from './questionTypeRegistry.js';

const ADVANCE_DELAY = 950; // let coins finish flying before the next question

export default function GamePlatformer() {
  const name = useStore((s) => s.user.name);
  const avatar = useStore((s) => s.avatar);
  const coins = useStore((s) => s.questionnaire.coins);
  const currentIndex = useStore((s) => s.questionnaire.currentIndex);
  const total = useStore((s) => s.questionnaire.orderedQuestions.length);
  const question = useStore(selectCurrentQuestion);

  const canvasRef = useRef(null);
  const questionStartRef = useRef(0);
  const advancingRef = useRef(false);

  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [instructionsShown, setInstructionsShown] = useState(false);

  const moduleKind = question ? resolveModule(question.question_type) : null;
  const isGame = moduleKind === MODULES.MARIO;
  const showInstructions = ready && isGame && !instructionsShown;

  // ---- advance ----
  const advance = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    setTimeout(() => {
      const st = useStore.getState();
      const next = st.questionnaire.currentIndex + 1;
      if (next >= st.questionnaire.orderedQuestions.length) {
        st.setQuestionnaire({ completed: true });
        st.setStage(STAGES.COMPLETE);
      } else {
        st.goToQuestion(next);
      }
      advancingRef.current = false;
    }, ADVANCE_DELAY);
  }, []);

  // ---- save answer once, then advance ----
  const commitAnswer = useCallback(
    (answer) => {
      const st = useStore.getState();
      const q = st.questionnaire.orderedQuestions[st.questionnaire.currentIndex];
      if (!q) return;
      const time = Math.max(
        1,
        Math.round((performance.now() - questionStartRef.current) / 1000)
      );
      st.saveAnswer({
        question_no: q.question_no,
        question_type: q.question_type,
        question: q.question,
        answer,
        time_taken_seconds: time,
      });
      advance();
    },
    [advance]
  );

  // ---- scene callbacks ----
  const callbacks = {
    onReady: () => setReady(true),
    onCoin: () => useStore.getState().addCoins(1),
    onAnswer: (_indices, texts) => commitAnswer(texts[0]),
    onScrollable: () => {},
  };

  // ---- load current question ----
  useEffect(() => {
    if (!ready || !question) return;
    questionStartRef.current = performance.now();
    const kind = resolveModule(question.question_type);
    if (kind === MODULES.MARIO) {
      canvasRef.current?.loadQuestion(question.options, { mode: 'single' });
    } else {
      // interim panel: keep the world as a clean backdrop (no answer blocks)
      canvasRef.current?.loadQuestion([], {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, currentIndex, question?.question_no]);

  const onComingSoonSubmit = (answer) => {
    canvasRef.current?.celebrate();
    commitAnswer(answer);
  };

  const avatarHeadUrl = avatar.faceCropUrl || avatar.avatarSpriteUrl;

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#5c94fc' }}>
      <PlatformerCanvas ref={canvasRef} avatar={avatar} callbacks={callbacks} />

      <HUD
        name={name}
        avatarUrl={avatarHeadUrl}
        index={currentIndex}
        total={total}
        coins={coins}
        onPause={() => setPaused(true)}
      />

      <AnimatePresence mode="wait">
        {question && (
          <QuestionCard
            key={question.question_no}
            question={question}
            index={currentIndex}
            total={total}
            hint={
              isGame
                ? '🏃 Run & jump into a block to choose — or click an answer block!'
                : 'Answer below to continue your adventure.'
            }
          />
        )}
      </AnimatePresence>

      {/* interim panel for non-game question types */}
      <AnimatePresence>
        {ready && !isGame && question && (
          <ComingSoonPanel key={question.question_no} question={question} onSubmit={onComingSoonSubmit} />
        )}
      </AnimatePresence>

      {/* touch controls only during the Mario module */}
      {ready && isGame && !showInstructions && (
        <TouchControls onTouch={(s) => canvasRef.current?.setTouch(s)} />
      )}

      {/* desktop controls hint (game module) */}
      {ready && isGame && !showInstructions && (
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '7px 14px',
            borderRadius: 999,
            background: 'rgba(42,22,15,0.5)',
            color: '#FFF9F1',
            fontSize: 12,
            fontWeight: 700,
            zIndex: 9,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
          }}
        >
          ← → move · Space / ↑ jump · hit or click a block
        </div>
      )}

      {/* instructions */}
      <AnimatePresence>
        {showInstructions && <Instructions onStart={() => setInstructionsShown(true)} />}
      </AnimatePresence>

      {/* loading veil */}
      <AnimatePresence>
        {!ready && (
          <motion.div
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              background: '#5c94fc',
              color: '#fff',
              zIndex: 20,
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 1, repeat: Infinity }} style={{ fontSize: 48 }}>
                🍄
              </motion.div>
              <p style={{ fontWeight: 700 }}>Loading World 1-1…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* pause */}
      <AnimatePresence>
        {paused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(42,22,15,0.78)',
              zIndex: 30,
            }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              style={{ background: '#FFF9F1', borderRadius: 22, padding: 28, textAlign: 'center', minWidth: 260 }}
            >
              <h2 style={{ color: '#3B2218', marginBottom: 6 }}>Paused</h2>
              <p style={{ color: '#7B4B2A', marginBottom: 18, fontSize: 14 }}>Take a sip of cocoa. ☕</p>
              <button
                onClick={() => setPaused(false)}
                style={{ padding: '13px 30px', borderRadius: 999, background: '#C98A4B', color: '#2A160F', fontWeight: 800, fontSize: 16 }}
              >
                Resume
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
