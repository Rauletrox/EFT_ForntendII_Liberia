import { registrarEntrega, registrarPrestamo } from './registros.js';
import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import { obtenerGeneros, obtenerLibrosPorGenero } from '../services/api.js';

export const cargarGeneros = createAsyncThunk('libros/cargarGeneros', obtenerGeneros);   // REST
export const cargarLibros = createAsyncThunk('libros/cargarLibros', obtenerLibrosPorGenero); // GraphQL

const librosSlice = createSlice({
  name: 'libros',
  initialState: {
    generos: [], estadoGeneros: 'inicial', errorGeneros: null,
    porGenero: {}, // caché: { Novela: [...], Fantasía: [...] } -> no se repite la consulta
    estadoLibros: 'inicial', errorLibros: null,
  },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(cargarGeneros.pending, (s) => { s.estadoGeneros = 'cargando'; s.errorGeneros = null; })
      .addCase(cargarGeneros.fulfilled, (s, a) => { s.estadoGeneros = 'listo'; s.generos = a.payload; })
      .addCase(cargarGeneros.rejected, (s, a) => { s.estadoGeneros = 'error'; s.errorGeneros = a.error.message; })
      .addCase(cargarLibros.pending, (s) => { s.estadoLibros = 'cargando'; s.errorLibros = null; })
      .addCase(cargarLibros.fulfilled, (s, a) => { s.estadoLibros = 'listo'; s.porGenero[a.meta.arg] = a.payload; })
      .addCase(cargarLibros.rejected, (s, a) => { s.estadoLibros = 'error'; s.errorLibros = a.error.message; });
    b.addMatcher(isAnyOf(registrarPrestamo.fulfilled, registrarEntrega.fulfilled), (s, a) => {
      const { libro } = a.payload;
      if (!s.porGenero[libro.genero]) return;
      s.porGenero[libro.genero] = s.porGenero[libro.genero].map((l) => l.isbn === libro.isbn ? libro : l);
    });
  },
});

export default librosSlice.reducer;
