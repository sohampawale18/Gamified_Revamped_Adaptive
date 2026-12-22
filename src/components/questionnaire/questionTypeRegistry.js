// Reusable question-type registry. The module router uses `question_type` to pick
// the component/behaviour that renders a question.
//
// There are five question-type modules planned (one per question_type). Built so far:
//   • single_choice           -> Super Mario Bros style platformer (Module 01)
//   • fill_in_the_blank/fill_up -> Magical Postcard "fill in the blank" (Module 02)
// The remaining types route to a clearly-labelled interim panel so the sample
// survey still completes end-to-end. Each gets its own distinct experience later.

export const MODULES = {
  MARIO: 'mario', // single_choice platformer
  POSTCARD: 'postcard', // fill in the blank
  RUNNER: 'runner', // yes/no futuristic endless runner
  COMING_SOON: 'coming_soon', // interim panel for the rest
};

const TYPE_TO_MODULE = {
  single_choice: MODULES.MARIO,
  fill_in_the_blank: MODULES.POSTCARD,
  fill_up: MODULES.POSTCARD, // backend sometimes labels free-text as fill_up
  yes_no: MODULES.RUNNER,
  YES_NO: MODULES.RUNNER, // backend may upper-case it
  // not yet built as games:
  scale: MODULES.COMING_SOON,
  multi_select: MODULES.COMING_SOON,
};

export function resolveModule(questionType) {
  return TYPE_TO_MODULE[questionType] || MODULES.COMING_SOON;
}

export const isGameModule = (questionType) =>
  resolveModule(questionType) === MODULES.MARIO;
