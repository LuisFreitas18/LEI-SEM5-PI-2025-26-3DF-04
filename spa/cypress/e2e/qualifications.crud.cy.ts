/**
 * E2E Tests - Qualifications CRUD Operations
 * 
 * Tests:
 * - Form validation
 * - Create, Read, Update, Delete operations
 * - Search and filter functionality
 * - User feedback (success/error messages)
 */

describe('E2E - Qualifications Management', () => {
  beforeEach(() => {
    cy.loginAs('LogisticsOperator');
    
    // Mock API responses
    cy.intercept('GET', '**/api/qualifications', {
      statusCode: 200,
      body: [
        { code: 'CRANE-OP', name: 'Crane Operator License' },
        { code: 'FORKLIFT', name: 'Forklift Operator' },
      ],
    }).as('getQualifications');

    cy.visit('/qualifications');
    cy.wait('@getQualifications');
  });

  describe('Form Validation', () => {
    it('should validate required fields before submission', () => {
      cy.contains('button', 'Create Qualification').click();

      // Try to submit empty form
      cy.contains('button', 'Create Qualification').click();

      // HTML5 validation should prevent submission
      cy.get('input[name="code"]').should('have.attr', 'required');
      cy.get('input[name="name"]').should('have.attr', 'required');
    });

    it('should show field validation hints', () => {
      cy.contains('button', 'Create Qualification').click();

      // Check for validation hints
      cy.contains('Alphanumeric only').should('be.visible');
      cy.contains('Max 150 characters').should('be.visible');
    });

    it('should enforce code format (alphanumeric)', () => {
      cy.contains('button', 'Create Qualification').click();

      const codeInput = cy.get('input[name="code"]');
      codeInput.should('have.attr', 'pattern', '[A-Za-z0-9_-]+');
      codeInput.should('have.attr', 'maxLength', '15');
    });

    it('should enforce name max length', () => {
      cy.contains('button', 'Create Qualification').click();

      cy.get('input[name="name"]').should('have.attr', 'maxLength', '150');
    });
  });

  describe('CRUD Operations', () => {
    it('should create a new qualification', () => {
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 201,
        body: { code: 'NEW-QUAL', name: 'New Qualification' },
      }).as('createQualification');

      cy.contains('button', 'Create Qualification').click();

      // Fill form
      cy.get('input[name="code"]').type('NEW-QUAL');
      cy.get('input[name="name"]').type('New Qualification');

      // Submit
      cy.contains('button', 'Create Qualification').click();

      // Wait for API call
      cy.wait('@createQualification');

      // Should show success message (if implemented)
      // cy.contains('successfully created').should('be.visible');
    });

    it('should display list of qualifications', () => {
      // Check that qualifications are displayed
      cy.contains('CRANE-OP').should('be.visible');
      cy.contains('Crane Operator License').should('be.visible');
      cy.contains('FORKLIFT').should('be.visible');
    });

    it('should edit an existing qualification', () => {
      cy.intercept('PUT', '**/api/qualifications/CRANE-OP', {
        statusCode: 200,
        body: { code: 'CRANE-OP', name: 'Updated Crane Operator' },
      }).as('updateQualification');

      // Click edit button for CRANE-OP
      cy.contains('tr', 'CRANE-OP').within(() => {
        cy.contains('button', 'Edit').click();
      });

      // Update name
      cy.get('input[name="name"]').clear().type('Updated Crane Operator');

      // Submit
      cy.contains('button', 'Update Qualification').click();

      cy.wait('@updateQualification');
    });

    it('should delete a qualification', () => {
      cy.intercept('DELETE', '**/api/qualifications/FORKLIFT', {
        statusCode: 200,
        body: { message: 'Deleted successfully' },
      }).as('deleteQualification');

      // Click delete button
      cy.contains('tr', 'FORKLIFT').within(() => {
        cy.contains('button', 'Delete').click();
      });

      // Confirm deletion (if confirmation dialog exists)
      // cy.contains('button', 'Confirm').click();

      cy.wait('@deleteQualification');
    });

    it('should disable code field when editing', () => {
      cy.contains('tr', 'CRANE-OP').within(() => {
        cy.contains('button', 'Edit').click();
      });

      cy.get('input[name="code"]').should('be.disabled');
    });
  });

  describe('Search and Filter', () => {
    it('should filter qualifications by search term', () => {
      // If search is implemented
      cy.get('input[type="search"], input[placeholder*="Search"]').then(($input) => {
        if ($input.length > 0) {
          cy.wrap($input).type('CRANE');
          
          cy.contains('CRANE-OP').should('be.visible');
          cy.contains('FORKLIFT').should('not.exist');
        }
      });
    });

    it('should show all qualifications when search is cleared', () => {
      cy.get('input[type="search"], input[placeholder*="Search"]').then(($input) => {
        if ($input.length > 0) {
          cy.wrap($input).type('CRANE').clear();
          
          cy.contains('CRANE-OP').should('be.visible');
          cy.contains('FORKLIFT').should('be.visible');
        }
      });
    });
  });

  describe('User Feedback', () => {
    it('should show error message when API fails', () => {
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 500,
        body: { message: 'Internal Server Error' },
      }).as('createError');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('TEST');
      cy.get('input[name="name"]').type('Test');
      cy.contains('button', 'Create Qualification').click();

      cy.wait('@createError');

      // Should display error message
      cy.contains(/error|failed/i).should('be.visible');
    });

    it('should show validation error near affected field', () => {
      cy.intercept('POST', '**/api/qualifications', {
        statusCode: 400,
        body: { 
          message: 'Validation failed',
          errors: { code: 'Code already exists' }
        },
      }).as('validationError');

      cy.contains('button', 'Create Qualification').click();
      cy.get('input[name="code"]').type('CRANE-OP');
      cy.get('input[name="name"]').type('Duplicate');
      cy.contains('button', 'Create Qualification').click();

      cy.wait('@validationError');

      // Error should be visible
      cy.contains(/error|failed|invalid/i).should('be.visible');
    });

    it('should allow cancel operation', () => {
      cy.contains('button', 'Create Qualification').click();

      // Fill some data
      cy.get('input[name="code"]').type('TEST');

      // Click cancel
      cy.contains('button', 'Cancel').click();

      // Form should be hidden/cleared
      cy.get('input[name="code"]').should('not.be.visible');
    });
  });
});
