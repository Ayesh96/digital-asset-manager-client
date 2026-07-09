import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Fix __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
  plugins: [
    react(), // React plugin
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'), // points to project/src
      '@shared': resolve(__dirname, 'shared'), // points to project/shared
      '@assets': resolve(__dirname, 'attached_assets'), // points to project/attached_assets
    },
  },
  // No root restriction, serve from project root
  build: {
    outDir: resolve(__dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port: 3002, // your preferred port
    fs: {
      strict: false, // allow serving files from any folder in project
    },
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3071',
        changeOrigin: true,
      },
    },
  },
  preview: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
    }
  }
});
