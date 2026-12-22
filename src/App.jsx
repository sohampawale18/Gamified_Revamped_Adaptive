import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useStore, STAGES } from './state/store.js';
import WelcomeScreen from './components/welcome/WelcomeScreen.jsx';
import AvatarScreen from './components/avatar/AvatarScreen.jsx';
import QuestionnaireScreen from './components/questionnaire/QuestionnaireScreen.jsx';
import CompletionScreen from './components/questionnaire/CompletionScreen.jsx';

export default function App() {
  const stage = useStore((s) => s.stage);

  return (
    <AnimatePresence mode="wait">
      {stage === STAGES.WELCOME && <WelcomeScreen key="welcome" />}
      {stage === STAGES.AVATAR && <AvatarScreen key="avatar" />}
      {stage === STAGES.QUESTIONNAIRE && <QuestionnaireScreen key="quiz" />}
      {stage === STAGES.COMPLETE && <CompletionScreen key="done" />}
    </AnimatePresence>
  );
}
