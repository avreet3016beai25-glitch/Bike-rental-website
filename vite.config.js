import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages serves this project under /Bike-rental-website/, while Vercel
  // serves it from the domain root.
  base: process.env.GITHUB_ACTIONS ? '/Bike-rental-website/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  }
});
