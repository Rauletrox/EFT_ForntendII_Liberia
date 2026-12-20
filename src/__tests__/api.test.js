import { obtenerUsuarios, obtenerGeneros, obtenerLibrosPorGenero, consultaGraphQL } from '../services/api.js';
import { mockFetch, usuariosMock } from './mocks.js';

describe('services/api', () => {
  test('REST: obtiene usuarios', async () => {
    const f = mockFetch();
    await expect(obtenerUsuarios()).resolves.toEqual(usuariosMock);
    expect(f).toHaveBeenCalledWith('/api/usuarios');
  });
  test('REST: obtiene géneros', async () => {
    mockFetch();
    await expect(obtenerGeneros()).resolves.toEqual(['Novela', 'Fantasía']);
  });
  test('REST: lanza error si la respuesta no es OK', async () => {
    mockFetch({ fallar: ['/api/usuarios'] });
    await expect(obtenerUsuarios()).rejects.toThrow('Error 500');
  });
  test('GraphQL: envía POST con query y variables, y limita a 10', async () => {
    const f = mockFetch();
    const libros = await obtenerLibrosPorGenero('Novela');
    expect(libros).toHaveLength(10);
    const [url, opts] = f.mock.calls[0];
    expect(url).toBe('/graphql');
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body).variables).toEqual({ genero: 'Novela', limite: 10 });
  });
  test('GraphQL: propaga errores del esquema', async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ errors: [{ message: 'Campo inválido' }] }) }));
    await expect(consultaGraphQL('{ x }')).rejects.toThrow('Campo inválido');
  });
  test('GraphQL: error HTTP', async () => {
    mockFetch({ fallar: ['/graphql'] });
    await expect(consultaGraphQL('{ x }')).rejects.toThrow('Error 500 en GraphQL');
  });
});
