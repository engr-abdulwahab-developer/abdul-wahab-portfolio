import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The design kit (design-taste-frontend) is served unchanged from public/assets/ as plain files,
// so the app's own bundles live in _app/ and never collide with it.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
    // the month the site was built (YYYY-MM): the end of the career timeline, "now" for the current role
    __BUILD_MONTH__: JSON.stringify(new Date().toISOString().slice(0, 7)),
  },
  build: {
    assetsDir: '_app',
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
  server: { port: 5173 },
  preview: { port: 4173 },
});
