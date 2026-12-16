import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// A relative base lets the build run from any folder, GitHub Pages included.
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 900 } });
