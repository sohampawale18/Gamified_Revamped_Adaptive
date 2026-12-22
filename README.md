# ChocoWarm — Module 01

A gamified, chocolate-fantasy questionnaire adventure. Three stages:

1. **Welcome & details** — immersive hot-chocolate café, validated sign-up, a
   chocolate-pour button transition.
2. **Avatar creation** — upload a selfie (or use the camera) and your **real
   face** is detected in-browser and composited into a consistent pixel-art
   character. Optional on-device toon-stylization. Or pick a default character.
3. **Super Mario Bros style platformer** (`single_choice`) — a persistent Phaser
   Arcade-physics side-scroller in classic World 1-1 style. You answer by walking
   and jumping your character **into an answer block from below** (or clicking a
   block to auto-run into it), smashing it and collecting the coins that burst out.

### How to play the platformer

- **← / →** (or **A / D**, or the on-screen pad) — walk / run
- **Space / ↑ / W** — jump
- **Jump up into an answer block** — choose that answer
- **Click / tap an answer block** — your hero auto-runs over and smashes it
- There are no wrong answers; smashed blocks reward coins.

## Run it

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production bundle
```

> The dev/preview servers send COOP/COEP headers so ONNX Runtime Web can use
> multi-threaded wasm. The app degrades gracefully without it.

## How the avatar is built (honest, local-only)

- **Face detection / landmarks:** [`@mediapipe/tasks-vision`](https://developers.google.com/mediapipe)
  FaceLandmarker runs locally. We build a clean, background-removed face crop
  from the `FACE_OVAL` ring — this is your **real** face, the identity source.
- **Optional stylization:** a cartoonization ONNX model (if you drop one at
  `public/models/cartoonize.onnx`) runs via `onnxruntime-web`. Without it, the
  UI says stylization is *pending* and still uses your real face. See
  [`public/models/README.md`](public/models/README.md).
- **Compositing:** the face is placed onto a procedurally drawn pixel body
  ([`compositeAvatar.js`](src/avatar-pipeline/compositeAvatar.js)) that also
  generates the idle/run/jump/land frames the Phaser game animates.
- The selfie is **never uploaded** and is released from memory after compositing.

## Backend

`GET http://127.0.0.1:8000/get-questions`. The backend isn't ready yet, so the
app uses the provided sample payload (see [`src/data/dummyQuestions.js`](src/data/dummyQuestions.js)).
Flip `USE_LIVE_BACKEND` in [`src/api/questions.js`](src/api/questions.js) when it
is. Questions are asked **in `sequence` order**, every field is preserved, and
the payload is validated with real loading / error / retry states.

Answers are kept in centralized state until completion, then shown as a single
payload ready to POST back together.

## Architecture

```
src/
  state/store.js            Zustand — user / avatar / questionnaire
  api/questions.js          fetch + validation + sequence ordering
  data/dummyQuestions.js    sample backend payload
  avatar-pipeline/          faceDetect (MediaPipe) · stylize (ONNX) · composite
  components/
    welcome/                Page 1
    avatar/                 Page 2 (split-screen)
    questionnaire/          Page 3 loader · HUD · QuestionCard · registry · shell
  game/platformer/          Phaser scene + React bridge (kept alive across Qs)
```

### Question-type registry

There are **five** question-type modules planned — one per `question_type`.
`src/components/questionnaire/ModuleRouter.jsx` picks the module for the current
question using `questionTypeRegistry.js`. Built so far:

- **`single_choice`** → Super Mario Bros platformer (`GamePlatformer`, Module 01).
  Keyed stably so the Phaser world persists across consecutive MCQ questions.
- **`fill_in_the_blank` / `fill_up`** → **Magical Postcard** (Module 02,
  `components/questionnaire/modules/FillInTheBlank/`): write your answer on a
  vintage postcard while your onboarding character types it on a laptop (animation
  synced to your real typing); **Send** folds the postcard into a letter, seals it
  with a wax emblem, and flies it into a reacting postbox before the next question.

- **`yes_no`** → **Futuristic Café Runner** (Module 03,
  `components/questionnaire/modules/YesNoRunner/`): a neon CSS-3D endless runner.
  Two **YES / NO gates** approach down a glowing glass-grid corridor (real
  `translateZ` depth, held at a safe distance so they're never unreachable); tap a
  gate and your avatar **veers into that lane and sprints through it** with an
  energy burst before the next question loads.

The remaining types (`scale`, `multi_select`) route to a clearly-labelled interim
`ComingSoonScreen` so the sample survey still completes end-to-end and real answers
are captured. Every module saves through the shared
`store.commitAndAdvance(record)` (save-once + advance), so answers accumulate and
order is preserved for the final submission.
