import RegistroUsuario from './RegistroUsuario.jsx';
import { registrarEntrega, eliminarUsuario } from '../store/registros.js';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cargarUsuarios, setBusqueda, selectUsuariosFiltrados } from '../store/usuariosSlice.js';
import UsuarioCard from './UsuarioCard.jsx';
import { Cargando, MensajeError } from './Estado.jsx';

export default function UsuariosView({ hoy }) {
  const dispatch = useDispatch();
  const { lista, estado, error, busqueda } = useSelector((s) => s.usuarios);
  const [aviso, setAviso] = useState('');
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
      <RegistroUsuario />
      {aviso && <p role="status" className="mb-3 text-green-700">{aviso}</p>}
      {lista.length === 0 ? (
        <p>No hay usuarios registrados.</p>
      ) : filtrados.length === 0 ? (
        <p className="text-gray-500">No hay usuarios que coincidan con “{busqueda}”.</p>
      ) : (
        <div className="grid gap-4">
          {filtrados.map((u) => (
            <UsuarioCard key={u.id} usuario={u} hoy={hoy}
              onEntregar={(id) => dispatch(registrarEntrega(id)).unwrap()}
              onEliminar={async () => {
                await dispatch(eliminarUsuario(u.id)).unwrap();
                setAviso(`Se eliminó a ${u.nombre}.`);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
