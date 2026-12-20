// ============================================================
// Capa de comunicación con el backend mock
//  - REST    -> usuarios y géneros
//  - GraphQL -> libros por género (con copias y prestatarios)
// ============================================================
import { erroresPrestamo } from '../utils/prestamos.js';
import { correoRepetido, erroresGestion } from '../utils/usuarios.js';

const mensajesPermitidos = new Set([correoRepetido, ...Object.values(erroresGestion), ...Object.values(erroresPrestamo)]);
const respuestaInvalida = 'El servidor devolvió una respuesta inesperada. Inténtalo de nuevo.';

async function solicitar(...args) {
  try {
    return await fetch(...args);
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba la conexión e inténtalo de nuevo.');
  }
}

async function leerJSON(res) {
  try {
    const datos = await res.json();
    if (datos && typeof datos === 'object') return datos;
  } catch {
    // Una página HTML o una respuesta vacía no contiene datos utilizables.
  }
  throw new Error(respuestaInvalida);
}

export const REST_URL = '/api';
export const GRAPHQL_URL = '/graphql';

async function getJSON(url) {
  const res = await solicitar(url);
  if (!res.ok) throw new Error(`Error ${res.status} al consultar ${url}`);
  const lista = await leerJSON(res);
  if (!Array.isArray(lista)) throw new Error(respuestaInvalida);
  return lista;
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
  const res = await solicitar(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Error ${res.status} en GraphQL`);
  const { data, errors } = await leerJSON(res);
  if (errors?.length) throw new Error('No se pudo completar la consulta al catálogo.');
  if (!data) throw new Error(respuestaInvalida);
  return data;
}

export async function obtenerLibrosPorGenero(genero) {
  const data = await consultaGraphQL(QUERY_LIBROS, { genero, limite: 10 });
  if (!Array.isArray(data.libros)) throw new Error(respuestaInvalida);
  return data.libros.slice(0, 10); // doble resguardo del máximo de 10
}

export function registrar(recurso, datos) {
  return modificar(recurso, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
}

export function eliminar(recurso, id) {
  return modificar(recurso, { method: 'DELETE' }, id);
}

async function modificar(recurso, opciones, id) {
  const ruta = id === undefined ? recurso : `${recurso}/${id}`;
  const res = await solicitar(`${REST_URL}/${ruta}`, opciones);
  if (res.status === 404 && res.headers?.get('content-type')?.includes('text/html')) {
    throw new Error('El servicio de registro no está disponible. Reinicia el servidor de la biblioteca.');
  }
  const respuesta = await leerJSON(res);
  if (!res.ok) {
    if (mensajesPermitidos.has(respuesta.error)) throw new Error(respuesta.error);
    if (res.status === 400) throw new Error('Revisa los datos ingresados e inténtalo de nuevo.');
    throw new Error('No se pudo guardar el registro. Inténtalo de nuevo.');
  }
  if (recurso === 'usuarios' && opciones.method === 'DELETE') {
    if (respuesta.id !== id) throw new Error(respuestaInvalida);
    return respuesta;
  }
  const usuario = recurso === 'usuarios' ? respuesta : respuesta.usuario;
  if (!Array.isArray(usuario?.prestamos) || (recurso === 'prestamos' && !respuesta.libro?.isbn)) {
    throw new Error(respuestaInvalida);
  }
  return respuesta;
}
