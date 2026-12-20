import { formatearFecha, estadoPrestamo } from '../utils/formato.js';

export default function UsuarioCard({ usuario, hoy }) {
  const { nombre, email, telefono, prestamos } = usuario;
  return (
    <article className="tarjeta" data-cy="usuario-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg font-bold text-tinta-900">{nombre}</h3>
          <p className="text-sm text-gray-500">{email} · {telefono}</p>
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
                <th className="pr-2">Préstamo</th><th className="pr-2">Devolución</th><th>Estado</th>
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
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
