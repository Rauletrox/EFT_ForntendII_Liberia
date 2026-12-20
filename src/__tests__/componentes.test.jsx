import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import UsuarioCard from '../components/UsuarioCard.jsx';
import LibroCard from '../components/LibroCard.jsx';
import FiltroGenero from '../components/FiltroGenero.jsx';
import Header from '../components/Header.jsx';
import { usuariosMock, crearLibros } from './mocks.js';

const hoy = new Date('2026-12-19T12:00:00');

test('UsuarioCard muestra datos del usuario, libros y estado', () => {
  render(<UsuarioCard usuario={usuariosMock[0]} hoy={hoy} />);
  expect(screen.getByText('Ana Pérez')).toBeInTheDocument();
  expect(screen.getByText('Rayuela')).toBeInTheDocument();
  expect(screen.getByText('111')).toBeInTheDocument();
  expect(screen.getByText('01-12-2026')).toBeInTheDocument();
  expect(screen.getByText('vencido')).toBeInTheDocument();
  expect(screen.getByText('vigente')).toBeInTheDocument();
});

test('UsuarioCard sin préstamos', () => {
  render(<UsuarioCard usuario={usuariosMock[1]} hoy={hoy} />);
  expect(screen.getByText('Sin libros en préstamo.')).toBeInTheDocument();
});

test('LibroCard muestra copias y prestatarios', () => {
  const [conPrestamo, sinPrestamo] = crearLibros('Novela', 2);
  const { rerender } = render(<LibroCard libro={conPrestamo} />);
  expect(screen.getByText('Prestadas: 1')).toBeInTheDocument();
  expect(screen.getByText('Disponibles: 1')).toBeInTheDocument();
  expect(screen.getByText(/Ana Pérez/)).toBeInTheDocument();
  rerender(<LibroCard libro={{ ...sinPrestamo, copiasDisponibles: 0 }} />);
  expect(screen.getByText('Ninguna copia prestada actualmente.')).toBeInTheDocument();
  expect(screen.getByText('Disponibles: 0')).toHaveClass('bg-red-100');
});

test('FiltroGenero notifica el género elegido', async () => {
  const onSel = jest.fn();
  render(<FiltroGenero generos={['Novela', 'Misterio']} seleccionado="Novela" onSeleccionar={onSel} />);
  expect(screen.getByRole('button', { name: 'Novela' })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(screen.getByRole('button', { name: 'Misterio' }));
  expect(onSel).toHaveBeenCalledWith('Misterio');
});

test('Header marca la ruta activa', () => {
  render(<MemoryRouter initialEntries={['/libros']}><Header /></MemoryRouter>);
  expect(screen.getByRole('link', { name: /Libros por género/ })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: /Usuarios/ })).not.toHaveAttribute('aria-current');
});
