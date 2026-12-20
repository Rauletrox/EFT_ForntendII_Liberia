// Utilidades puras (sin React): fáciles de probar con Jest

/** Convierte '2026-12-01' en '01-12-2026' (formato chileno). */
export function formatearFecha(iso) {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return `${d}-${m}-${a}`;
}

/** Indica si un préstamo está vencido respecto a una fecha de referencia. */
export function estadoPrestamo(fechaDevolucion, hoy = new Date()) {
  const limite = new Date(`${fechaDevolucion}T23:59:59`);
  return limite < hoy ? 'vencido' : 'vigente';
}

/** Porcentaje de copias prestadas (0–100), redondeado. */
export function porcentajeOcupacion(prestadas, totales) {
  if (!totales) return 0;
  return Math.round((prestadas / totales) * 100);
}
