import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { apiDevPlugin } from './vite.api';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), apiDevPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // scripts/prerender.mjs reads dist/.vite/manifest.json to preload each page's chunk, then deletes it.
    manifest: true,
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
