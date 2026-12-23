import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const appConfig = JSON.parse(readFileSync(new URL('./app.config.json', import.meta.url), 'utf8')) as { name: string };

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'app-config-title',
      transformIndexHtml: (html) => html.replace(/<title>.*<\/title>/, `<title>${appConfig.name}</title>`),
    },
  ],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://localhost:3001',
      '/auth': 'http://localhost:3001',
    },
  },
});
