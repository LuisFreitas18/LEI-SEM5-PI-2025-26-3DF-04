describe('Authentication & Navigation', () => {
  const visitWithCleanState = (path: string) => {
    cy.clearLocalStorage();
    cy.visit(path);
  };

  it('redirects unauthenticated users to the login page on protected routes', () => {
    visitWithCleanState('/vessels');

    cy.url().should('include', '/login');
    cy.contains('Port Management System').should('be.visible');
    cy.contains('Sign in with').should('be.visible');
  });

  it('shows administrator navigation after mocked Auth0 login', () => {
    cy.loginAs('Administrator');
    cy.visit('/');

    cy.contains('a', 'Public Resources').should('exist');
    cy.contains('a', 'Vessel Types').should('exist');
    cy.contains('a', 'Vessels').should('exist');
    cy.contains('a', 'Resources').should('exist');
    cy.contains('a', 'Scheduling').should('exist');

    cy.contains('admin@portmanagement.com').should('exist');
  });
});
