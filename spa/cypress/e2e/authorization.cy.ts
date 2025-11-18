/**
 * E2E Tests - Authorization and Access Control
 * 
 * Tests:
 * - Dynamic menu rendering based on user roles
 * - Prevention of unauthorized navigation
 * - Access denied pages for restricted routes
 */

describe('E2E - Authorization and Access Control', () => {
  beforeEach(() => {
    // Intercept API calls to prevent real API requests
    cy.intercept('GET', '**/api/**', { statusCode: 200, body: [] }).as('apiCall');
  });

  describe('Dynamic Menu Rendering', () => {
    it('should show all menu items for Administrator', () => {
      cy.loginAs('Administrator');
      cy.visit('/');

      // Verify all menu items are visible
      cy.get('nav').should('contain', 'Vessel Types');
      cy.get('nav').should('contain', 'Vessels');
      cy.get('nav').should('contain', 'Docks');
      cy.get('nav').should('contain', 'Storage Areas');
      cy.get('nav').should('contain', 'Qualifications');
      cy.get('nav').should('contain', 'Resources');
      cy.get('nav').should('contain', 'Staff');
      cy.get('nav').should('contain', 'Scheduling');
      cy.get('nav').should('contain', '3D View');
    });

    it('should show limited menu for PortAuthorityOfficer', () => {
      cy.loginAs('PortAuthorityOfficer');
      cy.visit('/');

      // Should see port-related items
      cy.get('nav').should('contain', 'Vessel Types');
      cy.get('nav').should('contain', 'Vessels');
      cy.get('nav').should('contain', 'Docks');
      cy.get('nav').should('contain', 'Scheduling');

      // Should NOT see logistics items
      cy.get('nav').should('not.contain', 'Qualifications');
      cy.get('nav').should('not.contain', 'Resources');
      cy.get('nav').should('not.contain', 'Staff');
    });

    it('should show limited menu for LogisticsOperator', () => {
      cy.loginAs('LogisticsOperator');
      cy.visit('/');

      // Should see logistics items
      cy.get('nav').should('contain', 'Qualifications');
      cy.get('nav').should('contain', 'Resources');
      cy.get('nav').should('contain', 'Staff');

      // Should NOT see port authority items
      cy.get('nav').should('not.contain', 'Vessel Types');
      cy.get('nav').should('not.contain', 'Docks');
      cy.get('nav').should('not.contain', 'Scheduling');
    });

    it('should show minimal menu for ShippingAgentRepresentative', () => {
      cy.loginAs('ShippingAgentRepresentative');
      cy.visit('/');

      // Should only see vessel visits
      cy.get('nav').should('contain', 'Vessel Visits');

      // Should NOT see other items
      cy.get('nav').should('not.contain', 'Vessel Types');
      cy.get('nav').should('not.contain', 'Qualifications');
      cy.get('nav').should('not.contain', 'Scheduling');
    });
  });

  describe('Navigation Prevention', () => {
    it('should redirect LogisticsOperator from Vessels page to home', () => {
      cy.loginAs('LogisticsOperator');
      
      // Try to access restricted page directly
      cy.visit('/vessels');

      // Should be redirected to home page
      cy.url().should('eq', Cypress.config().baseUrl + '/');
      cy.contains('Port Management System').should('be.visible');
    });

    it('should redirect ShippingAgent from Qualifications page to home', () => {
      cy.loginAs('ShippingAgentRepresentative');
      
      cy.visit('/qualifications');

      // Should be redirected to home page
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('should redirect PortAuthorityOfficer from Staff page to home', () => {
      cy.loginAs('PortAuthorityOfficer');
      
      cy.visit('/staff-members');

      // Should be redirected to home page
      cy.url().should('eq', Cypress.config().baseUrl + '/');
    });

    it('should allow Administrator to access all pages', () => {
      cy.loginAs('Administrator');

      // Test multiple pages - should stay on the page
      cy.visit('/vessels');
      cy.url().should('include', '/vessels');

      cy.visit('/qualifications');
      cy.url().should('include', '/qualifications');

      cy.visit('/staff-members');
      cy.url().should('include', '/staff-members');
    });
  });

  describe('Silent Redirect Behavior', () => {
    it('should not show feature cards without permission on home page', () => {
      cy.loginAs('LogisticsOperator');
      cy.visit('/');

      // Should NOT see restricted cards (they are hidden, not disabled)
      cy.get('.feature-card').contains('Vessel Types').should('not.exist');
      cy.get('.feature-card').contains('Vessels').should('not.exist');
      
      // Should see allowed cards
      cy.get('.feature-card').contains('Qualifications').should('be.visible');
      cy.get('.feature-card').contains('Resources').should('be.visible');
    });

    it('should hide unauthorized menu items completely', () => {
      cy.loginAs('ShippingAgentRepresentative');
      cy.visit('/');

      // Menu items for unauthorized features should not exist at all
      cy.get('nav').contains('Qualifications').should('not.exist');
      cy.get('nav').contains('Resources').should('not.exist');
      cy.get('nav').contains('Staff').should('not.exist');
      
      // Only authorized item should be visible
      cy.get('nav').contains('Vessel Visits').should('be.visible');
    });
  });

  describe('Login/Logout Flow', () => {
    it('should show centralized login prompt when not authenticated', () => {
      // Visit home without logging in
      cy.visit('/');
      
      // Should see login prompt in center of screen
      cy.contains('Welcome to Port Management System').should('be.visible');
      cy.contains('Please log in to access the system').should('be.visible');
      cy.contains('Login').should('be.visible');
    });

    it('should show user name when authenticated', () => {
      cy.loginAs('Administrator');
      cy.visit('/');

      cy.get('header').should('contain', 'admin@portmanagement.com');
    });

    it('should have logout button when authenticated', () => {
      cy.loginAs('Administrator');
      cy.visit('/');

      cy.get('header').within(() => {
        cy.get('[title*="Logout"]').should('exist');
      });
    });
  });
});
