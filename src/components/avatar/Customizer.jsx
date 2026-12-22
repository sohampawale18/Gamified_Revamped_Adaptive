import React from 'react';
import { OUTFIT_COLORS, HAIRSTYLES, ACCESSORIES } from '../../avatar-pipeline/compositeAvatar.js';

// Visual customization controls. Facial identity is untouched — only body,
// clothing colour, hairstyle overlay and accessories change.

const HAIR_ICON = {
  natural: '🧑',
  short: '💇',
  bob: '👧',
  bun: '🧕',
  'cap-hair': '🧢',
};
const HAIR_LABEL = {
  natural: 'Natural',
  short: 'Short',
  bob: 'Bob',
  bun: 'Bun',
  'cap-hair': 'Tucked',
};
const ACC_ICON = { none: '🚫', beanie: '🧶', glasses: '👓', headphones: '🎧', bow: '🎀' };
const ACC_LABEL = { none: 'None', beanie: 'Beanie', glasses: 'Glasses', headphones: 'Headphones', bow: 'Bow' };

function Tile({ active, onClick, children, title }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '8px 6px',
        minWidth: 62,
        borderRadius: 14,
        background: active ? '#C98A4B' : 'rgba(255,249,241,0.9)',
        color: active ? '#2A160F' : '#5A3A28',
        border: active ? '2px solid #7B4B2A' : '2px solid #E3B079',
        boxShadow: active ? '0 4px 0 #7B4B2A' : 'none',
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontWeight: 800, fontSize: 13, color: '#5A3A28', marginBottom: 7 }}>{label}</div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{children}</div>
    </div>
  );
}

export default function Customizer({ customization, onChange }) {
  return (
    <div>
      <Row label="Outfit colour">
        {Object.entries(OUTFIT_COLORS).map(([key, [base]]) => (
          <button
            key={key}
            onClick={() => onChange({ outfitColor: key })}
            title={key}
            aria-label={`Outfit colour ${key}`}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: base,
              border:
                customization.outfitColor === key
                  ? '3px solid #3B2218'
                  : '3px solid rgba(255,249,241,0.9)',
              boxShadow: '0 3px 6px rgba(0,0,0,0.25)',
              cursor: 'pointer',
            }}
          />
        ))}
      </Row>

      <Row label="Hairstyle">
        {HAIRSTYLES.map((h) => (
          <Tile
            key={h}
            active={customization.hairstyle === h}
            onClick={() => onChange({ hairstyle: h })}
            title={HAIR_LABEL[h]}
          >
            <span style={{ fontSize: 20 }}>{HAIR_ICON[h]}</span>
            {HAIR_LABEL[h]}
          </Tile>
        ))}
      </Row>

      <Row label="Accessory">
        {ACCESSORIES.map((a) => (
          <Tile
            key={a}
            active={customization.accessory === a}
            onClick={() => onChange({ accessory: a })}
            title={ACC_LABEL[a]}
          >
            <span style={{ fontSize: 20 }}>{ACC_ICON[a] || '✨'}</span>
            {ACC_LABEL[a]}
          </Tile>
        ))}
      </Row>
    </div>
  );
}
