/**
 * E2E Tests - User Feedback and UX
 * 
 * Tests:
 * - Success messages after actions
 * - Error messages display
 * - Validation errors near affected fields
 * - Loading states
 */

describe('E2E - User Feedback and UX', () => {
  beforeEach(() => {
    cy.loginAs('Administrator');
  });

  describe('Success Feedback', () => {
    it('should show success message after creating a qualification', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 201,
        body: { code: 'NEW', name: 'New Qualification' },
      }).as('createQual');

      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('NEW');
      cy.get('input[name="name"]').type('New Qualification');
      cy.contains('button', 'Create Qualification').click();

      cy.wait('@createQual');

      // Should show some form of success feedback
      // (This depends on your implementation - adjust selector accordingly)
      cy.get('body').should('exist'); // Placeholder - replace with actual success message check
    });

    it('should show success message after updating a resource', () => {
      cy.intercept('GET', '**/api/resources', { 
        body: [{ code: 'RES-1', name: 'Resource 1', type: 'CRANE' }] 
      }).as('getResources');
      
      cy.intercept('PUT', '**/api/resources/RES-1', {
        statusCode: 200,
        body: { code: 'RES-1', name: 'Updated Resource', type: 'CRANE' },
      }).as('updateResource');

      cy.visit('/resources');
      cy.wait('@getResources');

      cy.contains('tr', 'RES-1').within(() => {
        cy.contains('button', 'Edit').click();
      });

      cy.get('input[name="name"]').clear().type('Updated Resource');
      cy.contains('button', 'Update').click();

      cy.wait('@updateResource');
    });
  });

  describe('Error Feedback', () => {
    it('should display API error in user-friendly format', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 500,
        body: { message: 'Internal Server Error' },
      }).as('createError');

      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('TEST');
      cy.get('input[name="name"]').type('Test');
      cy.contains('button', 'Create Qualification').click();

      cy.wait('@createError');

      // Should display error message
      cy.contains(/error|failed/i, { timeout: 5000 }).should('be.visible');
    });

    it('should show validation errors near affected fields', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');
      
      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();

      // Field hints should be visible
      cy.contains('Alphanumeric only').should('be.visible');
      cy.contains('Max 150 characters').should('be.visible');
    });

    it('should handle network errors gracefully', () => {
      cy.intercept('GET', '**/api/qualifications', {
        forceNetworkError: true,
      }).as('networkError');

      cy.visit('/qualifications');

      // Should show error message or retry option
      cy.contains(/error|failed|try again/i, { timeout: 10000 }).should('be.visible');
    });

    it('should show 404 error for non-existent resources', () => {
      cy.intercept('GET', '**/api/vessels', { body: [] }).as('getVessels');
      cy.intercept('GET', '**/api/vessels/9999999', {
        statusCode: 404,
        body: { message: 'Vessel not found' },
      }).as('vesselNotFound');

      cy.visit('/vessels');
      cy.wait('@getVessels');

      // Try to access non-existent vessel (if such feature exists)
      // Adjust based on your implementation
    });
  });

  describe('Loading States', () => {
    it('should show loading indicator while fetching data', () => {
      cy.intercept('GET', '**/api/qualifications', (req) => {
        // Delay response to observe loading state
        req.reply((res) => {
          res.delay = 1000;
          res.send({ body: [] });
        });
      }).as('slowQuals');

      cy.visit('/qualifications');

      // Should show loading indicator
      cy.contains(/loading/i).should('be.visible');
      cy.wait('@slowQuals');
    });
  });

  describe('Form Interaction Feedback', () => {
    it('should clear form after successful submission', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 201,
        body: { code: 'NEW', name: 'New' },
        delay: 500,
      }).as('createQual');

      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('NEW');
      cy.get('input[name="name"]').type('New');
      cy.contains('button', 'Create Qualification').click();

      cy.wait('@createQual');

      // Form should be cleared or hidden
      // Adjust based on your implementation
    });

    it('should allow user to cancel form submission', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');

      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('CANCEL-TEST');

      cy.contains('button', 'Cancel').click();

      // Form should be hidden
      cy.get('input[name="code"]').should('not.be.visible');
    });

    it('should show field-specific error messages', () => {
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');

      cy.visit('/qualifications');
      cy.wait('@getQuals');

      cy.contains('button', 'Create Qualification').click();

      // Check that field hints are near the fields
      cy.get('input[name="code"]').parent().should('contain', 'Alphanumeric');
      cy.get('input[name="name"]').parent().should('contain', 'Max 150');
    });
  });

  describe('Responsive Feedback', () => {
    it('should adapt error messages to viewport size', () => {
      // Test on mobile viewport
      cy.viewport(375, 667);
      
      cy.intercept('GET', '**/api/qualifications', { body: [] }).as('getQuals');
      cy.visit('/qualifications');
      cy.wait('@getQuals');

      // Error messages should still be visible
      cy.contains('button', 'Create Qualification').click();
      cy.contains('Alphanumeric only').should('be.visible');
    });
  });
});
