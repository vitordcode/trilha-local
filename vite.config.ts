import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// .superpowers/ e .claude/ da raiz do projeto não recarregam a página. A conferência é presa à raiz (e não
// um **/.claude/**) porque o próprio projeto pode estar dentro de uma .claude/ (um worktree): aí nada recarregaria.
const foraDaRaiz = ['.superpowers', '.claude'].map((p) => path.join(import.meta.dirname, p));
const ferramentas = (arquivo: string): boolean => foraDaRaiz.some((d) => arquivo === d || arquivo.startsWith(d + path.sep));

export default defineConfig({
  plugins: [react()],
  publicDir: false, // sem pasta de arquivos copiados como estão: tudo sai de index.html e src/
  build: { outDir: 'dist' },
  server: { watch: { ignored: ['**/.runs/**', '**/data/**', '**/dist/**', ferramentas] } },
});
