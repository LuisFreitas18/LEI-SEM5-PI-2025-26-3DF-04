type VesselPersonnel = {
  name: string;
  role: string;
};

type VesselTypeVessel = {
  id: string;
  vesselTypeName: string;
  vesselTypeDescription: string;
  vesselCapacityTEU: number;
  operationalConstraints: { maxRows: number; maxBays: number; maxTiers: number };
};

type VesselTest = {
  id: string;
  vesselName: string;
  imoNumber: string;
  owner: string;
  captain: VesselPersonnel;
  crew: VesselPersonnel[];
  safetyCrew: VesselPersonnel[];
  vesselType: VesselTypeVessel;
};

describe('Vessels', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let vesselTypes: VesselTypeVessel[];
  let vessels: VesselTest[];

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

    vessels = [
      {
        id: '9074729',
        vesselName: 'Atlantic Explorer',
        imoNumber: '9074729',
        owner: 'Oceanic Corp',
        captain: { name: 'John Smith', role: 'Captain' },
        crew: [{ name: 'Jane Deck', role: 'Officer' }],
        safetyCrew: [],
        vesselType: vesselTypes[0],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/vesseltypes*`, () => vesselTypes).as('getVesselTypes');

    cy.intercept('GET', `${apiBase}/vessels*`, (req) => {
      const { name, imoNumber, owner } = req.query;
      let result = [...vessels];

      if (typeof name === 'string' && name.trim()) {
        result = result.filter((v) => v.vesselName.toLowerCase().includes(name.toLowerCase()));
      }
      if (typeof imoNumber === 'string' && imoNumber.trim()) {
        result = result.filter((v) => v.imoNumber.includes(imoNumber));
      }
      if (typeof owner === 'string' && owner.trim()) {
        result = result.filter((v) => v.owner.toLowerCase().includes(owner.toLowerCase()));
      }

      req.reply(result);
    }).as('getVessels');

    cy.intercept('POST', '**/api/vessels', (req) => {
      const type = vesselTypes.find((t) => t.id === req.body.vesselTypeId) || vesselTypes[0];
      const newVessel: VesselTest = {
        id: req.body.imoNumber,
        vesselName: req.body.vesselName,
        imoNumber: req.body.imoNumber,
        owner: req.body.owner,
        captain: req.body.captain,
        crew: req.body.crew || [],
        safetyCrew: req.body.safetyCrew || [],
        vesselType: type,
      };

      vessels.push(newVessel);
      req.reply(newVessel);
    }).as('createVessel');

    cy.intercept('DELETE', '**/api/vessels/*', (req) => {
      const id = req.url.split('/').pop() as string;
      vessels = vessels.filter((v) => v.id !== id);
      req.reply({});
    }).as('deleteVessel');
  };

  beforeEach(() => {
    resetData();
    stubApi();
    cy.loginAs('Administrator');
    cy.visit('/vessels');
    cy.wait('@getVesselTypes', { timeout: 15000 });
    cy.wait('@getVessels', { timeout: 15000 });
    cy.on('window:confirm', () => true);
  });

  it('loads vessels and supports search by name', () => {
    cy.contains('Atlantic Explorer').should('be.visible');
    cy.get('#search-name').type('Atlantic');
    cy.contains('button', 'Search').click();
    cy.wait('@getVessels');
    cy.contains('Atlantic Explorer').should('be.visible');
  });

  it('creates a vessel with captain and vessel type selection', () => {
    cy.contains('button', 'Add New Vessel').click();

    cy.get('#vesselName').type('Neptune Runner');
    cy.get('#imoNumber').type('1234567');
    cy.get('#owner').type('Blue Ocean LLC');

    cy.contains('button', 'Set Captain').click();
    cy.get('.modal-content').within(() => {
      cy.get('input').eq(0).clear().type('Alice Mariner');
      cy.get('input').eq(1).clear().type('Captain');
      cy.contains('button', 'Save').click();
    });

    cy.contains('button', 'Select Type').click();
    cy.get('.modal-content', { timeout: 10000 }).should('be.visible');
    // Try different selectors for modal items
    cy.get('.modal-content').then(($modal) => {
      if ($modal.find('li').length > 0) {
        cy.get('.modal-content li').first().click();
      } else if ($modal.find('button').length > 1) {
        cy.get('.modal-content button').eq(0).click();
      } else {
        cy.get('.modal-content').find('[role="option"]').first().click();
      }
    });

    cy.contains('button', 'Create Vessel').click();
    cy.wait('@createVessel');
    cy.wait('@getVessels');

    cy.contains('.success-message', 'Vessel "Neptune Runner" created successfully!').should('be.visible');
    cy.contains('td', 'Neptune Runner').should('exist');
    cy.contains('td', '1234567').should('exist');
  });
});
