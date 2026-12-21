import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const backend='http://127.0.0.1:3001';
// Only React account/product/vendor routes use Vite's hot-reload shell.
// All server-rendered CMS and catalogue paths are served by Node, including unknown paths/404.
const cmsPaths='^/(?!$|(?:admin|vendor|product|cart|checkout|wishlist|account|login|signup|forgot-password|reset-password)(?:/|$))[a-z0-9-]+(?:/[a-z0-9-]+)*/?(?:\\?.*)?$';
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api':backend, '/media/':backend, '/site-chrome.css':backend, '/sitemap.xml':backend, '/robots.txt':backend, [cmsPaths]:backend } },
});
