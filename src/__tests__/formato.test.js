import { formatearFecha, estadoPrestamo, porcentajeOcupacion } from '../utils/formato.js';

describe('utils/formato', () => {
  test('formatearFecha convierte ISO a dd-mm-aaaa', () => {
    expect(formatearFecha('2026-12-01')).toBe('01-12-2026');
    expect(formatearFecha(null)).toBe('—');
  });
  test('estadoPrestamo distingue vencido y vigente', () => {
    const hoy = new Date('2026-12-19T12:00:00');
    expect(estadoPrestamo('2026-12-10', hoy)).toBe('vencido');
    expect(estadoPrestamo('2026-12-19', hoy)).toBe('vigente');
    expect(estadoPrestamo('2099-01-01')).toBe('vigente');
  });
  test('porcentajeOcupacion', () => {
    expect(porcentajeOcupacion(1, 4)).toBe(25);
    expect(porcentajeOcupacion(0, 0)).toBe(0);
  });
});
