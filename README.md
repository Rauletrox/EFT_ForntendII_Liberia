# 📚 Lecturas para Todos — Sistema de consulta de préstamos

Proyecto de Evaluación Final Transversal (Frontend 2). 
Aplicación **React + React Router + Redux Toolkit + Tailwind CSS** la cual que consume un **backend mock** vía **REST** y **GraphQL**, con pruebas **Jest + React Testing Library** (unitarias) y **Cypress** (end-to-end).

## Funcionalidades
| Requisito | Dónde se cumple |
|---|---|
| Ver usuarios con sus libros prestados (título, autor, ISBN, fecha préstamo y devolución) | Pestaña **Usuarios y préstamos** → datos vía **REST** `GET /api/usuarios` |
| Filtrar libros por género (máx. 10 por género) con copias prestadas/disponibles y usuarios que los tienen | Pestaña **Libros por género** → datos vía **GraphQL** `query libros(genero, limite)` |
| Navegación con **React Router** | Rutas `/usuarios`, `/libros`, `/libros/:genero` y página 404; `/` redirige a `/usuarios` |
| Estado global con **React Redux** | `src/store/`: slices `usuarios` y `libros` con thunks asíncronos, selector de búsqueda y caché de libros por género |
| Sin login | La app abre directo en la página principal |
| Solo lectura | No hay operaciones de creación, edición ni eliminación |

## Estructura
```
mock-server/      Backend mock (Express): datos ficticios + REST (/api) + GraphQL (/graphql)
src/
  services/api.js Capa de comunicación REST y GraphQL
  store/          Redux Toolkit: store, usuariosSlice, librosSlice
  test-utils/     Render de pruebas con Provider + MemoryRouter
  utils/          Funciones puras (formato de fechas, estado, % ocupación)
  components/     Header, UsuariosView, UsuarioCard, LibrosView, LibroCard, FiltroGenero, Estado
  __tests__/      Pruebas unitarias Jest + RTL (fetch mockeado)
cypress/e2e/      Pruebas end-to-end
```

## Instalación y ejecución
Requiere Node.js 18.
```bash
npm install
npm run dev:all        # levanta backend mock (:4000) + frontend (:5173)
```
Abrir http://localhost:5173

## Pruebas
```bash
npm run test:coverage  # unitarias + reporte de cobertura (umbral 70% configurado) -> /coverage
npm run e2e:coverage   # levanta servidores, ejecuta Cypress y reporta cobertura E2E (umbral 50%) -> /coverage-e2e
npm run cy:open        # Cypress interactivo con servidores propios (4010 y 5183)
```
Cypress inicia su propia biblioteca con datos de ejemplo. Puedes mantener abierta
la aplicación normal en el puerto 5173. Cierra Cypress antes de cambiar entre
el modo interactivo y la ejecución automática para liberar los puertos de prueba.

La prueba de fallo de usuarios simula una respuesta 500. El aviso rojo dentro de
la aplicación es el resultado esperado si Cypress marca la prueba en verde.

## Endpoints mock
- `GET /api/usuarios` · `GET /api/usuarios/:id` · `GET /api/generos` · `GET /api/health`
- `POST /graphql` — ejemplo:
```graphql
{ libros(genero: "Novela") { titulo autor isbn copiasPrestadas copiasDisponibles prestatarios { nombre fechaDevolucion } } }
```

## Registro de usuarios y préstamos

En **Usuarios**, ingresa nombre y correo único. El teléfono es opcional.
En **Libros por género**, elige **Solicitar préstamo** en la tarjeta del libro,
selecciona al usuario y pulsa **Registrar préstamo**.

El servidor valida que haya copias disponibles y permite hasta 10 préstamos
simultáneos por usuario entre todos los géneros, con una copia por ISBN.
El plazo es de 14 días. Los préstamos vencidos siguen contando mientras estén
pendientes. Los registros se guardan en memoria hasta reiniciar el servidor mock.

Para probar las reglas de los endpoints POST `/api/usuarios` y `/api/prestamos`
en un servidor aislado, ejecuta `node --test mock-server/registros.test.mjs`.

En **Usuarios**, pulsa **Registrar entrega** junto al libro devuelto para cerrar
el préstamo y liberar la copia. Cuando no queden préstamos pendientes, puedes
pulsar **Eliminar usuario** y confirmar o cancelar la eliminación.
