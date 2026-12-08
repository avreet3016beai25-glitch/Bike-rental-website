import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Bike-rental-website/',
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  }
});
