import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { registros } from './registros.js';
import { librosPorGenero } from './data.js';

test('registro, duplicados, límite global y disponibilidad', async (t) => {
  const server = express().use('/api', registros).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  async function post(ruta, datos, esperado) {
    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/${ruta}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos),
    });
    const body = await res.json();
    assert.equal(res.status, esperado, JSON.stringify(body));
    return body;
  }
  const datos = { nombre: 'María', email: 'maria@test.cl' };
  const { id } = await post('usuarios', datos, 201);
  await post('usuarios', { ...datos, email: 'MARIA@test.cl' }, 409);
  const disponibles = librosPorGenero().filter((l) => l.copiasDisponibles > 0);
  const ultimo = disponibles.find((l) => l.copiasDisponibles === 1);
  const otros = disponibles.filter((l) => l !== ultimo);
  const prestar = (libro, estado, usuarioId = id) => post('prestamos', { usuarioId, isbn: libro.isbn }, estado);
  const resultado = await prestar(otros[0], 201);
  assert.equal(resultado.libro.copiasDisponibles, otros[0].copiasDisponibles - 1);
  assert.match((await prestar(otros[0], 409)).error, /copia/);
  await prestar(ultimo, 201);
  assert.match((await prestar(ultimo, 409, 6)).error, /Sin copias/);
  for (const libro of otros.slice(-8)) await prestar(libro, 201);
  assert.match((await prestar(otros[1], 409)).error, /10 préstamos/);
});

test('la entrega libera la copia y solo se eliminan usuarios sin préstamos', async (t) => {
  const server = express().use('/api', registros).listen(0, '127.0.0.1');
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/api`;
  const borrar = (ruta) => fetch(url + ruta, { method: 'DELETE' });
  const libro = librosPorGenero().find((l) => l.prestatarios.some((u) => u.id === 1));
  assert.equal((await borrar('/usuarios/1')).status, 409);
  const entrega = await (await borrar('/prestamos/1')).json();
  assert.equal(entrega.libro.copiasDisponibles, libro.copiasDisponibles + 1);
  assert.equal(entrega.usuario.prestamos.length, 1);
  assert.equal((await borrar('/prestamos/1')).status, 404);
  assert.equal((await borrar('/prestamos/2')).status, 200);
  assert.equal((await borrar('/usuarios/1')).status, 200);
  assert.equal((await borrar('/usuarios/1')).status, 404);
});
