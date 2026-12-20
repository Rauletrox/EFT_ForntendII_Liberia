import { Router, json } from 'express';
import { usuarios, prestamos, usuariosConPrestamos, librosPorGenero } from './data.js';
import { correoRepetido, erroresGestion, validarUsuario } from '../src/utils/usuarios.js';
import { impedimento, erroresPrestamo } from '../src/utils/prestamos.js';

export const registros = Router();
let siguienteUsuario = Math.max(0, ...usuarios.map((u) => u.id)) + 1;
let siguientePrestamo = Math.max(0, ...prestamos.map((p) => p.id)) + 1;

const limpiar = (valor) => typeof valor === 'string' ? valor.trim() : '';

registros.post('/usuarios', json(), (req, res) => {
  const nombre = limpiar(req.body.nombre);
  const email = limpiar(req.body.email).toLowerCase();
  const telefono = limpiar(req.body.telefono);
  const error = validarUsuario({ nombre, email });
  if (error) return res.status(400).json({ error });
  if (usuarios.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: correoRepetido });
  }
  const usuario = { id: siguienteUsuario++, nombre, email, telefono };
  usuarios.push(usuario);
  res.status(201).json({ ...usuario, prestamos: [] });
});

registros.post('/prestamos', json(), (req, res) => {
  const { usuarioId, isbn } = req.body;
  const usuario = usuariosConPrestamos().find((u) => u.id === usuarioId);
  const libro = librosPorGenero().find((l) => l.isbn === isbn);
  if (!usuario || !libro) return res.status(404).json({ error: erroresPrestamo.inexistente });
  const error = impedimento(usuario, libro);
  if (error) return res.status(409).json({ error });

  const fecha = new Date();
  const fechaPrestamo = fecha.toLocaleDateString('sv-SE');
  fecha.setDate(fecha.getDate() + 14);
  const fechaDevolucion = fecha.toLocaleDateString('sv-SE');
  prestamos.push({ id: siguientePrestamo++, usuarioId, isbn, fechaPrestamo, fechaDevolucion });
  res.status(201).json(estadoPrestamo(usuarioId, isbn));
});

function estadoPrestamo(usuarioId, isbn) {
  return {
    usuario: usuariosConPrestamos().find((u) => u.id === usuarioId),
    libro: librosPorGenero().find((l) => l.isbn === isbn),
  };
}

registros.delete('/prestamos/:id', (req, res) => {
  const indice = prestamos.findIndex((p) => p.id === Number(req.params.id));
  if (indice < 0) return res.status(404).json({ error: erroresGestion.prestamo });
  const [{ usuarioId, isbn }] = prestamos.splice(indice, 1);
  res.json(estadoPrestamo(usuarioId, isbn));
});

registros.delete('/usuarios/:id', (req, res) => {
  const id = Number(req.params.id);
  const indice = usuarios.findIndex((u) => u.id === id);
  if (indice < 0) return res.status(404).json({ error: erroresGestion.usuario });
  if (prestamos.some((p) => p.usuarioId === id)) {
    return res.status(409).json({ error: erroresGestion.pendiente });
  }
  usuarios.splice(indice, 1);
  res.json({ id });
});
