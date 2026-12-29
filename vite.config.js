import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base ensures GitHub Pages subpath (/koluvu-review/) and local previews both resolve assets cleanly.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-three': ['three'],
          'vendor-motion': ['gsap', 'lenis'],
        },
      },
    },
  },
  server: { port: 5173, open: false },
});
