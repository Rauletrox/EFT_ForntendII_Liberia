import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <div className="text-center py-16">
      <p className="font-serif text-5xl text-tinta-700">404</p>
      <p className="mt-2 text-gray-600">Esta página se fue de préstamo y no volvió.</p>
      <Link to="/usuarios" className="inline-block mt-4 text-acento-500 font-semibold underline">Volver al inicio</Link>
    </div>
  );
}
