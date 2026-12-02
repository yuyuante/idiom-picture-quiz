import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    manifest: {
      name: '看圖猜成語', short_name: '看圖猜成語', lang: 'zh-Hant-TW',
      display: 'standalone', start_url: './', scope: './',
      theme_color: '#235d50', background_color: '#f1f4ed',
      icons: [192, 512].map(size => ({ src: `icons/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })),
    },
    workbox: { globPatterns: ['**/*.{js,css,html,json,webp,png,svg,ico,pdf,txt,webmanifest}'] },
  })],
  test: { environment: 'node', exclude: ['e2e/**', 'node_modules/**', 'dist/**', '.playwright-browsers/**'] },
});
