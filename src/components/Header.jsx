import { NavLink } from 'react-router-dom';

const RUTAS = [
  { to: '/usuarios', id: 'usuarios', label: '👥 Usuarios y préstamos' },
  { to: '/libros', id: 'libros', label: '📚 Libros por género' },
];

export default function Header() {
  return (
    <header className="bg-tinta-700 text-papel">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Logo Lecturas para Todos" className="h-11 w-11" />
          <div>
            <h1 className="font-serif text-2xl font-bold">Lecturas para Todos</h1>
            <p className="text-sm text-tinta-100">Sistema de consulta de préstamos</p>
          </div>
        </div>
        <nav aria-label="Secciones" className="flex flex-wrap gap-2">
          {RUTAS.map((r) => (
            <NavLink
              key={r.id}
              to={r.to}
              data-cy={`tab-${r.id}`}
              className={({ isActive }) =>
                `px-4 py-2 rounded-full text-sm font-semibold transition ${
                  isActive ? 'bg-acento-400 text-tinta-900' : 'bg-tinta-500/40 hover:bg-tinta-500'
                }`
              }
            >
              {r.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
