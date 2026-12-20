// Datos y helpers mock reutilizables en las pruebas unitarias
export const usuariosMock = [
  {
    id: 1, nombre: 'Ana Pérez', email: 'ana@test.cl', telefono: '+56 9 1',
    prestamos: [
      { id: 10, fechaPrestamo: '2026-12-01', fechaDevolucion: '2026-12-10', libro: { isbn: '111', titulo: 'Rayuela', autor: 'Cortázar' } },
      { id: 11, fechaPrestamo: '2026-12-15', fechaDevolucion: '2026-12-30', libro: { isbn: '222', titulo: 'Dune', autor: 'Herbert' } },
    ],
  },
  { id: 2, nombre: 'Luis Soto', email: 'luis@test.cl', telefono: '+56 9 2', prestamos: [] },
];
export const generosMock = ['Novela', 'Fantasía'];
export const crearLibros = (genero, n) =>
  Array.from({ length: n }, (_, i) => ({
    isbn: `${genero}-${i}`, titulo: `${genero} libro ${i + 1}`, autor: `Autor ${i + 1}`, genero,
    copiasTotales: 2, copiasPrestadas: i === 0 ? 1 : 0, copiasDisponibles: i === 0 ? 1 : 2,
    prestatarios: i === 0 ? [{ id: 1, nombre: 'Ana Pérez', email: 'ana@test.cl', fechaPrestamo: '2026-12-01', fechaDevolucion: '2026-12-10' }] : [],
  }));

/** Reemplaza fetch global por un mock que responde según la URL / cuerpo GraphQL. */
export function mockFetch({ fallar = [] } = {}) {
  global.fetch = jest.fn(async (url, opts) => {
    const resp = (body, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body });
    if (fallar.some((f) => url.includes(f))) return resp({}, false);
    if (url === '/api/usuarios') return resp(usuariosMock);
    if (url === '/api/generos') return resp(generosMock);
    if (url === '/graphql') {
      const { variables } = JSON.parse(opts.body);
      const n = variables.genero === 'Novela' ? 12 : 3; // Novela devuelve 12 para probar el corte a 10
      return resp({ data: { libros: crearLibros(variables.genero, n) } });
    }
    return resp({}, false);
  });
  return global.fetch;
}
