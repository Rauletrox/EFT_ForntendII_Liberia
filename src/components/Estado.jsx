export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div role="status" className="flex items-center gap-3 text-tinta-500 py-10 justify-center">
      <span className="h-5 w-5 rounded-full border-2 border-acento-400 border-t-transparent animate-spin" />
      {texto}
    </div>
  );
}

export function MensajeError({ mensaje }) {
  return (
    <div role="alert" className="rounded-xl bg-red-50 border border-red-200 text-red-700 p-4">
      ⚠️ No pudimos cargar la información: {mensaje}
    </div>
  );
}
