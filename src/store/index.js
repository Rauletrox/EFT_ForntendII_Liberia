import { configureStore } from '@reduxjs/toolkit';
import usuarios from './usuariosSlice.js';
import libros from './librosSlice.js';

// Fábrica del store: la app usa uno, cada test crea uno limpio
export const crearStore = (preloadedState) => configureStore({ reducer: { usuarios, libros }, preloadedState });
