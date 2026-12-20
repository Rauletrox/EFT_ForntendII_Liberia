import { registrar, obtenerUsuarios, obtenerGeneros, obtenerLibrosPorGenero, consultaGraphQL } from '../services/api.js';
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
  test('GraphQL: muestra un mensaje en español ante errores del esquema', async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ errors: [{ message: 'Unknown field' }] }) }));
    await expect(consultaGraphQL('{ x }')).rejects.toThrow('No se pudo completar la consulta al catálogo.');
  });
  test('GraphQL: error HTTP', async () => {
    mockFetch({ fallar: ['/graphql'] });
    await expect(consultaGraphQL('{ x }')).rejects.toThrow('Error 500 en GraphQL');
  });
});

test('registro con servidor desactualizado que responde HTML', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false, status: 404, headers: new Headers({ 'content-type': 'text/html' }),
  });
  await expect(registrar('usuarios', {})).rejects.toThrow('Reinicia el servidor');
});

test('oculta errores técnicos de conexión, formato y registro', async () => {
  global.fetch = jest.fn()
    .mockRejectedValueOnce(new Error('Failed to fetch'))
    .mockResolvedValueOnce({ json: async () => { throw new SyntaxError('The string did not match the expected pattern.'); } })
    .mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Internal server error' }) });
  await expect(obtenerUsuarios()).rejects.toThrow('No se pudo conectar');
  await expect(registrar('usuarios', {})).rejects.toThrow('respuesta inesperada');
  await expect(registrar('prestamos', {})).rejects.toThrow('No se pudo guardar');
});
