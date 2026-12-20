import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { cargarGeneros, cargarLibros } from '../store/librosSlice.js';
import FiltroGenero from './FiltroGenero.jsx';
import LibroCard from './LibroCard.jsx';
import { Cargando, MensajeError } from './Estado.jsx';

function ListadoLibros({ genero }) {
  const dispatch = useDispatch();
  const { porGenero, estadoLibros, errorLibros } = useSelector((s) => s.libros);
  const datos = porGenero[genero];

  useEffect(() => {
    if (!datos) dispatch(cargarLibros(genero)); // usa la caché del store si ya existe
  }, [genero, datos, dispatch]);

  if (estadoLibros === 'error' && !datos) return <MensajeError mensaje={errorLibros} />;
  if (!datos) return <Cargando texto={`Cargando libros de ${genero}…`} />;
  if (datos.length === 0) return <p className="text-gray-500">No hay libros en este género.</p>;
  return (
    <>
      <p className="text-sm text-gray-600 mb-3" data-cy="contador-libros">
        Mostrando {datos.length} libro(s) de {genero} (máximo 10)
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {datos.map((l) => <LibroCard key={l.isbn} libro={l} />)}
      </div>
    </>
  );
}

export default function LibrosView() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { genero } = useParams(); // el género vive en la URL: /libros/Fantasía
  const { generos, estadoGeneros, errorGeneros } = useSelector((s) => s.libros);

  useEffect(() => {
    if (estadoGeneros === 'inicial') dispatch(cargarGeneros());
  }, [estadoGeneros, dispatch]);

  if (estadoGeneros === 'error') return <MensajeError mensaje={errorGeneros} />;
  if (estadoGeneros !== 'listo') return <Cargando texto="Cargando géneros…" />;
  const actual = genero ?? generos[0];

  return (
    <section>
      <h2 className="font-serif text-2xl font-bold text-tinta-900 mb-1">Libros disponibles por género</h2>
      <p className="text-sm text-gray-600 mb-4">Selecciona un género literario para ver copias y préstamos.</p>
      <FiltroGenero generos={generos} seleccionado={actual} onSeleccionar={(g) => navigate(`/libros/${encodeURIComponent(g)}`)} />
      <div className="mt-6"><ListadoLibros genero={actual} /></div>
    </section>
  );
}
