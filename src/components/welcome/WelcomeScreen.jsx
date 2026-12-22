import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Screen from '../common/Screen.jsx';
import AmbientBackground from '../common/AmbientBackground.jsx';
import CocoaButton from '../common/CocoaButton.jsx';
import { useStore, STAGES } from '../../state/store.js';

const GENDERS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];

function validate(user) {
  const e = {};
  if (!user.name.trim()) e.name = 'What should we call you?';
  else if (user.name.trim().length < 2) e.name = 'That name looks a little short.';

  const age = Number(user.age);
  if (!String(user.age).trim()) e.age = 'How many candles on the cake?';
  else if (!Number.isFinite(age) || age < 1 || age > 120)
    e.age = 'Please enter an age between 1 and 120.';

  if (!user.gender) e.gender = 'Pick the option that fits you.';

  if (!user.email.trim()) e.email = 'We need an email to save your adventure.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email.trim()))
    e.email = "That email doesn't look quite right.";

  return e;
}

function Field({ label, error, children }) {
  return (
    <label style={{ display: 'block', marginBottom: 14 }}>
      <span
        style={{
          display: 'block',
          marginBottom: 6,
          fontWeight: 700,
          fontSize: 14,
          color: '#5A3A28',
        }}
      >
        {label}
      </span>
      {children}
      {error && (
        <motion.span
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'block', marginTop: 5, color: '#C8556A', fontSize: 13, fontWeight: 600 }}
        >
          {error}
        </motion.span>
      )}
    </label>
  );
}

const inputStyle = (hasError) => ({
  width: '100%',
  padding: '12px 14px',
  borderRadius: 14,
  border: `2px solid ${hasError ? '#C8556A' : '#E3B079'}`,
  background: '#FFF9F1',
  color: '#3B2218',
  fontSize: 16,
  outline: 'none',
});

export default function WelcomeScreen() {
  const user = useStore((s) => s.user);
  const setUser = useStore((s) => s.setUser);
  const setStage = useStore((s) => s.setStage);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [pouring, setPouring] = useState(false);

  const update = (patch) => {
    setUser(patch);
    if (touched) setErrors(validate({ ...user, ...patch }));
  };

  const onStart = () => {
    const e = validate(user);
    setErrors(e);
    setTouched(true);
    if (Object.keys(e).length > 0) return;
    setPouring(true);
    setTimeout(() => setStage(STAGES.AVATAR), 950);
  };

  return (
    <Screen>
      <AmbientBackground variant="cafe">
        <div
          style={{
            position: 'relative',
            height: '100%',
            display: 'grid',
            gridTemplateColumns: 'minmax(0,1fr) minmax(320px, 440px)',
            alignItems: 'center',
            gap: 24,
            padding: 'clamp(16px, 4vw, 56px)',
          }}
          className="cw-welcome-grid"
        >
          {/* Left: hero */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            style={{ color: '#FFF9F1', maxWidth: 560 }}
          >
            <SteamingCup />
            <h1 style={{ fontSize: 'clamp(34px, 5vw, 58px)', marginTop: 10, lineHeight: 1.02 }}>
              Welcome to{' '}
              <span style={{ color: '#F2C14E' }}>ChocoWarm</span>
            </h1>
            <p style={{ fontSize: 18, opacity: 0.9, marginTop: 14, maxWidth: 440 }}>
              Step into a cosy, magical hot-chocolate café. Tell us a little about
              yourself, craft your own adventurer, and set off on a sweet retro quest.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
              {['☕ Cosy café', '🧒 Your own hero', '🎮 Retro platformer'].map((t) => (
                <span
                  key={t}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 999,
                    background: 'rgba(255,249,241,0.12)',
                    border: '1px solid rgba(255,249,241,0.2)',
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right: form card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            style={{
              background: 'rgba(255,249,241,0.97)',
              borderRadius: 28,
              padding: 'clamp(20px, 3vw, 30px)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
              border: '1px solid rgba(201,138,75,0.4)',
            }}
          >
            <h2 style={{ color: '#3B2218', fontSize: 24, marginBottom: 4 }}>
              Your details
            </h2>
            <p style={{ color: '#7B4B2A', fontSize: 14, marginBottom: 18 }}>
              So we can personalise your adventure.
            </p>

            <form
              onSubmit={(ev) => {
                ev.preventDefault();
                onStart();
              }}
            >
              <Field label="Name" error={errors.name}>
                <input
                  style={inputStyle(!!errors.name)}
                  value={user.name}
                  placeholder="e.g. Rowan"
                  onChange={(e) => update({ name: e.target.value })}
                  autoComplete="name"
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Age" error={errors.age}>
                  <input
                    style={inputStyle(!!errors.age)}
                    value={user.age}
                    inputMode="numeric"
                    placeholder="e.g. 27"
                    onChange={(e) =>
                      update({ age: e.target.value.replace(/[^\d]/g, '').slice(0, 3) })
                    }
                  />
                </Field>
                <Field label="Gender" error={errors.gender}>
                  <select
                    style={inputStyle(!!errors.gender)}
                    value={user.gender}
                    onChange={(e) => update({ gender: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {GENDERS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label="Email" error={errors.email}>
                <input
                  style={inputStyle(!!errors.email)}
                  value={user.email}
                  type="email"
                  placeholder="you@example.com"
                  onChange={(e) => update({ email: e.target.value })}
                  autoComplete="email"
                />
              </Field>

              <div style={{ marginTop: 10 }}>
                <CocoaButton type="submit" full pouring={pouring} onClick={onStart}>
                  Start the Adventure ✨
                </CocoaButton>
              </div>
            </form>
          </motion.div>
        </div>

        <style>{`
          @media (max-width: 860px) {
            .cw-welcome-grid {
              grid-template-columns: 1fr !important;
              align-content: start !important;
              overflow-y: auto;
              grid-auto-rows: min-content;
            }
          }
        `}</style>
      </AmbientBackground>
    </Screen>
  );
}

function SteamingCup() {
  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      style={{ width: 92, height: 92 }}
    >
      <svg viewBox="0 0 64 64" width="92" height="92">
        <g>
          {[22, 31, 40].map((x, i) => (
            <motion.path
              key={x}
              d={`M${x} 18c0 3-3 4-3 7`}
              stroke="#FFF9F1"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              animate={{ opacity: [0, 0.8, 0], y: [4, -4, -10] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
            />
          ))}
          <path d="M14 28h30v10a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13V28z" fill="#7B4B2A" />
          <path d="M44 30h4a6 6 0 0 1 0 12h-4" fill="none" stroke="#C98A4B" strokeWidth="3" />
          <ellipse cx="29" cy="28" rx="15" ry="5" fill="#F6E9D7" />
          <circle cx="24" cy="27" r="2" fill="#FFF9F1" />
          <circle cx="34" cy="28" r="1.6" fill="#FFF9F1" />
        </g>
      </svg>
    </motion.div>
  );
}
