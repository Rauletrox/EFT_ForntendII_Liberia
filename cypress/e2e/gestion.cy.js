describe('Gestión de usuarios y préstamos', () => {
  const nombre = 'Lucía Prueba';
  const email = 'lucia-e2e@example.test';
  const usuario = () => cy.contains('[data-cy=usuario-card]', email);
  const libro = () => cy.contains('[data-cy=libro-card]', 'Cien años de soledad');

  // Recupera el estado inicial incluso si una comprobación interrumpe el flujo.
  function limpiarUsuario() {
    cy.request('/api/usuarios').then(({ body }) => {
      const actual = body.find((u) => u.email === email);
      if (!actual) return;
      actual.prestamos.forEach((p) => cy.request('DELETE', `/api/prestamos/${p.id}`));
      cy.request('DELETE', `/api/usuarios/${actual.id}`);
    });
  }

  beforeEach(limpiarUsuario);
  afterEach(limpiarUsuario);

  it('valida nombre, correo y registro duplicado', () => {
    cy.visit('/usuarios');
    cy.contains('button', 'Registrar usuario').click();
    cy.get('[role=alert]').should('contain', 'Ingresa el nombre completo');
    cy.get('input[name=nombre]').type(nombre);
    cy.get('input[name=email]').type('sin-dominio');
    cy.contains('button', 'Registrar usuario').click();
    cy.get('[role=alert]').should('contain', 'correo electrónico válido');
    cy.get('input[name=email]').clear().type('CAMILA.ROJAS@correo.cl');
    cy.contains('button', 'Registrar usuario').click();
    cy.get('[role=alert]').should('contain', 'El correo ya está registrado');
    cy.get('[data-cy=usuario-card]').should('have.length', 6);
  });

  it('registra, presta, devuelve y elimina con confirmación', () => {
    cy.visit('/usuarios');
    cy.get('input[name=nombre]').type(nombre);
    cy.get('input[name=email]').type(email);
    cy.contains('button', 'Registrar usuario').click();
    usuario().should('contain', 'Sin libros en préstamo');
    cy.get('[data-cy=tab-libros]').click();
    libro().contains('button', 'Solicitar préstamo').click();
    libro().contains('option', 'Camila Rojas').should('be.disabled').and('contain', 'Ya tiene una copia');
    libro().contains('button', 'Registrar préstamo').should('be.disabled');
    libro().contains('button', 'Cancelar').click();
    libro().contains('button', 'Solicitar préstamo').click();
    libro().find('select').select(`${nombre} (${email}) · 0/10`);
    libro().contains('button', 'Registrar préstamo').click();
    libro().should('contain', 'Disponibles: 1').and('contain', `Préstamo registrado para ${nombre}`);
    cy.get('[data-cy=tab-usuarios]').click();
    usuario().contains('button', 'Eliminar usuario').should('be.disabled');
    usuario().contains('button', 'Registrar entrega').click();
    usuario().should('contain', 'Entrega registrada: Cien años de soledad');
    cy.get('[data-cy=tab-libros]').click();
    libro().should('contain', 'Disponibles: 2').and('not.contain', nombre);
    cy.get('[data-cy=tab-usuarios]').click();
    usuario().contains('button', 'Eliminar usuario').click();
    usuario().contains('button', 'Cancelar').click();
    usuario().contains('button', 'Eliminar usuario').click();
    usuario().contains('button', 'Confirmar eliminación').click();
    cy.contains(`Se eliminó a ${nombre}`).should('be.visible');
    usuario().should('not.exist');
  });

  it('informa si se agotan las copias antes de confirmar el préstamo', () => {
    cy.intercept('POST', '/api/prestamos', { statusCode: 409, body: { error: 'Sin copias disponibles' } });
    cy.visit('/libros');
    libro().contains('button', 'Solicitar préstamo').click();
    libro().find('select').select('6');
    libro().contains('button', 'Registrar préstamo').click();
    libro().find('[role=alert]').should('contain', 'Sin copias disponibles');
    libro().should('contain', 'Disponibles: 2');
    libro().contains('button', 'Cancelar').click();
  });
});
