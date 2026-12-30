import { legalPages } from './legal.js';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function copyIndexTo404Plugin() {
  return {
    name: 'copy-index-to-404',
    closeBundle() {
      const distDir = path.resolve('dist');
      const indexFile = path.join(distDir, 'index.html');
      const fallbackFile = path.join(distDir, '404.html');
      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: mode !== 'pages' ? '/' : '/eduwikan-project/',
  server: {
    proxy: {
      '/verifikasi': 'http://localhost:3000',
      '/api': 'http://localhost:3000',
      '/privacy-policy': 'http://localhost:3000',
      '/terms-of-service': 'http://localhost:3000',
    },
  },
  plugins: [legalPages(), react(), copyIndexTo404Plugin()],
}));
