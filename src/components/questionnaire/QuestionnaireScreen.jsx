import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Screen from '../common/Screen.jsx';
import { useStore } from '../../state/store.js';
import { fetchQuestions } from '../../api/questions.js';
import ModuleRouter from './ModuleRouter.jsx';

// Page 3: initialize the questionnaire (loading / error / retry), then hand off to
// the persistent platformer. Validation + ordering happen in api/questions.js.
export default function QuestionnaireScreen() {
  const setQuestionnaire = useStore((s) => s.setQuestionnaire);
  const ordered = useStore((s) => s.questionnaire.orderedQuestions);
  const [phase, setPhase] = useState(ordered.length ? 'ready' : 'loading');
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const load = async () => {
    setPhase('loading');
    setError(null);
    abortRef.current?.abort?.();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const { raw, ordered: orderedQs } = await fetchQuestions({ signal: controller.signal });
      setQuestionnaire({
        raw,
        orderedQuestions: orderedQs,
        currentIndex: 0,
        answers: {},
        coins: 0,
        completed: false,
      });
      setPhase('ready');
    } catch (e) {
      if (e.name === 'AbortError') return;
      setError(e.message || 'Something went wrong.');
      setPhase('error');
    }
  };

  useEffect(() => {
    if (!ordered.length) load();
    return () => abortRef.current?.abort?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'ready') return <ModuleRouter />;

  return (
    <Screen>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          background: 'radial-gradient(120% 90% at 50% 10%, #5A3A28, #2A160F)',
          color: '#FFF9F1',
          padding: 24,
          textAlign: 'center',
        }}
      >
        {phase === 'loading' && (
          <div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              style={{ fontSize: 54, marginBottom: 14 }}
            >
              ☕
            </motion.div>
            <h2>Brewing your questions…</h2>
            <p style={{ opacity: 0.8 }}>Fetching the survey and warming up the café.</p>
          </div>
        )}
        {phase === 'error' && (
          <div>
            <div style={{ fontSize: 54, marginBottom: 14 }}>😟</div>
            <h2>We couldn't load the questions</h2>
            <p style={{ opacity: 0.85, maxWidth: 420, margin: '8px auto 18px' }}>{error}</p>
            <button
              onClick={load}
              style={{
                padding: '13px 26px',
                borderRadius: 999,
                background: '#C98A4B',
                color: '#2A160F',
                fontWeight: 800,
                fontSize: 16,
              }}
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </Screen>
  );
}
