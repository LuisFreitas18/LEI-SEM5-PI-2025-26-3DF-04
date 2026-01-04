type Dock = { id: string; dockName: string; dockLocation: string };
type StorageArea = {
  id: string;
  areaId: string;
  maxCapacityTEU: number;
  currentOccupancyTEU: number;
  location: string;
  storageType: string;
  docks: Dock[];
};

describe('Storage Areas', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let storageAreas: StorageArea[];
  let docks: Dock[];

  const resetData = () => {
    docks = [
      { id: 'dock-1', dockName: 'North Dock', dockLocation: 'Pier A' },
      { id: 'dock-2', dockName: 'South Dock', dockLocation: 'Pier B' },
    ];

    storageAreas = [
      {
        id: 'sa-1',
        areaId: 'AREA-001',
        maxCapacityTEU: 1000,
        currentOccupancyTEU: 200,
        location: 'North Yard',
        storageType: 'Yard',
        docks: [docks[0]],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/storageareas*`, (req) => {
      const { areaId } = req.query;
      let result = [...storageAreas];
      if (typeof areaId === 'string' && areaId.trim()) {
        result = result.filter((a) => a.areaId.toLowerCase().includes(areaId.toLowerCase()));
      }
      req.reply(result);
    }).as('getStorageAreas');

    cy.intercept('GET', `${apiBase}/docks*`, docks).as('getDocks');

    cy.intercept('POST', `${apiBase}/storageareas`, (req) => {
      const newArea: StorageArea = {
        id: `sa-${Date.now()}`,
        areaId: req.body.areaId,
        maxCapacityTEU: Number(req.body.maxCapacityTEU),
        currentOccupancyTEU: Number(req.body.currentOccupancyTEU),
        location: req.body.location,
        storageType: req.body.storageType,
        docks: docks.filter((d) => (req.body.dockIds || []).includes(d.id)),
      };
      storageAreas.push(newArea);
      req.reply(newArea);
    }).as('createStorageArea');

    cy.intercept('DELETE', `${apiBase}/storageareas/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      storageAreas = storageAreas.filter((a) => a.id !== id);
      req.reply({});
    }).as('deleteStorageArea');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/storage-areas');
    cy.wait(['@getStorageAreas', '@getDocks']);
    cy.on('window:confirm', () => true);
  });

  it('lists storage areas and filters by area ID', () => {
    cy.contains('AREA-001').should('be.visible');
    cy.get('#search-areaId').type('AREA');
    cy.contains('button', 'Search').click();
    cy.wait('@getStorageAreas');
    cy.contains('AREA-001').should('be.visible');
  });

  it('creates and deletes a storage area', () => {
    cy.contains('button', 'Add New Storage Area').click();

    cy.get('#areaId').type('AREA-002');
    cy.get('#maxCapacityTEU').type('500');
    cy.get('#currentOccupancyTEU').type('50');
    cy.get('#location').type('South Yard');
    cy.contains('button', 'Select Type').click();
    cy.contains('li', 'Yard').click();
    cy.contains('button', 'Select Docks').click();
    cy.get('.modal-content').within(() => {
      cy.get('input[type="checkbox"]').first().check();
      cy.contains('button', 'Close').click();
    });

    cy.contains('button', 'Create StorageArea').click();
    cy.wait('@createStorageArea');
    cy.wait('@getStorageAreas');
    cy.contains('AREA-002').should('exist');

    cy.contains('tr', 'AREA-002').within(() => {
      cy.contains('button', 'Delete').click();
    });
    cy.wait('@deleteStorageArea');
    cy.wait('@getStorageAreas');
    
    // Verify element is removed from table
    cy.get('tr').should(($rows) => {
      const texts = $rows.map((i, el) => Cypress.$(el).text()).get();
      expect(texts.join('')).not.to.include('AREA-002');
    });
  });
});
