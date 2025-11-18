/**
 * E2E Tests - Vessels Management CRUD Operations
 */

describe('E2E - Vessels Management', () => {
  beforeEach(() => {
    cy.loginAs('PortAuthorityOfficer');
    
    cy.intercept('GET', '**/api/vessels*', {
      statusCode: 200,
      body: [
        { 
          imo: '1234567', 
          name: 'Atlantic Star', 
          callSign: 'ABC123',
          vesselTypeCode: 'CONTAINER',
        },
        { 
          imo: '7654321', 
          name: 'Pacific Glory', 
          callSign: 'XYZ789',
          vesselTypeCode: 'TANKER',
        },
      ],
    }).as('getVessels');

    cy.intercept('GET', '**/api/vesselTypes*', {
      statusCode: 200,
      body: [
        { code: 'CONTAINER', name: 'Container Ship', maxLength: 400, maxWidth: 60, maxDraught: 16 },
        { code: 'TANKER', name: 'Tanker', maxLength: 350, maxWidth: 55, maxDraught: 18 },
      ],
    }).as('getVesselTypes');

    cy.visit('/vessels');
    cy.wait('@getVessels');
  });

  describe('Vessel CRUD Operations', () => {
    it('should create a new vessel', () => {
      cy.intercept('POST', '**/api/vessels', {
        statusCode: 201,
        body: { 
          imo: '9999999', 
          name: 'Test Vessel',
          callSign: 'TEST123',
          vesselTypeCode: 'CONTAINER',
        },
      }).as('createVessel');

      cy.contains('button', 'Create Vessel').click();

      cy.get('input[name="imo"]').type('9999999');
      cy.get('input[name="name"]').type('Test Vessel');
      cy.get('input[name="callSign"]').type('TEST123');
      cy.get('select[name="vesselTypeCode"]').select('CONTAINER');

      cy.contains('button', 'Create Vessel').click();
      cy.wait('@createVessel');
    });

    it('should display vessel list with details', () => {
      cy.contains('Atlantic Star').should('be.visible');
      cy.contains('1234567').should('be.visible');
      cy.contains('ABC123').should('be.visible');
    });

    it('should search/filter vessels', () => {
      cy.get('input[type="search"], input[placeholder*="Search"]').then(($input) => {
        if ($input.length > 0) {
          cy.wrap($input).type('Atlantic');
          cy.contains('Atlantic Star').should('be.visible');
          cy.contains('Pacific Glory').should('not.exist');
        }
      });
    });
  });

  describe('Vessel Form Validation', () => {
    it('should validate IMO number (7 digits)', () => {
      cy.contains('button', 'Create Vessel').click();

      cy.get('input[name="imo"]').should('have.attr', 'pattern', '\\d{7}');
      cy.get('input[name="imo"]').should('have.attr', 'maxLength', '7');
    });

    it('should require all mandatory fields', () => {
      cy.contains('button', 'Create Vessel').click();

      cy.get('input[name="imo"]').should('have.attr', 'required');
      cy.get('input[name="name"]').should('have.attr', 'required');
      cy.get('input[name="callSign"]').should('have.attr', 'required');
    });
  });
});
