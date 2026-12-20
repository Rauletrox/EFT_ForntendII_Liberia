// ============================================================
// DATOS MOCK — simulan una base de datos (todo es ficticio)
// ============================================================
export const generos = ['Novela', 'Ciencia Ficción', 'Fantasía', 'Misterio', 'Historia'];

const L = (isbn, titulo, autor, genero, copiasTotales) => ({ isbn, titulo, autor, genero, copiasTotales });

export const libros = [
  // Novela (12 libros -> sirve para demostrar el límite de 10 por género)
  L('978-84-376-0494-7', 'Cien años de soledad', 'Gabriel García Márquez', 'Novela', 4),
  L('978-84-204-1259-1', 'La casa de los espíritus', 'Isabel Allende', 'Novela', 3),
  L('978-84-339-7356-9', 'Rayuela', 'Julio Cortázar', 'Novela', 2),
  L('978-84-663-3376-0', 'El túnel', 'Ernesto Sabato', 'Novela', 2),
  L('978-84-206-5100-6', 'Pedro Páramo', 'Juan Rulfo', 'Novela', 3),
  L('978-84-9759-238-5', 'La ciudad y los perros', 'Mario Vargas Llosa', 'Novela', 2),
  L('978-84-233-4277-7', 'Los detectives salvajes', 'Roberto Bolaño', 'Novela', 2),
  L('978-84-450-7179-3', 'Crónica de una muerte anunciada', 'Gabriel García Márquez', 'Novela', 3),
  L('978-84-322-1714-5', 'Ficciones', 'Jorge Luis Borges', 'Novela', 2),
  L('978-84-9838-062-2', 'Hijo de ladrón', 'Manuel Rojas', 'Novela', 2),
  L('978-84-206-3376-7', 'Martín Rivas', 'Alberto Blest Gana', 'Novela', 1),
  L('978-84-9759-111-1', 'El obsceno pájaro de la noche', 'José Donoso', 'Novela', 1),
  // Ciencia Ficción
  L('978-84-450-7000-0', 'Fundación', 'Isaac Asimov', 'Ciencia Ficción', 3),
  L('978-84-9759-300-9', 'Dune', 'Frank Herbert', 'Ciencia Ficción', 2),
  L('978-84-450-7710-8', 'Fahrenheit 451', 'Ray Bradbury', 'Ciencia Ficción', 2),
  L('978-84-9908-111-3', 'Neuromante', 'William Gibson', 'Ciencia Ficción', 1),
  // Fantasía
  L('978-84-450-7372-8', 'El Hobbit', 'J. R. R. Tolkien', 'Fantasía', 3),
  L('978-84-9838-500-9', 'Un mago de Terramar', 'Ursula K. Le Guin', 'Fantasía', 2),
  L('978-84-204-8273-0', 'La historia interminable', 'Michael Ende', 'Fantasía', 2),
  // Misterio
  L('978-84-9759-450-1', 'Diez negritos', 'Agatha Christie', 'Misterio', 2),
  L('978-84-206-3311-8', 'El sabueso de los Baskerville', 'Arthur Conan Doyle', 'Misterio', 2),
  L('978-84-233-3901-2', 'El nombre de la rosa', 'Umberto Eco', 'Misterio', 1),
  // Historia
  L('978-84-9992-622-9', 'Sapiens', 'Yuval Noah Harari', 'Historia', 3),
  L('978-84-8432-111-4', 'Las venas abiertas de América Latina', 'Eduardo Galeano', 'Historia', 2),
];

export const usuarios = [
  { id: 1, nombre: 'Camila Rojas', email: 'camila.rojas@correo.cl', telefono: '+56 9 1111 2222' },
  { id: 2, nombre: 'Matías González', email: 'matias.gonzalez@correo.cl', telefono: '+56 9 3333 4444' },
  { id: 3, nombre: 'Valentina Muñoz', email: 'valentina.munoz@correo.cl', telefono: '+56 9 5555 6666' },
  { id: 4, nombre: 'Benjamín Soto', email: 'benjamin.soto@correo.cl', telefono: '+56 9 7777 8888' },
  { id: 5, nombre: 'Javiera Contreras', email: 'javiera.contreras@correo.cl', telefono: '+56 9 9999 0000' },
  { id: 6, nombre: 'Tomás Fuentes', email: 'tomas.fuentes@correo.cl', telefono: '+56 9 1212 3434' },
];

// Préstamos vigentes: quién tiene qué libro, cuándo lo pidió y cuándo debe devolverlo
export const prestamos = [
  { id: 1, usuarioId: 1, isbn: '978-84-376-0494-7', fechaPrestamo: '2026-12-01', fechaDevolucion: '2026-12-15' },
  { id: 2, usuarioId: 1, isbn: '978-84-450-7000-0', fechaPrestamo: '2026-12-10', fechaDevolucion: '2026-12-24' },
  { id: 3, usuarioId: 2, isbn: '978-84-376-0494-7', fechaPrestamo: '2026-12-05', fechaDevolucion: '2026-12-19' },
  { id: 4, usuarioId: 2, isbn: '978-84-450-7372-8', fechaPrestamo: '2026-12-12', fechaDevolucion: '2026-12-26' },
  { id: 5, usuarioId: 3, isbn: '978-84-339-7356-9', fechaPrestamo: '2026-11-28', fechaDevolucion: '2026-12-12' },
  { id: 6, usuarioId: 3, isbn: '978-84-206-5100-6', fechaPrestamo: '2026-12-14', fechaDevolucion: '2026-12-28' },
  { id: 7, usuarioId: 4, isbn: '978-84-9759-450-1', fechaPrestamo: '2026-12-08', fechaDevolucion: '2026-12-22' },
  { id: 8, usuarioId: 4, isbn: '978-84-9992-622-9', fechaPrestamo: '2026-12-15', fechaDevolucion: '2026-12-29' },
  { id: 9, usuarioId: 5, isbn: '978-84-9908-111-3', fechaPrestamo: '2026-12-11', fechaDevolucion: '2026-12-25' },
  { id: 10, usuarioId: 5, isbn: '978-84-233-3901-2', fechaPrestamo: '2026-12-02', fechaDevolucion: '2026-12-16' },
];
// Nota: Tomás Fuentes (id 6) no tiene préstamos -> permite probar el caso "sin préstamos".

// ---------- Funciones de consulta (la "lógica de negocio" del mock) ----------
export const buscarLibro = (isbn) => libros.find((l) => l.isbn === isbn);
export const buscarUsuario = (id) => usuarios.find((u) => u.id === id);

export function usuariosConPrestamos() {
  return usuarios.map((u) => ({
    ...u,
    prestamos: prestamos
      .filter((p) => p.usuarioId === u.id)
      .map((p) => ({ id: p.id, fechaPrestamo: p.fechaPrestamo, fechaDevolucion: p.fechaDevolucion, libro: buscarLibro(p.isbn) })),
  }));
}

export function librosPorGenero(genero, limite = 10) {
  const max = Math.min(limite, 10); // regla de negocio: nunca más de 10 por género
  return libros
    .filter((l) => !genero || l.genero === genero)
    .slice(0, genero ? max : undefined)
    .map((l) => {
      const activos = prestamos.filter((p) => p.isbn === l.isbn);
      return {
        ...l,
        copiasPrestadas: activos.length,
        copiasDisponibles: l.copiasTotales - activos.length,
        prestatarios: activos.map((p) => ({ ...buscarUsuario(p.usuarioId), fechaPrestamo: p.fechaPrestamo, fechaDevolucion: p.fechaDevolucion })),
      };
    });
}
