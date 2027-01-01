import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

// Vercel serves api/index.js as a serverless function and reads `public/**`
// from the repo root. So the Vite build lands straight in public/admin-app
// and the bundle URL in public/admin.html points at /admin-app/index.html.
export default defineConfig({
  root: here,
  base: '/admin-app/',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: resolve(root, 'public/admin-app'),
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2020',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/admin-[hash].js',
        chunkFileNames: 'assets/chunk-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3000' },
  },
});
