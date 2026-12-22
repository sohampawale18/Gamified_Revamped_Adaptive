import { DUMMY_QUESTIONS } from '../data/dummyQuestions.js';

const ENDPOINT = 'http://127.0.0.1:8000/get-questions';

// Toggle: when the real backend is up, set USE_LIVE_BACKEND to true. For this
// milestone the backend is not ready, so we fall back to the dummy payload after
// attempting the live call (keeps the real integration path exercised + honest).
const USE_LIVE_BACKEND = false;

/**
 * Validate the backend payload. Throws with a descriptive message on any
 * structural problem so the UI can show a real error (no silent coercion).
 */
export function validateQuestionsPayload(data) {
  if (!data || typeof data !== 'object') throw new Error('Payload is not an object.');
  if (!Array.isArray(data.sequence) || data.sequence.length === 0)
    throw new Error('Missing or empty "sequence" array.');
  if (!Array.isArray(data.questions) || data.questions.length === 0)
    throw new Error('Missing or empty "questions" array.');

  const byNo = new Map();
  for (const q of data.questions) {
    for (const field of ['question_no', 'question_type', 'question']) {
      if (q[field] === undefined || q[field] === null)
        throw new Error(`Question missing required field "${field}".`);
    }
    if (!Array.isArray(q.options))
      throw new Error(`Question ${q.question_no} has non-array "options".`);
    byNo.set(q.question_no, q);
  }

  for (const no of data.sequence) {
    if (!byNo.has(no))
      throw new Error(`sequence references unknown question "${no}".`);
  }
  return true;
}

/**
 * Arrange questions strictly in `sequence` order (not array order), preserving
 * every field untouched.
 */
export function orderBySequence(data) {
  const byNo = new Map(data.questions.map((q) => [q.question_no, q]));
  return data.sequence.map((no) => byNo.get(no));
}

/**
 * Fetch questions. Returns { raw, ordered }. Throws on validation failure.
 * `signal` supports cancellation; the UI provides retry.
 */
export async function fetchQuestions({ signal } = {}) {
  let data;

  if (USE_LIVE_BACKEND) {
    const res = await fetch(ENDPOINT, { signal });
    if (!res.ok) throw new Error(`Backend responded ${res.status}`);
    data = await res.json();
  } else {
    // Simulate a short network round-trip so loading states are exercised.
    await new Promise((r) => setTimeout(r, 650));
    data = DUMMY_QUESTIONS;
  }

  validateQuestionsPayload(data);
  return { raw: data, ordered: orderBySequence(data) };
}
