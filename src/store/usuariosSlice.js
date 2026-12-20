import { registrarEntrega, registrarPrestamo, registrarUsuario, eliminarUsuario } from './registros.js';
import { createSlice, createAsyncThunk, isAnyOf } from '@reduxjs/toolkit';
import { obtenerUsuarios } from '../services/api.js';

// Thunk: acción asíncrona que llama al backend REST y guarda el resultado en el store
export const cargarUsuarios = createAsyncThunk('usuarios/cargar', obtenerUsuarios);

const usuariosSlice = createSlice({
  name: 'usuarios',
  initialState: { lista: [], estado: 'inicial', error: null, busqueda: '' },
  reducers: {
    setBusqueda: (state, action) => { state.busqueda = action.payload; },
  },
  extraReducers: (b) => {
    b.addCase(registrarUsuario.fulfilled, (s, a) => {
      s.lista.unshift(a.payload);
      s.busqueda = '';
    }).addCase(eliminarUsuario.fulfilled, (s, a) => {
      s.lista = s.lista.filter((u) => u.id !== a.payload.id);
    });
    b.addCase(cargarUsuarios.pending, (s) => { s.estado = 'cargando'; s.error = null; })
      .addCase(cargarUsuarios.fulfilled, (s, a) => { s.estado = 'listo'; s.lista = a.payload; })
      .addCase(cargarUsuarios.rejected, (s, a) => { s.estado = 'error'; s.error = a.error.message; });
    b.addMatcher(isAnyOf(registrarPrestamo.fulfilled, registrarEntrega.fulfilled), (s, a) => {
      const { usuario } = a.payload;
      s.lista = s.lista.map((u) => u.id === usuario.id ? usuario : u);
    });
  },
});

export const { setBusqueda } = usuariosSlice.actions;
export default usuariosSlice.reducer;

// Selector: deriva la lista filtrada sin duplicar datos en el estado
export const selectUsuariosFiltrados = (state) => {
  const q = state.usuarios.busqueda.toLowerCase();
  return state.usuarios.lista.filter((u) => u.nombre.toLowerCase().includes(q));
};
