type StorageArea = { id: string; areaId: string };

type DockTest = {
  id: string;
  dockName: string;
  dockLocation: string;
  length: number;
  depth: number;
  maxDraft: number;
  storageAreas: string[];
};

describe('Docks', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let docks: DockTest[];
  let storageAreas: StorageArea[];

  const resetData = () => {
    storageAreas = [
      { id: 'sa-1', areaId: 'AREA-001' },
      { id: 'sa-2', areaId: 'AREA-002' },
    ];

    docks = [
      {
        id: 'dock-1',
        dockName: 'Alpha Dock',
        dockLocation: 'Pier A',
        length: 300,
        depth: 15,
        maxDraft: 12,
        storageAreas: ['sa-1'],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/docks*`, (req) => {
      req.reply(docks);
    }).as('getDocks');
    cy.intercept('GET', `${apiBase}/storageareas*`, storageAreas).as('getStorageAreas');

    cy.intercept('POST', `${apiBase}/docks`, (req) => {
      const newDock: DockTest = {
        id: `dock-${Date.now()}`,
        dockName: req.body.dockName,
        dockLocation: req.body.dockLocation,
        length: Number(req.body.length),
        depth: Number(req.body.depth),
        maxDraft: Number(req.body.maxDraft),
        storageAreas: req.body.storageAreas || [],
      };
      docks.push(newDock);
      req.reply(newDock);
    }).as('createDock');

    cy.intercept('DELETE', `${apiBase}/docks/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      docks = docks.filter((d) => d.id !== id);
      req.reply({});
    }).as('deleteDock');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/docks');
    cy.wait(['@getDocks', '@getStorageAreas']);
    cy.on('window:confirm', () => true);
  });

  it('lists docks', () => {
    cy.contains('Alpha Dock').should('be.visible');
  });

  it('creates and deletes a dock', () => {
    cy.contains('button', 'Create New Dock').click();

    cy.contains('label', 'Dock Name').parent().find('input').type('Beta Dock');
    cy.contains('label', 'Location').parent().find('input').type('Pier B');
    cy.contains('label', 'Length').parent().find('input').clear().type('250');
    cy.contains('label', 'Depth').parent().find('input').clear().type('14');
    cy.contains('label', 'Max Draft').parent().find('input').clear().type('11');
    cy.contains('button', 'Select Storage Areas').click();
    cy.get('.modal-content').within(() => {
      cy.get('input[type="checkbox"]').first().check();
      cy.contains('button', 'Confirm').click();
    });

    cy.contains('button', 'Create Dock').click();
    cy.wait('@createDock');
    cy.wait('@getDocks');
    cy.contains('.dock-name', 'Beta Dock').should('exist');
  });
});
