import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import istanbul from 'vite-plugin-istanbul';

const backend = `http://localhost:${process.env.API_PORT || 4000}`;

export default defineConfig({
  plugins: [
    react(),
    // Instrumenta el código SOLO cuando VITE_COVERAGE=true (para medir cobertura E2E con Cypress)
    istanbul({ include: 'src/**/*.{js,jsx}', exclude: ['node_modules', 'src/__tests__/*'], extension: ['.js', '.jsx'], requireEnv: true }),
  ],
  server: {
    port: 5173,
    // El navegador llama a /api y /graphql; Vite lo redirige al backend mock
    proxy: { '/api': backend, '/graphql': backend },
  },
});
