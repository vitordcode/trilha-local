import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: false, // o public/ antigo não pode ir para o dist/
  build: { outDir: 'dist' },
  server: { watch: { ignored: ['**/.runs/**', '**/data/**', '**/dist/**'] } },
});
