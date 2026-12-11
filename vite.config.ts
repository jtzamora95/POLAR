import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `vite build --mode single` genera un único index.html autónomo (útil para previsualizar/compartir).
export default defineConfig(({ mode }) => ({
  base: './',
  build: { chunkSizeWarningLimit: 900 },
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
}));
