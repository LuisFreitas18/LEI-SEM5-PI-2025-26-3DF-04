type OperationPlan = {
  id: string;
  vesselVisitId: string;
  vesselName?: string;
  startTime: string;
  endTime?: string;
  dockId?: string;
  status: 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
};

type VesselVisitWithoutPlan = {
  visitId: string;
  vesselName: string;
  expectedArrival: string;
};

describe('Unified Operation Plans', () => {
  const apiBase = 'http://localhost:5100/api';
  let operationPlans: OperationPlan[];
  let missingPlans: VesselVisitWithoutPlan[];

  const resetData = () => {
    operationPlans = [
      {
        id: 'plan-1',
        vesselVisitId: 'VV-001',
        vesselName: 'SS Atlantis',
        startTime: new Date().toISOString(),
        status: 'InProgress',
      },
      {
        id: 'plan-2',
        vesselVisitId: 'VV-002',
        vesselName: 'MV Pacific',
        startTime: new Date(Date.now() + 86400000).toISOString(),
        status: 'Pending',
      },
    ];

    missingPlans = [
      {
        visitId: 'VV-003',
        vesselName: 'HMS Explorer',
        expectedArrival: new Date(Date.now() + 172800000).toISOString(),
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('POST', `${apiBase}/operation-plans/search`, (req) => {
      req.reply({
        success: true,
        data: operationPlans,
        count: operationPlans.length,
      });
    }).as('searchPlans');

    cy.intercept('GET', `${apiBase}/operation-plans/missing*`, (req) => {
      req.reply({
        success: true,
        data: missingPlans,
      });
    }).as('getMissingPlans');

    cy.intercept('POST', `${apiBase}/operation-plans/regenerate-missing`, (req) => {
      // Simulate regeneration
      const newPlans = missingPlans.map((mp) => ({
        id: `plan-${Date.now()}-${Math.random()}`,
        vesselVisitId: mp.visitId,
        vesselName: mp.vesselName,
        startTime: mp.expectedArrival,
        status: 'Pending' as const,
      }));
      operationPlans.push(...newPlans);
      req.reply({
        success: true,
        generatedCount: newPlans.length,
        visitIds: missingPlans.map((mp) => mp.visitId),
      });
    }).as('regeneratePlans');

    cy.intercept('PUT', `${apiBase}/operation-plans/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      const planIndex = operationPlans.findIndex((p) => p.id === id);
      if (planIndex >= 0) {
        operationPlans[planIndex] = { ...operationPlans[planIndex], ...req.body };
      }
      req.reply({ success: true, data: operationPlans[planIndex] });
    }).as('updatePlan');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/operation-plans');
    cy.wait('@searchPlans');
  });

  it('displays the operation plans page', () => {
    cy.contains('Operation Plans').should('be.visible');
  });

  it('lists existing operation plans in search tab', () => {
    cy.contains('SS Atlantis').should('be.visible');
    cy.contains('MV Pacific').should('be.visible');
  });

  it('filters plans by vessel visit id', () => {
    cy.get('input[placeholder*="Visit" i]').type('VV-001');
    cy.contains('button', /Search/i).click();
    cy.wait('@searchPlans');
    cy.contains('SS Atlantis').should('be.visible');
  });

  it('filters plans by date range', () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    cy.get('input[type="date"]').first().type(tomorrow);
    cy.contains('button', /Search/i).click();
    cy.wait('@searchPlans');
  });

  it('switches to missing plans tab', () => {
    cy.contains('button', /Missing/i).click();
    cy.wait('@getMissingPlans');
    cy.contains('HMS Explorer').should('be.visible');
  });

  it('regenerates missing plans', () => {
    cy.contains('button', /Missing/i).click();
    cy.wait('@getMissingPlans');

    cy.contains('button', /Regenerate|Generate/i).click();

    // Select algorithm
    cy.get('select[name*="algorithm"]').select('optimal');
    cy.contains('button', /Confirm|Generate/i).click();

    cy.wait('@regeneratePlans');
    cy.contains(/generated|success/i).should('be.visible');
  });

  it('edits an operation plan', () => {
    cy.contains('SS Atlantis').parent().within(() => {
      cy.contains('button', /Edit/i).click();
    });

    // Change dock or time
    cy.get('input[type="datetime-local"]').first().clear().type('2025-01-15T10:00');
    cy.contains('button', /Save|Update/i).click();
    cy.wait('@updatePlan');
  });

  it('views plan details', () => {
    cy.contains('SS Atlantis').click();
    cy.contains('VV-001').should('be.visible');
    cy.contains(/Details|Information/i).should('be.visible');
  });

  it('sorts plans by start time', () => {
    cy.get('select[name*="sort"]').select('startTime');
    cy.contains('button', /Search/i).click();
    cy.wait('@searchPlans');
  });
});
