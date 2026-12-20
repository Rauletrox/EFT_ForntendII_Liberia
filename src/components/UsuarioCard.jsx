import { useState } from 'react';
import { formatearFecha, estadoPrestamo } from '../utils/formato.js';

export default function UsuarioCard({ usuario, hoy, onEntregar, onEliminar }) {
  const { nombre, email, telefono, prestamos } = usuario;
  const [confirmar, setConfirmar] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function ejecutar(accion, texto) {
    setOcupado(true);
    setMensaje('');
    setError('');
    try {
      await accion();
      setMensaje(texto);
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
      setConfirmar(false);
    }
  }

  return (
    <article className="tarjeta" data-cy="usuario-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg font-bold text-tinta-900">{nombre}</h3>
          <p className="text-sm text-gray-500 break-all">{email}{telefono && ' · ' + telefono}</p>
        </div>
        <span className="chip bg-tinta-100 text-tinta-700">{prestamos.length} préstamo(s)</span>
      </div>

      {prestamos.length === 0 ? (
        <p className="mt-4 text-sm italic text-gray-500">Sin libros en préstamo.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-tinta-500 border-b">
                <th className="py-1 pr-2">Título</th><th className="pr-2">Autor</th><th className="pr-2">ISBN</th>
                <th className="pr-2">Préstamo</th><th className="pr-2">Devolución</th><th>Estado</th><th className="text-right">Entrega</th>
              </tr>
            </thead>
            <tbody>
              {prestamos.map((p) => {
                const estado = estadoPrestamo(p.fechaDevolucion, hoy);
                return (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2 pr-2 font-medium">{p.libro.titulo}</td>
                    <td className="pr-2">{p.libro.autor}</td>
                    <td className="pr-2 font-mono text-xs">{p.libro.isbn}</td>
                    <td className="pr-2">{formatearFecha(p.fechaPrestamo)}</td>
                    <td className="pr-2">{formatearFecha(p.fechaDevolucion)}</td>
                    <td>
                      <span className={`chip ${estado === 'vencido' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {estado}
                      </span>
                    </td>
                    <td className="pl-2 text-right">
                      <button className="accion whitespace-nowrap" disabled={ocupado}
                        onClick={() => ejecutar(() => onEntregar(p.id), `Entrega registrada: ${p.libro.titulo}.`)}>
                        Registrar entrega
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {mensaje && <p role="status" className="mt-3 text-sm text-green-700">{mensaje}</p>}
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      <div className="mt-4 border-t pt-3 flex flex-wrap items-center justify-end gap-3 text-sm">
        {confirmar ? (
          <>
            <p>¿Eliminar a {nombre}? Esta acción no se puede deshacer.</p>
            <button disabled={ocupado} onClick={() => setConfirmar(false)}>Cancelar</button>
            <button className="rounded-lg bg-red-700 text-white px-3 py-2" disabled={ocupado}
              onClick={() => ejecutar(onEliminar, '')}>Confirmar eliminación</button>
          </>
        ) : (
          <>
            {prestamos.length > 0 && <span className="text-gray-500">Para eliminar al usuario, registra todas las entregas.</span>}
            <button className="text-red-700 font-semibold disabled:text-gray-400" disabled={ocupado || prestamos.length > 0}
              onClick={() => setConfirmar(true)}>Eliminar usuario</button>
          </>
        )}
      </div>
    </article>
  );
}
