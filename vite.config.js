import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// ChocoWarm Vite config.
// - onnxruntime-web ships prebuilt wasm; we exclude it from dep pre-bundling so
//   the wasm/worker assets resolve correctly at runtime.
// - COOP/COEP headers enable cross-origin isolation so ORT can use
//   SharedArrayBuffer / multi-threaded wasm when available (graceful fallback otherwise).
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  preview: {
    port: 4173,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
  },
});
