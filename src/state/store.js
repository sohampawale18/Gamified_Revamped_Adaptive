import { create } from 'zustand';

// ---------------------------------------------------------------------------
// Centralized application state.
//
// Three domains per the spec: user, avatar, questionnaire.
// Selfie reference is kept in memory only (object URL / canvas), never persisted
// to localStorage and never sent to any backend.
// ---------------------------------------------------------------------------

export const STAGES = {
  WELCOME: 'welcome',
  AVATAR: 'avatar',
  QUESTIONNAIRE: 'questionnaire',
  COMPLETE: 'complete',
};

const defaultCustomization = {
  hairstyle: 'natural', // natural = keep detected hair from selfie
  outfit: 'adventurer',
  outfitColor: 'caramel',
  accessory: 'none',
};

export const useStore = create((set, get) => ({
  stage: STAGES.WELCOME,

  // ----- USER -----
  user: { name: '', age: '', gender: '', email: '' },
  setUser: (patch) => set((s) => ({ user: { ...s.user, ...patch } })),

  // ----- AVATAR -----
  avatar: {
    // selfieDataUrl: raw uploaded image (memory only, cleared after compositing)
    selfieDataUrl: null,
    // faceCropUrl: real face crop extracted by MediaPipe (identity source)
    faceCropUrl: null,
    // avatarSpriteUrl: final composited character sprite (face + pixel body)
    avatarSpriteUrl: null,
    // stylizedFaceUrl: optional ONNX toon-stylized face (null => stylization pending)
    stylizedFaceUrl: null,
    source: null, // 'selfie' | 'default'
    defaultId: null, // which default character if source === 'default'
    stylizationStatus: 'idle', // idle | pending | done | unavailable
    customization: { ...defaultCustomization },
  },
  setAvatar: (patch) => set((s) => ({ avatar: { ...s.avatar, ...patch } })),
  setCustomization: (patch) =>
    set((s) => ({
      avatar: { ...s.avatar, customization: { ...s.avatar.customization, ...patch } },
    })),
  // Release the raw selfie from memory once we have what we need from it.
  clearSelfie: () =>
    set((s) => {
      if (s.avatar.selfieDataUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(s.avatar.selfieDataUrl);
      }
      return { avatar: { ...s.avatar, selfieDataUrl: null } };
    }),

  // ----- QUESTIONNAIRE -----
  questionnaire: {
    raw: null, // full validated backend JSON
    orderedQuestions: [], // questions arranged per `sequence`
    currentIndex: 0,
    answers: {}, // keyed by question_no -> answer record
    coins: 0,
    completed: false,
  },
  setQuestionnaire: (patch) =>
    set((s) => ({ questionnaire: { ...s.questionnaire, ...patch } })),

  addCoins: (n) =>
    set((s) => ({
      questionnaire: { ...s.questionnaire, coins: s.questionnaire.coins + n },
    })),

  // Save an answer exactly once (idempotent on question_no).
  saveAnswer: (record) =>
    set((s) => {
      if (s.questionnaire.answers[record.question_no]) return s; // already saved
      return {
        questionnaire: {
          ...s.questionnaire,
          answers: { ...s.questionnaire.answers, [record.question_no]: record },
        },
      };
    }),

  goToQuestion: (index) =>
    set((s) => ({ questionnaire: { ...s.questionnaire, currentIndex: index } })),

  advanceQuestion: () =>
    set((s) => {
      const next = s.questionnaire.currentIndex + 1;
      const done = next >= s.questionnaire.orderedQuestions.length;
      return {
        questionnaire: {
          ...s.questionnaire,
          currentIndex: done ? s.questionnaire.currentIndex : next,
          completed: done,
        },
      };
    }),

  // Save an answer exactly once, then move to the next question in the original
  // sequence (or complete the questionnaire). Shared by every question module so
  // routing/advancement stays consistent across modules.
  commitAndAdvance: (record) => {
    get().saveAnswer(record); // idempotent
    set((s) => {
      const next = s.questionnaire.currentIndex + 1;
      const done = next >= s.questionnaire.orderedQuestions.length;
      if (done) {
        return {
          stage: STAGES.COMPLETE,
          questionnaire: { ...s.questionnaire, completed: true },
        };
      }
      return { questionnaire: { ...s.questionnaire, currentIndex: next } };
    });
  },

  // ----- NAVIGATION -----
  setStage: (stage) => set({ stage }),
  reset: () => set({ stage: STAGES.WELCOME }),
}));

// Convenience selectors (stable references to avoid rerenders).
export const selectCurrentQuestion = (s) =>
  s.questionnaire.orderedQuestions[s.questionnaire.currentIndex] || null;
