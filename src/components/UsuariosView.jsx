import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cargarUsuarios, setBusqueda, selectUsuariosFiltrados } from '../store/usuariosSlice.js';
import UsuarioCard from './UsuarioCard.jsx';
import { Cargando, MensajeError } from './Estado.jsx';

export default function UsuariosView({ hoy }) {
  const dispatch = useDispatch();
  const { lista, estado, error, busqueda } = useSelector((s) => s.usuarios);
  const filtrados = useSelector(selectUsuariosFiltrados);

  useEffect(() => {
    if (estado === 'inicial') dispatch(cargarUsuarios()); // solo la primera vez
  }, [estado, dispatch]);

  if (estado === 'inicial' || estado === 'cargando') return <Cargando texto="Cargando usuarios…" />;
  if (estado === 'error') return <MensajeError mensaje={error} />;

  const totalPrestamos = lista.reduce((acc, u) => acc + u.prestamos.length, 0);

  return (
    <section>
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5">
        <div>
          <h2 className="font-serif text-2xl font-bold text-tinta-900">Usuarios y libros prestados</h2>
          <p className="text-sm text-gray-600">{lista.length} usuarios · {totalPrestamos} préstamos vigentes</p>
        </div>
        <input
          type="search"
          placeholder="Buscar usuario por nombre…"
          aria-label="Buscar usuario"
          data-cy="buscar-usuario"
          value={busqueda}
          onChange={(e) => dispatch(setBusqueda(e.target.value))}
          className="rounded-full border border-tinta-100 px-4 py-2 w-full md:w-72 focus:outline-none focus:ring-2 focus:ring-acento-400"
        />
      </div>
      {filtrados.length === 0 ? (
        <p className="text-gray-500">No hay usuarios que coincidan con “{busqueda}”.</p>
      ) : (
        <div className="grid gap-4">
          {filtrados.map((u) => <UsuarioCard key={u.id} usuario={u} hoy={hoy} />)}
        </div>
      )}
    </section>
  );
}
