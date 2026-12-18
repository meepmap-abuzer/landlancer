import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    outDir: 'personal',
    emptyOutDir: false,
    lib: { entry: 'src/personal.mjs', formats: ['es'], fileName: 'objects' },
  },
});
