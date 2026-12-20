// E2E del filtro por género (GraphQL)
describe('Libros por género', () => {
  beforeEach(() => {
    cy.intercept('POST', '/graphql', (req) => {
      const genero = req.body.variables.genero;
      if (genero === 'Novela') req.alias = 'novelas';
      if (genero === 'Fantasía') req.alias = 'fantasia';
    });
    cy.visit('/');
    cy.get('[data-cy=tab-libros]').click();
    cy.wait('@novelas');
  });

  it('muestra como máximo 10 libros por género (Novela tiene 12)', () => {
    cy.get('[data-cy=libro-card]').should('have.length', 10);
    cy.get('[data-cy=contador-libros]').should('contain', 'Mostrando 10 libro(s) de Novela');
  });

  it('indica copias prestadas/disponibles, detalles y usuarios con el libro', () => {
    cy.contains('[data-cy=libro-card]', 'Cien años de soledad').within(() => {
      cy.contains('Gabriel García Márquez');
      cy.contains('ISBN 978-84-376-0494-7');
      cy.get('[data-cy=prestadas]').should('contain', '2');
      cy.get('[data-cy=disponibles]').should('contain', '2');
      cy.contains('Camila Rojas');
      cy.contains('Matías González');
    });
  });

  it('filtra por otro género y envía la variable correcta a GraphQL', () => {
    cy.contains('[data-cy=genero-btn]', 'Fantasía').click();
    cy.wait('@fantasia').its('request.body.variables').should('deep.equal', { genero: 'Fantasía', limite: 10 });
    cy.location('pathname').should('include', '/libros/Fant'); // el género queda en la URL (React Router)
    cy.get('[data-cy=libro-card]').should('have.length', 3);
    cy.contains('[data-cy=libro-card]', 'Un mago de Terramar').contains('Ninguna copia prestada');
  });

  it('recorre todos los géneros', () => {
    ['Ciencia Ficción', 'Misterio', 'Historia'].forEach((g) => {
      cy.contains('[data-cy=genero-btn]', g).click();
      cy.get('[data-cy=contador-libros]').should('contain', g);
    });
  });

  it('abre un género directo desde la URL', () => {
    cy.visit('/libros/Misterio');
    cy.get('[data-cy=contador-libros]').should('contain', 'Misterio');
  });

  it('muestra 404 en rutas inexistentes', () => {
    cy.visit('/ruta-que-no-existe');
    cy.contains('404');
    cy.contains('Volver al inicio').click();
    cy.location('pathname').should('eq', '/usuarios');
  });

  it('vuelve a la vista de usuarios', () => {
    cy.get('[data-cy=tab-usuarios]').click();
    cy.get('[data-cy=usuario-card]').should('exist');
  });
});
