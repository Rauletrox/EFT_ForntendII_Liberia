import { defineConfig } from 'cypress';
import codeCoverageTask from '@cypress/code-coverage/task.js';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5183',
    video: false,
    setupNodeEvents(on, config) {
      codeCoverageTask(on, config); // recolecta cobertura E2E (window.__coverage__)
      return config;
    },
  },
});
