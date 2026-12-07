import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    cssMinify: true,
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
  },
});
