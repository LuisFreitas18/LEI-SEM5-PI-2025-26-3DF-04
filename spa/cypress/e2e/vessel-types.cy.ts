type VesselTypeTest = {
  id: string;
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number;
  operationalConstraints: { maxRows: number; maxBays: number; maxTiers: number };
};

describe('Vessel Types', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let vesselTypes: VesselTypeTest[];

  const resetData = () => {
    vesselTypes = [
      {
        id: 'vt-1',
        vesselTypeName: 'Container Carrier',
        vesselTypeDescription: 'Large container ship',
        vesselCapacityTEU: 1200,
        operationalConstraints: { maxRows: 8, maxBays: 12, maxTiers: 6 },
      },
      {
        id: 'vt-2',
        vesselTypeName: 'Bulk Carrier',
        vesselTypeDescription: 'Bulk cargo vessel',
        vesselCapacityTEU: 900,
        operationalConstraints: { maxRows: 7, maxBays: 10, maxTiers: 5 },
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/vesseltypes*`, (req) => {
      const { vesselTypeName, vesselTypeDescription } = req.query;
      let result = [...vesselTypes];

      if (typeof vesselTypeName === 'string' && vesselTypeName.trim()) {
        result = result.filter((v) =>
          v.vesselTypeName.toLowerCase().includes(vesselTypeName.toLowerCase())
        );
      }

      if (typeof vesselTypeDescription === 'string' && vesselTypeDescription.trim()) {
        result = result.filter((v) =>
          v.vesselTypeDescription.toLowerCase().includes(vesselTypeDescription.toLowerCase())
        );
      }

      req.reply(result);
    }).as('getVesselTypes');

    cy.intercept('POST', `${apiBase}/vesseltypes`, (req) => {
      const newType: VesselTypeTest = {
        id: `vt-${Date.now()}`,
        vesselTypeName: req.body.vesselTypeName,
        vesselTypeDescription: req.body.vesselTypeDescription,
        vesselCapacityTEU: Number(req.body.vesselCapacityTEU),
        operationalConstraints: {
          maxRows: Number(req.body.operationalConstraints.maxRows),
          maxBays: Number(req.body.operationalConstraints.maxBays),
          maxTiers: Number(req.body.operationalConstraints.maxTiers),
        },
      };

      vesselTypes.push(newType);
      req.reply(newType);
    }).as('createVesselType');

    cy.intercept('PUT', `${apiBase}/vesseltypes/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      const idx = vesselTypes.findIndex((v) => v.id === id);
      if (idx !== -1) {
        vesselTypes[idx] = {
          ...vesselTypes[idx],
          ...req.body,
        };
      }
      req.reply(vesselTypes[idx] || req.body);
    }).as('updateVesselType');

    cy.intercept('DELETE', `${apiBase}/vesseltypes/*/hard`, (req) => {
      const id = req.url.split('/').slice(-2, -1)[0] as string;
      vesselTypes = vesselTypes.filter((v) => v.id !== id);
      req.reply({});
    }).as('deleteVesselType');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/vessel-types');
    cy.wait('@getVesselTypes');
    cy.window().then((win) => cy.stub(win, 'alert').as('alert'));
    cy.on('window:confirm', () => true);
  });

  it('lists vessel types and filters by name', () => {
    cy.contains('Container Carrier').should('be.visible');
    cy.contains('Bulk Carrier').should('be.visible');

    cy.get('input[placeholder="Search by name..."]').clear().type('Bulk');
    cy.contains('button', 'Search').click();
    cy.wait('@getVesselTypes');

    cy.contains('Container Carrier').should('not.exist');
    cy.contains('Bulk Carrier').should('be.visible');
  });

  it('creates a new vessel type', () => {
    cy.contains('button', 'Create New Vessel Type').click();

    cy.get('#vesselTypeName').type('Feeder Vessel');
    cy.get('#vesselCapacityTEU').type('400');
    cy.get('#vesselTypeDescription').type('Small feeder class vessel');
    cy.get('#maxRows').type('4');
    cy.get('#maxBays').type('6');
    cy.get('#maxTiers').type('3');

    cy.contains('button', 'Create Vessel Type').click();
    cy.wait('@createVesselType');
    cy.wait('@getVesselTypes');

    cy.get('@alert').should('have.been.called');
    cy.contains('Feeder Vessel').should('be.visible');
  });

  it('deletes an existing vessel type', () => {
    cy.contains('tr', 'Bulk Carrier').within(() => {
      cy.contains('button', 'Delete').click();
    });

    cy.wait('@deleteVesselType');
    cy.wait('@getVesselTypes');
    cy.contains('Bulk Carrier').should('not.exist');
  });
});
