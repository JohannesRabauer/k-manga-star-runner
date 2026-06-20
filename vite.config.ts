import { defineConfig } from 'vite';

export default defineConfig({
  base: '/k-manga-star-runner/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: { three: ['three'] }
      }
    }
  }
});
