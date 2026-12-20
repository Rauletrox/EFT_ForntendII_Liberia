import { registros } from './registros.js';
// ============================================================
// SERVIDOR MOCK: expone los mismos datos por REST y por GraphQL
// Ejecutar: npm run mock  -> http://localhost:4000
// ============================================================
import express from 'express';
import cors from 'cors';
import { createHandler } from 'graphql-http/lib/use/express';
import { buildSchema } from 'graphql';
import { generos, usuariosConPrestamos, librosPorGenero } from './data.js';

const app = express();
app.use(cors());
app.use('/api', registros);

// ---------------- REST ----------------
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/generos', (_req, res) => res.json(generos));
app.get('/api/usuarios', (_req, res) => res.json(usuariosConPrestamos()));
app.get('/api/usuarios/:id', (req, res) => {
  const u = usuariosConPrestamos().find((x) => x.id === Number(req.params.id));
  return u ? res.json(u) : res.status(404).json({ error: 'Usuario no encontrado' });
});

// ---------------- GraphQL ----------------
const schema = buildSchema(`
  type Prestatario { id: Int!, nombre: String!, email: String, fechaPrestamo: String!, fechaDevolucion: String! }
  type Libro {
    isbn: String!, titulo: String!, autor: String!, genero: String!,
    copiasTotales: Int!, copiasPrestadas: Int!, copiasDisponibles: Int!,
    prestatarios: [Prestatario!]!
  }
  type Query {
    generos: [String!]!
    libros(genero: String, limite: Int = 10): [Libro!]!
  }
`);
const rootValue = {
  generos: () => generos,
  libros: ({ genero, limite }) => librosPorGenero(genero, limite),
};
app.all('/graphql', createHandler({ schema, rootValue }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`📚 Mock backend en http://localhost:${PORT} (REST /api, GraphQL /graphql)`));
