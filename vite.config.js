import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';

export default defineConfig({
  plugins: [
    react(),
    // Instrumenta el código SOLO cuando VITE_COVERAGE=true (para medir cobertura E2E con Cypress)
    istanbul({ include: 'src/*', exclude: ['node_modules', 'src/__tests__/*'], extension: ['.js', '.jsx'], requireEnv: true }),
  ],
  server: {
    port: 5173,
    // El navegador llama a /api y /graphql; Vite lo redirige al backend mock
    proxy: { '/api': 'http://localhost:4000', '/graphql': 'http://localhost:4000' },
  },
});
