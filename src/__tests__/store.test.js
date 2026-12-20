import { crearStore } from '../store/index.js';
import { cargarUsuarios, setBusqueda, selectUsuariosFiltrados } from '../store/usuariosSlice.js';
import { cargarGeneros, cargarLibros } from '../store/librosSlice.js';
import { mockFetch } from './mocks.js';

describe('Redux store', () => {
  test('estado inicial', () => {
    const s = crearStore().getState();
    expect(s.usuarios).toMatchObject({ lista: [], estado: 'inicial', busqueda: '' });
    expect(s.libros).toMatchObject({ generos: [], porGenero: {} });
  });
  test('cargarUsuarios + selector filtrado', async () => {
    mockFetch();
    const store = crearStore();
    await store.dispatch(cargarUsuarios());
    store.dispatch(setBusqueda('ANA'));
    expect(selectUsuariosFiltrados(store.getState()).map((u) => u.nombre)).toEqual(['Ana Pérez']);
  });
  test('cargarGeneros y cargarLibros guardan por género', async () => {
    mockFetch();
    const store = crearStore();
    await store.dispatch(cargarGeneros());
    await store.dispatch(cargarLibros('Fantasía'));
    expect(store.getState().libros.generos).toEqual(['Novela', 'Fantasía']);
    expect(store.getState().libros.porGenero['Fantasía']).toHaveLength(3);
  });
  test('rejected guarda el error', async () => {
    mockFetch({ fallar: ['/api/usuarios'] });
    const store = crearStore();
    await store.dispatch(cargarUsuarios());
    expect(store.getState().usuarios).toMatchObject({ estado: 'error', error: expect.stringContaining('500') });
  });
});
