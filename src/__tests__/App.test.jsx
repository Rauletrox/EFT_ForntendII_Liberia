import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App.jsx';
import { mockFetch } from './mocks.js';
import { renderConProviders } from '../test-utils/render.jsx';

const hoy = new Date('2026-12-19T12:00:00');
const renderApp = (ruta = '/') => renderConProviders(<App hoy={hoy} />, { ruta });

describe('App (Router + Redux + backend mockeado)', () => {
  beforeEach(() => mockFetch());

  test('"/" redirige a /usuarios (sin login) y lista usuarios vía REST', async () => {
    const { store } = renderApp('/');
    expect(screen.getByRole('status')).toHaveTextContent('Cargando usuarios');
    expect(await screen.findByText('Ana Pérez')).toBeInTheDocument();
    expect(screen.getByText('2 usuarios · 2 préstamos vigentes')).toBeInTheDocument();
    expect(store.getState().usuarios.estado).toBe('listo');
  });

  test('la búsqueda se guarda en Redux y filtra', async () => {
    const { store } = renderApp('/usuarios');
    const input = await screen.findByLabelText('Buscar usuario');
    await userEvent.type(input, 'luis');
    expect(store.getState().usuarios.busqueda).toBe('luis');
    expect(screen.queryByText('Ana Pérez')).not.toBeInTheDocument();
    await userEvent.clear(input);
    await userEvent.type(input, 'zzz');
    expect(screen.getByText(/No hay usuarios que coincidan/)).toBeInTheDocument();
  });

  test('navega a libros, filtra por género vía GraphQL (máx. 10) y usa caché', async () => {
    const f = mockFetch();
    const { store } = renderApp('/usuarios');
    await screen.findByText('Ana Pérez');
    await userEvent.click(screen.getByRole('link', { name: /Libros por género/ }));
    expect(await screen.findByText(/Mostrando 10 libro\(s\) de Novela/)).toBeInTheDocument();
    await userEvent.click(within(screen.getByRole('group')).getByRole('button', { name: 'Fantasía' }));
    expect(await screen.findByText(/Mostrando 3 libro\(s\) de Fantasía/)).toBeInTheDocument();
    expect(Object.keys(store.getState().libros.porGenero)).toEqual(['Novela', 'Fantasía']);
    const llamadasGraphQL = () => f.mock.calls.filter(([u]) => u === '/graphql').length;
    const antes = llamadasGraphQL();
    await userEvent.click(within(screen.getByRole('group')).getByRole('button', { name: 'Novela' }));
    await screen.findByText(/Mostrando 10 libro\(s\) de Novela/);
    expect(llamadasGraphQL()).toBe(antes); // sin nueva consulta: viene del store
  });

  test('ruta con género en la URL', async () => {
    renderApp('/libros/Fantasía');
    expect(await screen.findByText(/Mostrando 3 libro\(s\) de Fantasía/)).toBeInTheDocument();
  });

  test('ruta inexistente muestra 404', () => {
    renderApp('/no-existe');
    expect(screen.getByText('404')).toBeInTheDocument();
  });

  test('error REST de usuarios', async () => {
    mockFetch({ fallar: ['/api/usuarios'] });
    renderApp('/usuarios');
    expect(await screen.findByRole('alert')).toHaveTextContent('Error 500');
  });

  test('error REST de géneros', async () => {
    mockFetch({ fallar: ['/api/generos'] });
    renderApp('/libros');
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  test('error GraphQL', async () => {
    mockFetch({ fallar: ['/graphql'] });
    renderApp('/libros');
    expect(await screen.findByRole('alert')).toHaveTextContent('GraphQL');
  });

  test('género sin libros', async () => {
    global.fetch = jest.fn(async (url) => ({
      ok: true,
      json: async () => (url === '/api/generos' ? ['Poesía'] : { data: { libros: [] } }),
    }));
    renderApp('/libros');
    expect(await screen.findByText('No hay libros en este género.')).toBeInTheDocument();
  });
});

test('registra un usuario, le presta un libro y actualiza ambas vistas', async () => {
  const fetchMock = mockFetch();
  const { store } = renderApp('/usuarios');
  const nuevo = { id: 3, nombre: 'María', email: 'maria@test.cl', prestamos: [] };
  await userEvent.type(await screen.findByLabelText('Nombre completo'), nuevo.nombre);
  await userEvent.type(screen.getByLabelText('Correo electrónico'), nuevo.email);
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => nuevo });
  await userEvent.click(screen.getByRole('button', { name: 'Registrar usuario' }));
  await screen.findByText(nuevo.nombre);
  await userEvent.click(screen.getByRole('link', { name: /Libros por género/ }));
  const tarjeta = within((await screen.findByText('Novela libro 1')).closest('article'));
  await userEvent.click(tarjeta.getByText('Solicitar préstamo'));
  expect(tarjeta.getByRole('option', { name: /Ana Pérez/ })).toBeDisabled();
  await userEvent.selectOptions(tarjeta.getByLabelText('Usuario solicitante'), '3');
  const libro = store.getState().libros.porGenero.Novela[0];
  const fechas = { fechaPrestamo: '2026-12-20', fechaDevolucion: '2027-01-03' };
  fetchMock.mockResolvedValueOnce({ ok: true, json: async () => ({
    usuario: { ...nuevo, prestamos: [{ id: 12, libro, ...fechas }] },
    libro: { ...libro, copiasDisponibles: 0, copiasPrestadas: 2, prestatarios: [...libro.prestatarios, { ...nuevo, ...fechas }] },
  }) });
  await userEvent.click(tarjeta.getByText('Registrar préstamo'));
  expect(await tarjeta.findByText('Sin copias disponibles')).toBeDisabled();
  expect(JSON.parse(fetchMock.mock.calls.at(-1)[1].body)).toEqual({ usuarioId: 3, isbn: libro.isbn });
  await userEvent.click(screen.getByRole('link', { name: /Usuarios/i }));
  expect(await screen.findByText(libro.titulo)).toBeInTheDocument();
});

test('valida nombre y correo en español sin depender del idioma del navegador', async () => {
  renderApp('/usuarios');
  const boton = await screen.findByRole('button', { name: 'Registrar usuario' });
  await userEvent.click(boton);
  expect(screen.getByRole('alert')).toHaveTextContent('Ingresa el nombre completo.');
  await userEvent.type(screen.getByLabelText('Nombre completo'), 'María');
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'correo');
  await userEvent.click(boton);
  expect(screen.getByRole('alert')).toHaveTextContent('Ingresa un correo electrónico válido.');
});

test('registra entregas y permite cancelar o confirmar la eliminación sin préstamos', async () => {
  const f = mockFetch();
  renderApp('/usuarios');
  const tarjeta = within((await screen.findByText('Ana Pérez')).closest('article'));
  expect(tarjeta.getByText('Eliminar usuario')).toBeDisabled();
  const [ana] = await (await f('/api/usuarios')).json();
  for (const [i, p] of ana.prestamos.entries()) {
    f.mockResolvedValueOnce({ ok: true, json: async () => ({
      usuario: { ...ana, prestamos: ana.prestamos.slice(i + 1) }, libro: p.libro,
    }) });
    await userEvent.click(tarjeta.getAllByText('Registrar entrega')[0]);
    expect(f).toHaveBeenLastCalledWith(`/api/prestamos/${p.id}`, { method: 'DELETE' });
    expect(tarjeta.queryByText(p.libro.titulo)).toBeNull();
  }
  await userEvent.click(tarjeta.getByText('Eliminar usuario'));
  await userEvent.click(tarjeta.getByText('Cancelar'));
  await userEvent.click(tarjeta.getByText('Eliminar usuario'));
  f.mockResolvedValueOnce({ ok: true, json: async () => ({ id: ana.id }) });
  await userEvent.click(tarjeta.getByText('Confirmar eliminación'));
  expect(f).toHaveBeenLastCalledWith('/api/usuarios/1', { method: 'DELETE' });
  expect(screen.queryByText('Ana Pérez')).toBeNull();
});
