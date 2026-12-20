// Babel solo lo usa Jest (Vite usa esbuild). Transforma JSX y ES Modules a CommonJS.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
