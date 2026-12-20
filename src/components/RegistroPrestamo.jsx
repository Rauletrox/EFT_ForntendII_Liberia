import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { cargarUsuarios } from '../store/usuariosSlice.js';
import { registrarPrestamo } from '../store/registros.js';
import { impedimento, MAX_PRESTAMOS } from '../utils/prestamos.js';

export default function RegistroPrestamo({ libro, cerrar }) {
  const dispatch = useDispatch();
  const { lista, estado, error } = useSelector((s) => s.usuarios);
  const [id, setId] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [fallo, setFallo] = useState('');
  const usuario = lista.find((u) => u.id === Number(id));

  useEffect(() => {
    if (estado === 'inicial') dispatch(cargarUsuarios());
  }, [estado, dispatch]);

  async function enviar(event) {
    event.preventDefault();
    if (!usuario || impedimento(usuario, libro) || guardando) return;
    setGuardando(true);
    setFallo('');
    try {
      await dispatch(registrarPrestamo({ usuarioId: usuario.id, isbn: libro.isbn })).unwrap();
      cerrar(`Préstamo registrado para ${usuario.nombre}.`);
    } catch (e) {
      setFallo(e.message);
      setGuardando(false);
    }
  }

  return (
    <form noValidate onSubmit={enviar} className="space-y-2 text-sm border-t pt-3">
      {estado === 'error' ? <p role="alert">{error}</p> : estado !== 'listo' ? <p>Cargando usuarios…</p> : (
        <label className="block">Usuario solicitante
          <select className="campo" required value={id} disabled={guardando} onChange={(e) => { setId(e.target.value); setFallo(''); }}>
            <option value="">Selecciona un usuario</option>
            {lista.map((u) => {
              const motivo = impedimento(u, libro);
              return <option key={u.id} value={u.id} disabled={!!motivo}>
                {u.nombre} ({u.email}) · {motivo || `${u.prestamos.length}/${MAX_PRESTAMOS}`}
              </option>;
            })}
          </select>
        </label>
      )}
      <p>Plazo de 14 días · <Link className="underline" to="/usuarios">Registrar usuario</Link></p>
      {fallo && <p role="alert" className="text-red-700">{fallo}</p>}
      <button className="accion w-full" disabled={guardando || !usuario || !!impedimento(usuario, libro)}>
        {guardando ? 'Guardando…' : 'Registrar préstamo'}
      </button>
      <button type="button" className="w-full py-1" disabled={guardando} onClick={() => cerrar('')}>Cancelar</button>
    </form>
  );
}
