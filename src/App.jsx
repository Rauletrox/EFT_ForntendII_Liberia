import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header.jsx';
import UsuariosView from './components/UsuariosView.jsx';
import LibrosView from './components/LibrosView.jsx';
import NoEncontrado from './components/NoEncontrado.jsx';

export default function App({ hoy = new Date() }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        <Routes>
          {/* Sin login: la raíz redirige directo a la página principal */}
          <Route path="/" element={<Navigate to="/usuarios" replace />} />
          <Route path="/usuarios" element={<UsuariosView hoy={hoy} />} />
          <Route path="/libros" element={<LibrosView />} />
          <Route path="/libros/:genero" element={<LibrosView />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <footer className="text-center text-xs text-gray-500 py-4">
        © 2026 Biblioteca Lecturas para Todos · Datos de demostración (backend mock)
      </footer>
    </div>
  );
}
