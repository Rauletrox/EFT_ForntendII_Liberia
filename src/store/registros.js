import { createAsyncThunk } from '@reduxjs/toolkit';
import { eliminar, registrar } from '../services/api.js';

export const registrarUsuario = createAsyncThunk('usuarios/registrar', (datos) => registrar('usuarios', datos));
export const registrarPrestamo = createAsyncThunk('prestamos/registrar', (datos) => registrar('prestamos', datos));
export const registrarEntrega = createAsyncThunk('prestamos/entregar', (id) => eliminar('prestamos', id));
export const eliminarUsuario = createAsyncThunk('usuarios/eliminar', (id) => eliminar('usuarios', id));
