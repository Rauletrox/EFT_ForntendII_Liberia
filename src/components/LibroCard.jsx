import { useState } from 'react';
import RegistroPrestamo from './RegistroPrestamo.jsx';
import { formatearFecha, porcentajeOcupacion } from '../utils/formato.js';

export default function LibroCard({ libro }) {
  const { titulo, autor, isbn, copiasTotales, copiasPrestadas, copiasDisponibles, prestatarios } = libro;
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const ocupacion = porcentajeOcupacion(copiasPrestadas, copiasTotales);
  return (
    <article className="tarjeta flex flex-col" data-cy="libro-card">
      <h3 className="font-serif text-lg font-bold text-tinta-900">{titulo}</h3>
      <p className="text-sm text-gray-600">{autor}</p>
      <p className="text-xs font-mono text-gray-400 mt-1">ISBN {isbn}</p>

      <div className="flex gap-2 mt-3">
        <span className="chip bg-acento-400/20 text-acento-500" data-cy="prestadas">Prestadas: {copiasPrestadas}</span>
        <span className={`chip ${copiasDisponibles > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`} data-cy="disponibles">
          Disponibles: {copiasDisponibles}
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-tinta-50" aria-label={`Ocupación ${ocupacion}%`}>
        <div className="h-2 rounded-full bg-acento-400" style={{ width: `${ocupacion}%` }} />
      </div>

      <div className="mt-3 text-sm">
        {prestatarios.length === 0 ? (
          <p className="italic text-gray-500">Ninguna copia prestada actualmente.</p>
        ) : (
          <>
            <p className="font-semibold text-tinta-700">Lo tienen:</p>
            <ul className="mt-1 space-y-1">
              {prestatarios.map((u, i) => (
                <li key={`${u.id}-${i}`} className="text-gray-700">
                  {u.nombre} <span className="text-gray-400">({formatearFecha(u.fechaPrestamo)} → {formatearFecha(u.fechaDevolucion)})</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="mt-auto pt-4">
        {mensaje && <p role="status" className="text-sm mb-2 text-green-700">{mensaje}</p>}
        {abierto ? (
          <RegistroPrestamo libro={libro} cerrar={(texto) => { setAbierto(false); setMensaje(texto); }} />
        ) : (
          <button className="accion w-full" disabled={copiasDisponibles <= 0}
            onClick={() => { setMensaje(''); setAbierto(true); }}>
            {copiasDisponibles > 0 ? 'Solicitar préstamo' : 'Sin copias disponibles'}
          </button>
        )}
      </div>
    </article>
  );
}
