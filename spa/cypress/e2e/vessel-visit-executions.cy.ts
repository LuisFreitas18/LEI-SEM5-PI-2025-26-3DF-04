type VesselVisitExecution = {
  id: string;
  vesselVisitId: string;
  vesselName: string;
  actualArrivalTime: string;
  actualDepartureTime?: string;
  dockId: string;
  status: 'Ongoing' | 'Completed' | 'Cancelled';
};

describe('Vessel Visit Executions', () => {
  const apiBase = 'http://localhost:5100/api';
  let executions: VesselVisitExecution[];
  let vesselVisits: any[];
  let docks: any[];

  const resetData = () => {
    docks = [
      { id: 'dock-1', dockName: 'Dock A', dockLocation: 'North Pier' },
      { id: 'dock-2', dockName: 'Dock B', dockLocation: 'South Pier' },
    ];

    vesselVisits = [
      {
        visitId: 'VV-001',
        vesselName: 'SS Atlantis',
        expectedArrival: new Date().toISOString(),
        status: 'Scheduled',
      },
    ];

    executions = [
      {
        id: 'vve-1',
        vesselVisitId: 'VV-001',
        vesselName: 'SS Atlantis',
        actualArrivalTime: new Date().toISOString(),
        dockId: 'dock-1',
        status: 'Ongoing',
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('POST', `${apiBase}/vessel-visit-executions/search`, (req) => {
      req.reply({ success: true, data: executions });
    }).as('searchExecutions');

    cy.intercept('GET', `${apiBase}/vessel-visit-executions/statistics*`, {
      success: true,
      data: {
        totalExecutions: executions.length,
        ongoingExecutions: executions.filter((e) => e.status === 'Ongoing').length,
        completedExecutions: executions.filter((e) => e.status === 'Completed').length,
      },
    }).as('getStatistics');

    cy.intercept('GET', `${apiBase}/vessel-visits*`, {
      success: true,
      data: vesselVisits,
    }).as('getVesselVisits');

    cy.intercept('GET', `${apiBase}/docks*`, {
      success: true,
      data: docks,
    }).as('getDocks');

    cy.intercept('POST', `${apiBase}/vessel-visit-executions`, (req) => {
      const newExecution: VesselVisitExecution = {
        id: `vve-${Date.now()}`,
        vesselVisitId: req.body.vesselVisitId,
        vesselName: vesselVisits.find((v) => v.visitId === req.body.vesselVisitId)?.vesselName || 'Unknown',
        actualArrivalTime: req.body.actualArrivalTime,
        dockId: req.body.dockId,
        status: 'Ongoing',
      };
      executions.push(newExecution);
      req.reply({ success: true, data: newExecution });
    }).as('createExecution');

    cy.intercept('PUT', `${apiBase}/vessel-visit-executions/*/berth`, (req) => {
      const id = req.url.split('/')[req.url.split('/').length - 2];
      const execution = executions.find((e) => e.id === id);
      if (execution) {
        execution.dockId = req.body.dockId;
      }
      req.reply({ success: true });
    }).as('updateBerth');

    cy.intercept('PUT', `${apiBase}/vessel-visit-executions/*/complete`, (req) => {
      const id = req.url.split('/')[req.url.split('/').length - 2];
      const execution = executions.find((e) => e.id === id);
      if (execution) {
        execution.status = 'Completed';
        execution.actualDepartureTime = new Date().toISOString();
      }
      req.reply({ success: true });
    }).as('completeExecution');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/vessel-visit-executions');
    cy.wait(['@searchExecutions', '@getStatistics']);
  });

  it('displays the vessel visit executions page', () => {
    cy.contains('Vessel Visit Executions').should('be.visible');
  });

  it('lists existing executions', () => {
    cy.contains('SS Atlantis').should('be.visible');
    cy.contains('Ongoing').should('be.visible');
  });

  it('displays execution statistics', () => {
    cy.contains(/total|ongoing|completed/i).should('be.visible');
  });

  it('filters executions by vessel name', () => {
    cy.get('input[placeholder*="vessel" i]').type('Atlantis');
    cy.contains('button', /Search|Filter/i).click();
    cy.wait('@searchExecutions');
  });

  it('filters executions by date range', () => {
    const today = new Date().toISOString().split('T')[0];
    cy.get('input[type="date"]').first().type(today);
    cy.contains('button', /Search|Filter/i).click();
    cy.wait('@searchExecutions');
  });

  it('creates a new vessel visit execution', () => {
    cy.contains('button', /Create|New/i).click();

    // Fill form
    cy.get('select[name*="visit" i]').first().select('VV-001');
    cy.get('input[type="datetime-local"]').type(new Date().toISOString().slice(0, 16));
    cy.get('select[name*="dock" i]').select('dock-2');

    cy.contains('button', /Create|Start/i).click();
    cy.wait('@createExecution');
  });

  it('updates berth details', () => {
    cy.contains('SS Atlantis').parent().within(() => {
      cy.contains('button', /Update|Berth/i).click({ force: true });
    });

    cy.get('select[name*="dock" i]').select('dock-2');
    cy.contains('button', /Update|Save/i).click();
    cy.wait('@updateBerth');
  });

  it('completes an execution', () => {
    cy.contains('SS Atlantis').parent().within(() => {
      cy.contains('button', /Complete|Finish/i).click({ force: true });
    });
    cy.wait('@completeExecution');
  });

  it('switches between table and timeline views', () => {
    cy.contains('button', /Timeline|View/i).click();
    cy.get('.timeline, [class*="timeline"]').should('exist');
  });

  it('views execution details', () => {
    cy.contains('SS Atlantis').click();
    cy.contains('VV-001').should('be.visible');
    cy.contains(/Details|Information/i).should('be.visible');
  });
});
