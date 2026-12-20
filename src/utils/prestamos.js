export const MAX_PRESTAMOS = 10;

export function impedimento(usuario, libro) {
  if (libro.prestatarios.some((p) => p.id === usuario.id)) return erroresPrestamo.repetido;
  if (usuario.prestamos.length >= MAX_PRESTAMOS) return erroresPrestamo.limite;
  if (libro.copiasDisponibles <= 0) return erroresPrestamo.agotado;
  return '';
}

export const erroresPrestamo = {
  repetido: 'Ya tiene una copia',
  limite: `Alcanzó el límite de ${MAX_PRESTAMOS} préstamos`,
  agotado: 'Sin copias disponibles',
  inexistente: 'Usuario o libro inexistente.',
};
