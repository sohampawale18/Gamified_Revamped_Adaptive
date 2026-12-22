import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Screen from '../common/Screen.jsx';
import AmbientBackground from '../common/AmbientBackground.jsx';
import CocoaButton from '../common/CocoaButton.jsx';
import SpritePlayer from '../common/SpritePlayer.jsx';
import SelfieUpload from './SelfieUpload.jsx';
import Customizer from './Customizer.jsx';
import { useStore, STAGES } from '../../state/store.js';
import {
  generateFromSelfie,
  rebuildFromFace,
  buildDefault,
} from '../../avatar-pipeline/avatarService.js';
import { DEFAULT_CHARACTERS } from '../../avatar-pipeline/compositeAvatar.js';

export default function AvatarScreen() {
  const avatar = useStore((s) => s.avatar);
  const setAvatar = useStore((s) => s.setAvatar);
  const setCustomization = useStore((s) => s.setCustomization);
  const setStage = useStore((s) => s.setStage);

  const faceImgRef = useRef(null); // composited face canvas (identity)
  const defaultRef = useRef(null); // chosen default character preset

  const [status, setStatus] = useState('idle'); // idle | detecting | ready | error
  const [error, setError] = useState(null);

  const hasCharacter = !!avatar.sheet;

  // ----- actions -----
  const onSelfie = (dataUrl) => {
    setAvatar({ selfieDataUrl: dataUrl });
    setError(null);
  };

  const onGenerate = async () => {
    if (!avatar.selfieDataUrl) return;
    setStatus('detecting');
    setError(null);
    try {
      const res = await generateFromSelfie(avatar.selfieDataUrl, avatar.customization);
      if (!res.ok) {
        setStatus('error');
        setError(
          res.reason === 'no_face'
            ? "We couldn't find a face in that photo. Try a clear, front-facing selfie."
            : 'Face detection failed to load. Check your connection and retry, or continue with a default character.'
        );
        return;
      }
      faceImgRef.current = res.faceImg;
      defaultRef.current = null;
      setAvatar({
        source: 'selfie',
        faceCropUrl: res.faceCropUrl,
        stylizedFaceUrl: res.stylizedFaceUrl,
        stylizationStatus: res.stylizationStatus,
        avatarSpriteUrl: res.sheet.previewUrl,
        sheet: res.sheet,
        defaultId: null,
      });
      setStatus('ready');
    } catch (e) {
      setStatus('error');
      setError(
        'Face detection failed to load. Check your connection and retry, or continue with a default character.'
      );
    }
  };

  const chooseDefault = async (char) => {
    setStatus('detecting');
    setError(null);
    try {
      defaultRef.current = char;
      faceImgRef.current = null;
      const res = await buildDefault(char, avatar.customization);
      setAvatar({
        source: 'default',
        defaultId: char.id,
        faceCropUrl: null,
        stylizedFaceUrl: null,
        stylizationStatus: 'idle',
        avatarSpriteUrl: res.sheet.previewUrl,
        sheet: res.sheet,
      });
      setStatus('ready');
    } catch {
      setStatus('error');
      setError('Could not build the default character.');
    }
  };

  const onCustomize = async (patch) => {
    const nextCustom = { ...avatar.customization, ...patch };
    setCustomization(patch);
    try {
      let sheet;
      if (avatar.source === 'selfie' && faceImgRef.current) {
        sheet = await rebuildFromFace(faceImgRef.current, nextCustom);
      } else if (defaultRef.current) {
        const res = await buildDefault(defaultRef.current, nextCustom);
        sheet = res.sheet;
      } else {
        return;
      }
      setAvatar({ sheet, avatarSpriteUrl: sheet.previewUrl });
    } catch {
      /* keep previous sheet on failure */
    }
  };

  const play = () => {
    useStore.getState().clearSelfie(); // release raw selfie from memory
    setStage(STAGES.QUESTIONNAIRE);
  };

  return (
    <Screen>
      <AmbientBackground variant="cafe">
        <div className="cw-avatar-grid" style={gridStyle}>
          {/* LEFT: character preview */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            style={previewPanel}
          >
            <PreviewStage avatar={avatar} status={status} />
          </motion.div>

          {/* RIGHT: controls */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={controlPanel}
            className="cw-scroll"
          >
            <h2 style={{ color: '#3B2218', fontSize: 'clamp(22px,3vw,30px)' }}>
              Let's create your adventure character!
            </h2>
            <p style={{ color: '#7B4B2A', marginTop: 4, marginBottom: 14, fontSize: 14 }}>
              Upload a selfie and we'll turn <em>your</em> face into the hero of the
              story — processed entirely on your device.
            </p>

            <SelfieUpload
              selfiePreview={avatar.selfieDataUrl}
              onSelfie={onSelfie}
              onClear={() => setAvatar({ selfieDataUrl: null })}
            />

            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <CocoaButton
                onClick={onGenerate}
                disabled={!avatar.selfieDataUrl || status === 'detecting'}
              >
                {status === 'detecting' ? 'Detecting your face…' : 'Generate My Character'}
              </CocoaButton>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={noteStyle('#C8556A')}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Honest stylization status */}
            {avatar.source === 'selfie' && avatar.stylizationStatus === 'unavailable' && (
              <div style={noteStyle('#7B4B2A')}>
                ✅ Built from your <strong>real detected face</strong>. The optional
                toon-stylization model isn't bundled, so AI stylization is{' '}
                <strong>pending</strong> — drop a model at{' '}
                <code>public/models/cartoonize.onnx</code> to enable it.
              </div>
            )}
            {avatar.source === 'selfie' && avatar.stylizationStatus === 'done' && (
              <div style={noteStyle('#4a7d53')}>
                ✨ Stylized locally with the bundled toon model and built from your real face.
              </div>
            )}

            {/* Customization appears once a character exists */}
            <AnimatePresence>
              {hasCharacter && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ marginTop: 16, paddingTop: 14, borderTop: '1px dashed #E3B079' }}
                >
                  <h3 style={{ color: '#3B2218', fontSize: 18, marginBottom: 10 }}>
                    Customize your look
                  </h3>
                  <Customizer customization={avatar.customization} onChange={onCustomize} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Default characters */}
            <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px dashed #E3B079' }}>
              <h3 style={{ color: '#3B2218', fontSize: 16, marginBottom: 4 }}>
                Prefer not to upload?
              </h3>
              <p style={{ color: '#7B4B2A', fontSize: 13, margin: '0 0 10px' }}>
                Pick a ready-made adventurer and play right away.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {DEFAULT_CHARACTERS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => chooseDefault(c)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 999,
                      border:
                        avatar.source === 'default' && avatar.defaultId === c.id
                          ? '2px solid #3B2218'
                          : '2px solid #E3B079',
                      background:
                        avatar.source === 'default' && avatar.defaultId === c.id
                          ? '#C98A4B'
                          : '#FFF9F1',
                      fontWeight: 700,
                      color: '#5A3A28',
                      cursor: 'pointer',
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: c.skin,
                        border: '2px solid #fff',
                      }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Play */}
            <div style={{ marginTop: 20, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <CocoaButton variant="berry" disabled={!hasCharacter} onClick={play}>
                Let's Play! 🎮
              </CocoaButton>
              <button onClick={() => setStage(STAGES.WELCOME)} style={backBtn}>
                ← Back
              </button>
            </div>
          </motion.div>
        </div>

        <style>{`
          @media (max-width: 920px) {
            .cw-avatar-grid { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </AmbientBackground>
    </Screen>
  );
}

function PreviewStage({ avatar, status }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        borderRadius: 24,
        background:
          'radial-gradient(90% 70% at 50% 25%, rgba(255,249,241,0.14), rgba(0,0,0,0.25))',
        border: '1px solid rgba(255,249,241,0.18)',
      }}
    >
      {/* pedestal glow */}
      <div
        style={{
          position: 'absolute',
          bottom: '14%',
          width: 230,
          height: 50,
          background: 'radial-gradient(ellipse, rgba(242,193,78,0.5), transparent 70%)',
          filter: 'blur(6px)',
        }}
      />
      {avatar.sheet ? (
        <motion.div
          key={avatar.avatarSpriteUrl}
          initial={{ scale: 0.6, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        >
          <SpritePlayer
            sheetUrl={avatar.sheet.sheetUrl}
            frameW={avatar.sheet.frameW}
            frameH={avatar.sheet.frameH}
            sequence={[0, 1]}
            fps={2}
            width={260}
            height={338}
          />
        </motion.div>
      ) : (
        <Silhouette detecting={status === 'detecting'} />
      )}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          padding: '6px 12px',
          borderRadius: 999,
          background: 'rgba(42,22,15,0.5)',
          color: '#FFF9F1',
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        {avatar.sheet
          ? avatar.source === 'selfie'
            ? '🧑 Your character'
            : '🎭 Default character'
          : 'Character preview'}
      </div>
    </div>
  );
}

function Silhouette({ detecting }) {
  return (
    <div style={{ textAlign: 'center', color: 'rgba(255,249,241,0.7)' }}>
      <motion.svg
        width="160"
        height="220"
        viewBox="0 0 160 220"
        animate={detecting ? { opacity: [0.4, 0.9, 0.4] } : { y: [0, -8, 0] }}
        transition={{ duration: detecting ? 1.1 : 4, repeat: Infinity }}
      >
        <ellipse cx="80" cy="60" rx="38" ry="42" fill="rgba(255,249,241,0.25)" />
        <rect x="40" y="96" width="80" height="96" rx="30" fill="rgba(255,249,241,0.25)" />
        <rect x="56" y="188" width="20" height="30" rx="8" fill="rgba(255,249,241,0.25)" />
        <rect x="84" y="188" width="20" height="30" rx="8" fill="rgba(255,249,241,0.25)" />
      </motion.svg>
      <p style={{ marginTop: 10, fontWeight: 600 }}>
        {detecting ? 'Reading your features…' : 'Upload a selfie to meet your hero'}
      </p>
    </div>
  );
}

// ---- styles ----
const gridStyle = {
  position: 'relative',
  height: '100%',
  display: 'grid',
  gridTemplateColumns: '1fr 440px',
  gap: 20,
  padding: 'clamp(14px, 3vw, 36px)',
};
const previewPanel = { minHeight: 0, height: '100%' };
const controlPanel = {
  background: 'rgba(255,249,241,0.97)',
  borderRadius: 24,
  padding: 'clamp(16px, 2.4vw, 26px)',
  boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
  overflowY: 'auto',
  maxHeight: '100%',
};
const backBtn = {
  padding: '14px 18px',
  borderRadius: 999,
  background: 'transparent',
  color: '#7B4B2A',
  fontWeight: 700,
  border: '2px solid #E3B079',
};
const noteStyle = (color) => ({
  marginTop: 12,
  padding: '10px 14px',
  borderRadius: 12,
  background: 'rgba(201,138,75,0.12)',
  border: `1px solid ${color}`,
  color,
  fontSize: 13,
  lineHeight: 1.4,
  overflow: 'hidden',
});
