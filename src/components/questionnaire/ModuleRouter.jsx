import React from 'react';
import { useStore, selectCurrentQuestion } from '../../state/store.js';
import { resolveModule, MODULES } from './questionTypeRegistry.js';
import GamePlatformer from './GamePlatformer.jsx';
import FillInTheBlankModule from './modules/FillInTheBlank/FillInTheBlankModule.jsx';
import YesNoModule from './modules/YesNoRunner/YesNoModule.jsx';
import ComingSoonScreen from './ComingSoonScreen.jsx';

// Routes the current question to the correct module based on question_type.
// - MCQ platformer keeps a STABLE key so its Phaser world persists across
//   consecutive single_choice questions (don't rebuild the game).
// - Other modules are keyed by question_no so each question gets fresh state.
export default function ModuleRouter() {
  const question = useStore(selectCurrentQuestion);
  if (!question) return null;

  const kind = resolveModule(question.question_type);

  switch (kind) {
    case MODULES.MARIO:
      return <GamePlatformer key="mario" />;
    case MODULES.POSTCARD:
      return <FillInTheBlankModule key={question.question_no} question={question} />;
    case MODULES.RUNNER:
      return <YesNoModule key={question.question_no} question={question} />;
    default:
      return <ComingSoonScreen key={question.question_no} question={question} />;
  }
}
