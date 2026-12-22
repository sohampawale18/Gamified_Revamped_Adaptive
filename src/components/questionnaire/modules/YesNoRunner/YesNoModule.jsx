import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Screen from '../../../common/Screen.jsx';
import { useStore } from '../../../../state/store.js';
import FuturisticCafeScene from './FuturisticCafeScene.jsx';
import RunnerCharacter from './RunnerCharacter.jsx';
import AnswerGate from './AnswerGate.jsx';
import QuestionHUD from './QuestionHUD.jsx';
import QuestionPanel from './QuestionPanel.jsx';
import GateTransitionEffect from './GateTransitionEffect.jsx';

// ---------------------------------------------------------------------------
// Module 03 — Yes/No Futuristic Café Runner.
// Game rendering (RAF-driven 3D gate approach) is kept separate from the
// questionnaire state: answers go through the shared store.commitAndAdvance.
// ---------------------------------------------------------------------------

const THEMES = {
  Yes: { main: '#3aff8a', glow: '#2effa0', field: 'rgba(58,255,138,0.18)' },
  No: { main: '#ff4d6d', glow: '#ff3ad6', field: 'rgba(255,77,109,0.18)' },
};

const FAR_Z = -2600;
const HOLD_Z = -560; // safe interaction distance (gates slow to a hold here)
const PASS_Z = 520; // through the camera
const Y = -30;

export default function YesNoModule({ question }) {
  const name = useStore((s) => s.user.name);
  const avatar = useStore((s) => s.avatar);
  const index = useStore((s) => s.questionnaire.currentIndex);
  const total = useStore((s) => s.questionnaire.orderedQuestions.length);
  const commitAndAdvance = useStore((s) => s.commitAndAdvance);

  const yesRef = useRef(null);
  const noRef = useRef(null);
  const rafRef = useRef(0);
  const stateRef = useRef({ phase: 'approach', z: FAR_Z, selZ: HOLD_Z, veerX: 0, otherFade: 1, done: false });
  const dims = useRef({ laneX: 300, charOffset: 170 });
  const submittedRef = useRef(false);
  const startRef = useRef(performance.now());
  const answerRef = useRef(null);

  const [selected, setSelected] = useState(null); // 'Yes' | 'No'
  const [charLane, setCharLane] = useState(0);
  const [charPhase, setCharPhase] = useState('run');
  const [burst, setBurst] = useState(false);

  // responsive lane spacing
  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      dims.current.laneX = Math.min(300, Math.max(150, w * 0.2));
      dims.current.charOffset = Math.min(180, Math.max(90, w * 0.12));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // game loop
  useEffect(() => {
    startRef.current = performance.now();
    const st = stateRef.current;

    const writeEl = (el, x, z, opacity) => {
      if (!el) return;
      el.style.transform = `translate3d(${x}px, ${Y}px, ${z}px)`;
      el.style.opacity = String(opacity);
    };

    // seed initial transforms (avoid a first-frame flash at centre)
    writeEl(yesRef.current, -dims.current.laneX, FAR_Z, 1);
    writeEl(noRef.current, dims.current.laneX, FAR_Z, 1);

    const loop = () => {
      const laneX = dims.current.laneX;
      if (st.phase === 'approach') {
        st.z += (HOLD_Z - st.z) * 0.02; // ease to a safe hold distance, never passes
        writeEl(yesRef.current, -laneX, st.z, 1);
        writeEl(noRef.current, laneX, st.z, 1);
      } else {
        // resolve: selected gate rushes through; the other veers off + fades
        st.selZ += (PASS_Z - st.selZ) * 0.085;
        st.otherFade += (0 - st.otherFade) * 0.09;
        const sel = answerRef.current;
        const selEl = sel === 'Yes' ? yesRef.current : noRef.current;
        const othEl = sel === 'Yes' ? noRef.current : yesRef.current;
        const selLaneX = sel === 'Yes' ? -laneX : laneX;
        const othLaneX = sel === 'Yes' ? laneX : -laneX;
        st.veerX += ((sel === 'Yes' ? 1 : -1) * 600 - st.veerX) * 0.06;
        writeEl(selEl, selLaneX, st.selZ, 1);
        writeEl(othEl, othLaneX + st.veerX, st.z, Math.max(0, st.otherFade));
        if (!st.done && st.selZ > -120) {
          st.done = true;
          onPass();
        }
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(rafRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPass = () => {
    setBurst(true);
    setCharPhase('through');
    setTimeout(() => {
      const time = Math.max(1, Math.round((performance.now() - startRef.current) / 1000));
      commitAndAdvance({
        question_no: question.question_no,
        question_type: question.question_type,
        question: question.question,
        answer: answerRef.current,
        time_taken_seconds: time,
      });
    }, 720);
  };

  const select = (answer) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    answerRef.current = answer;
    setSelected(answer);
    setCharLane(answer === 'Yes' ? -1 : 1);
    const st = stateRef.current;
    st.phase = 'resolve';
    st.selZ = st.z; // start the rush from the current approach distance
    st.veerX = 0;
    st.otherFade = 1;
  };

  return (
    <Screen>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#0a0620' }}>
        <FuturisticCafeScene />

        {/* 3D gate layer */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            perspective: 900,
            perspectiveOrigin: '50% 38%',
            transformStyle: 'preserve-3d',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <AnswerGate
            ref={yesRef}
            label="YES"
            theme={THEMES.Yes}
            selected={selected === 'Yes'}
            dimmed={selected === 'No'}
            onSelect={() => select('Yes')}
          />
          <AnswerGate
            ref={noRef}
            label="NO"
            theme={THEMES.No}
            selected={selected === 'No'}
            dimmed={selected === 'Yes'}
            onSelect={() => select('No')}
          />
        </div>

        {/* runner */}
        <RunnerCharacter sheet={avatar.sheet} lane={charLane} phase={charPhase} laneOffset={dims.current.charOffset} />

        {/* burst */}
        <AnimatePresence>{burst && <GateTransitionEffect theme={THEMES[selected]} />}</AnimatePresence>

        {/* HUD + question */}
        <QuestionHUD name={name} avatarUrl={avatar.faceCropUrl || avatar.avatarSpriteUrl} index={index} total={total} />
        <QuestionPanel questionNo={question.question_no} text={question.question} />

        {/* vignette */}
        <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 160px rgba(0,0,0,0.6)', pointerEvents: 'none', zIndex: 4 }} />
      </div>
    </Screen>
  );
}
