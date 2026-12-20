import { validarUsuario } from '../utils/usuarios.js';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { registrarUsuario } from '../store/registros.js';

export default function RegistroUsuario() {
  const dispatch = useDispatch();
  const [guardando, guardar] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  async function enviar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const datos = Object.fromEntries(new FormData(form));
    const problema = validarUsuario(datos);
    setMensaje('');
    if (problema) return setError(problema);
    guardar(true);
    setError('');
    try {
      const usuario = await dispatch(registrarUsuario(datos)).unwrap();
      form.reset();
      setMensaje(`Usuario registrado: ${usuario.nombre}.`);
    } catch (e) {
      setError(e.message);
    } finally {
      guardar(false);
    }
  }

  return (
    <div className="tarjeta mb-5">
      <form noValidate onSubmit={enviar} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end">
        <label>Nombre completo<input className="campo" name="nombre" autoComplete="name" required /></label>
        <label>Correo electrónico<input className="campo" name="email" type="email" autoComplete="email" required /></label>
        <label>Teléfono (opcional)<input className="campo" name="telefono" type="tel" autoComplete="tel" /></label>
        <button className="accion" disabled={guardando}>{guardando ? 'Guardando…' : 'Registrar usuario'}</button>
      </form>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
      {mensaje && <p role="status" className="mt-2 text-green-700">{mensaje}</p>}
    </div>
  );
}
