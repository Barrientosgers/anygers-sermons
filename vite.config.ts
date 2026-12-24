import { defineConfig } from 'vite';

export default defineConfig({
  root: 'app',
  // Relative paths so the build also works under a GitHub Pages sub-folder.
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: { input: ['app/index.html', 'app/prueba.html'] },
  },
});
