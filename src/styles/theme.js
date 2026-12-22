// Velvet Ember brand palette + shared design tokens.
// Single source of truth consumed by React components and the Phaser scene.

export const palette = {
  darkCocoa: '#3B2218',
  milkChocolate: '#7B4B2A',
  caramel: '#C98A4B',
  cream: '#F6E9D7',
  marshmallow: '#FFF9F1',
  berry: '#C8556A',
  // derived helpers
  caramelLight: '#E3B079',
  cocoaDeep: '#2A160F',
  skyTop: '#F7D9C4',
  skyBottom: '#F6E9D7',
  gold: '#F2C14E',
  goldDark: '#C9972F',
};

// Hex -> 0xRRGGBB for Phaser.
export const hex = Object.fromEntries(
  Object.entries(palette).map(([k, v]) => [k, parseInt(v.slice(1), 16)])
);

export const font = {
  display: "'Baloo 2', 'Segoe UI', system-ui, sans-serif",
  body: "'Nunito', 'Segoe UI', system-ui, sans-serif",
  pixel: "'Press Start 2P', monospace",
};

export const radius = { sm: '10px', md: '18px', lg: '28px', pill: '999px' };

export const shadow = {
  soft: '0 10px 30px rgba(42, 22, 15, 0.18)',
  lift: '0 18px 44px rgba(42, 22, 15, 0.28)',
  inset: 'inset 0 -6px 0 rgba(0,0,0,0.12)',
};
