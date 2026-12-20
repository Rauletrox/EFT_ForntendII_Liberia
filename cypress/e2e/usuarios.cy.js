// E2E contra el backend mock real (REST en :4000 a través del proxy de Vite)
describe('Usuarios y préstamos', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/usuarios').as('usuarios');
    cy.visit('/');
    cy.wait('@usuarios');
  });

  it('entra directo a la página principal sin login', () => {
    cy.contains('h1', 'Lecturas para Todos');
    cy.location('pathname').should('eq', '/usuarios'); // React Router redirige "/"
    cy.get('[data-cy=tab-usuarios]').should('have.attr', 'aria-current', 'page');
  });

  it('lista usuarios con libros prestados (título, autor, ISBN y fechas)', () => {
    cy.get('[data-cy=usuario-card]').should('have.length', 6);
    cy.get('[data-cy=usuario-card]').first().within(() => {
      cy.contains('Camila Rojas');
      cy.contains('td', 'Cien años de soledad');
      cy.contains('td', 'Gabriel García Márquez');
      cy.contains('td', '978-84-376-0494-7');
      cy.contains('td', '01-12-2026');
    });
  });

  it('muestra usuario sin préstamos', () => {
    cy.contains('[data-cy=usuario-card]', 'Tomás Fuentes').contains('Sin libros en préstamo.');
  });

  it('busca por nombre', () => {
    cy.get('[data-cy=buscar-usuario]').type('valentina');
    cy.get('[data-cy=usuario-card]').should('have.length', 1).and('contain', 'Valentina Muñoz');
    cy.get('[data-cy=buscar-usuario]').clear().type('xyz');
    cy.contains('No hay usuarios que coincidan');
  });

  it('muestra error si el backend REST falla (respuesta mock)', () => {
    cy.intercept('GET', '/api/usuarios', { statusCode: 500, body: {} }).as('falla');
    cy.visit('/');
    cy.wait('@falla');
    cy.get('[role=alert]').should('contain', 'No pudimos cargar');
  });
});
