import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em dev, /api e encaminhado ao Spring Boot (evita configurar CORS no backend).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
