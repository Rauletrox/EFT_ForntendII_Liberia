// ============================================================
// Capa de comunicación con el backend mock
//  - REST    -> usuarios y géneros
//  - GraphQL -> libros por género (con copias y prestatarios)
// ============================================================
export const REST_URL = '/api';
export const GRAPHQL_URL = '/graphql';

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar ${url}`);
  return res.json();
}

// ---------- REST ----------
export const obtenerUsuarios = () => getJSON(`${REST_URL}/usuarios`);
export const obtenerGeneros = () => getJSON(`${REST_URL}/generos`);

// ---------- GraphQL ----------
export const QUERY_LIBROS = `
  query Libros($genero: String, $limite: Int) {
    libros(genero: $genero, limite: $limite) {
      isbn titulo autor genero copiasTotales copiasPrestadas copiasDisponibles
      prestatarios { id nombre email fechaPrestamo fechaDevolucion }
    }
  }`;

export async function consultaGraphQL(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Error ${res.status} en GraphQL`);
  const { data, errors } = await res.json();
  if (errors?.length) throw new Error(errors[0].message);
  return data;
}

export async function obtenerLibrosPorGenero(genero) {
  const data = await consultaGraphQL(QUERY_LIBROS, { genero, limite: 10 });
  return data.libros.slice(0, 10); // doble resguardo del máximo de 10
}
