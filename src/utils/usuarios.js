export const correoRepetido = 'El correo ya está registrado.';

export function validarUsuario({ nombre, email }) {
  if (!nombre.trim()) return 'Ingresa el nombre completo.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Ingresa un correo electrónico válido.';
  return '';
}

export const erroresGestion = {
  pendiente: 'Devuelve todos los libros antes de eliminar al usuario.',
  usuario: 'El usuario ya no está registrado.',
  prestamo: 'El préstamo ya no está activo.',
};
