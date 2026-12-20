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
