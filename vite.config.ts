import { approvedPublicAssets } from './vite.public-assets';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Android reads the bundled assets directly. This worker retires registrations left by older APKs.
const retireAndroidWorker = `
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    await self.clients.claim();
    await self.registration.unregister();
    await Promise.allSettled(windows.map(window => window.navigate(window.url)));
  })());
});
`;

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [
    approvedPublicAssets(),
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'android',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'logo.svg'],
      manifest: {
        name: 'HyperOS - Consola de Rendimiento e Hipertrofia',
        short_name: 'HyperOS',
        description: 'Aplicación Offline-First para registro y optimización de entrenamientos de hipertrofia y fuerza',
        theme_color: '#09090b',
        background_color: '#09090b',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          {
            src: 'logo.svg',
            sizes: '192x192 512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,json,woff2}'],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024
      }
    }),
    mode === 'android' && {
      name: 'retire-android-service-worker',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'sw.js', source: retireAndroidWorker });
      }
    }
  ],
  build: {
    chunkSizeWarningLimit: 3000,
    outDir: 'dist'
  }
}));
