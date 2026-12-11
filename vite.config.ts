import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://backend-base-squn.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'router-query': ['react-router-dom', '@tanstack/react-query'],
          'mui-pickers': ['@mui/x-date-pickers', 'dayjs'],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Usamos public/manifest.webmanifest explícito enlazado desde index.html
      manifest: false,
      includeAssets: [
        'favicon.ico',
        'manifest.webmanifest',
        'icons/apple-touch-icon.png',
        'icons/icon-192x192.png',
        'icons/icon-512x512.png',
        'assets/backgrounds/login-bg.webp',
        'assets/logos/*.svg',
      ],
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,webmanifest}'],
        navigateFallback: '/index.html',
      },
    }),
  ],
});
