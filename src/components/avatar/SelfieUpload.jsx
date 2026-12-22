import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Selfie input: file upload + (where supported) live camera capture, with preview.
// Emits a data URL via onSelfie. Nothing is uploaded anywhere — processing is local.
export default function SelfieUpload({ selfiePreview, onSelfie, onClear }) {
  const fileRef = useRef(null);
  const [camOpen, setCamOpen] = useState(false);
  const hasCamera =
    typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => onSelfie(reader.result);
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
        style={{
          border: '2px dashed #C98A4B',
          borderRadius: 18,
          background: '#FFF9F1',
          padding: 16,
          textAlign: 'center',
        }}
      >
        {selfiePreview ? (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img
              src={selfiePreview}
              alt="Selfie preview"
              style={{
                width: 150,
                height: 150,
                objectFit: 'cover',
                borderRadius: 14,
                border: '3px solid #C98A4B',
              }}
            />
            <button
              onClick={onClear}
              aria-label="Remove selfie"
              style={{
                position: 'absolute',
                top: -8,
                right: -8,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: '#C8556A',
                color: '#fff',
                fontWeight: 800,
              }}
            >
              ×
            </button>
          </div>
        ) : (
          <div style={{ padding: '14px 8px', color: '#7B4B2A' }}>
            <div style={{ fontSize: 34 }}>📷</div>
            <p style={{ margin: '8px 0 2px', fontWeight: 700 }}>
              Drop a selfie here or choose below
            </p>
            <p style={{ fontSize: 12, opacity: 0.8, margin: 0 }}>
              Your photo stays on your device — it is never uploaded.
            </p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
          <button
            onClick={() => fileRef.current?.click()}
            style={pillBtn('#C98A4B', '#2A160F')}
          >
            Upload photo
          </button>
          {hasCamera && (
            <button onClick={() => setCamOpen(true)} style={pillBtn('rgba(123,75,42,0.12)', '#5A3A28')}>
              Use camera
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      <AnimatePresence>
        {camOpen && (
          <CameraModal
            onClose={() => setCamOpen(false)}
            onCapture={(url) => {
              onSelfie(url);
              setCamOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function pillBtn(bg, color) {
  return {
    padding: '10px 18px',
    borderRadius: 999,
    background: bg,
    color,
    fontWeight: 700,
    fontSize: 14,
  };
}

function CameraModal({ onClose, onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: 640, height: 640 },
          audio: false,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (e) {
        setError('Could not access the camera. You can upload a photo instead.');
      }
    })();
    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const snap = () => {
    const v = videoRef.current;
    if (!v) return;
    const size = Math.min(v.videoWidth, v.videoHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    // mirror to match preview, center-crop square
    ctx.translate(size, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(
      v,
      (v.videoWidth - size) / 2,
      (v.videoHeight - size) / 2,
      size,
      size,
      0,
      0,
      size,
      size
    );
    onCapture(canvas.toDataURL('image/png'));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(42,22,15,0.7)',
        display: 'grid',
        placeItems: 'center',
        zIndex: 50,
        padding: 16,
      }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: '#FFF9F1', borderRadius: 20, padding: 18, maxWidth: 420, width: '100%' }}
      >
        <h3 style={{ color: '#3B2218', marginBottom: 10 }}>Smile! 📸</h3>
        {error ? (
          <p style={{ color: '#C8556A', fontWeight: 600 }}>{error}</p>
        ) : (
          <video
            ref={videoRef}
            playsInline
            muted
            style={{
              width: '100%',
              aspectRatio: '1/1',
              objectFit: 'cover',
              borderRadius: 14,
              transform: 'scaleX(-1)',
              background: '#000',
            }}
          />
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 14 }}>
          <button onClick={onClose} style={pillBtn('rgba(123,75,42,0.12)', '#5A3A28')}>
            Cancel
          </button>
          {!error && (
            <button onClick={snap} style={pillBtn('#C8556A', '#fff')}>
              Capture
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
