export default function FiltroGenero({ generos, seleccionado, onSeleccionar }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por género">
      {generos.map((g) => (
        <button
          key={g}
          data-cy="genero-btn"
          aria-pressed={seleccionado === g}
          onClick={() => onSeleccionar(g)}
          className={`chip text-sm px-4 py-2 border transition ${
            seleccionado === g ? 'bg-tinta-700 text-papel border-tinta-700' : 'bg-white text-tinta-700 border-tinta-100 hover:border-tinta-500'
          }`}
        >
          {g}
        </button>
      ))}
    </div>
  );
}
