import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    // 第 2 階段先確保授權原檔可離線讀取；完整應用資訊於第 4 階段補齊。
    manifest: false,
    workbox: { globPatterns: ['**/*.{js,css,html,json,webp,png,svg,ico,pdf,txt,webmanifest}'] },
  })],
  test: { environment: 'node' },
});
