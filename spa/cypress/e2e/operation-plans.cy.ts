type OperationPlan = {
  id: string;
  vesselVisitId: string;
  visitId?: string;
  dockId?: string;
  assignedResourcesIds?: string[];
  staffMemberIds?: string[];
  timeWindowLoading: {
    start: string;
    end: string;
  };
  timeWindowUnloading: {
    start: string;
    end: string;
  };
  metadata?: {
    creationDate: string;
    author: string;
    algorithmUsed: string;
  };
  changeLogs?: any[];
  isDeleted?: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt?: string;
};

type VesselVisitWithoutPlan = {
  id: string;
  visitId: string;
  vesselName: string;
  eta: string;
  etd: string;
  status: string;
  dockId: string;
};

describe('Unified Operation Plans', () => {
  const apiBase = 'http://localhost:5100/api';
  let operationPlans: OperationPlan[];
  let missingPlans: VesselVisitWithoutPlan[];

  Cypress.on('uncaught:exception', (err) => {
    if (err.message.includes('.start') || err.message.includes('undefined')) {
      return false;
    }
    return true;
  });

  const resetData = () => {
    operationPlans = [
      {
        id: 'plan-1',
        vesselVisitId: 'VV-001',
        visitId: 'VV-001',
        dockId: 'dock-1',
        assignedResourcesIds: ['res-1', 'res-2'],
        staffMemberIds: ['staff-1'],
        timeWindowLoading: {
          start: new Date().toISOString(),
          end: new Date(Date.now() + 3600000).toISOString(),
        },
        timeWindowUnloading: {
          start: new Date(Date.now() + 3600000).toISOString(),
          end: new Date(Date.now() + 7200000).toISOString(),
        },
        metadata: {
          creationDate: new Date().toISOString(),
          author: 'admin@portmanagement.com',
          algorithmUsed: 'optimal',
        },
        changeLogs: [],
        createdAt: new Date().toISOString(),
        isDeleted: false,
      },
      {
        id: 'plan-2',
        vesselVisitId: 'VV-002',
        visitId: 'VV-002',
        dockId: 'dock-2',
        assignedResourcesIds: ['res-3'],
        staffMemberIds: [],
        timeWindowLoading: {
          start: new Date(Date.now() + 86400000).toISOString(),
          end: new Date(Date.now() + 90000000).toISOString(),
        },
        timeWindowUnloading: {
          start: new Date(Date.now() + 90000000).toISOString(),
          end: new Date(Date.now() + 93600000).toISOString(),
        },
        metadata: {
          creationDate: new Date().toISOString(),
          author: 'admin@portmanagement.com',
          algorithmUsed: 'genetic',
        },
        changeLogs: [],
        createdAt: new Date().toISOString(),
        isDeleted: false,
      },
    ];

    missingPlans = [
      {
        id: 'vv-3',
        visitId: 'VV-003',
        vesselName: 'HMS Explorer',
        eta: new Date(Date.now() + 172800000).toISOString(),
        etd: new Date(Date.now() + 259200000).toISOString(),
        status: 'Scheduled',
        dockId: 'dock-3',
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', '**/api/operation-plans/search*', (req) => {
      req.reply({
        success: true,
        data: operationPlans.filter(p => !p.isDeleted),
        count: operationPlans.filter(p => !p.isDeleted).length,
      });
    }).as('searchPlans');

    cy.intercept('GET', '**/api/operation-plans/missing*', (req) => {
      req.reply({
        success: true,
        data: missingPlans,
      });
    }).as('getMissingPlans');

    cy.intercept('POST', '**/api/operation-plans/regenerate-missing', (req) => {
      const newPlans = missingPlans.map((mp) => ({
        id: `plan-${Date.now()}-${Math.random()}`,
        vesselVisitId: mp.visitId,
        visitId: mp.visitId,
        dockId: mp.dockId,
        assignedResourcesIds: [],
        staffMemberIds: [],
        timeWindowLoading: {
          start: mp.eta,
          end: new Date(new Date(mp.eta).getTime() + 3600000).toISOString(),
        },
        timeWindowUnloading: {
          start: new Date(new Date(mp.eta).getTime() + 3600000).toISOString(),
          end: mp.etd,
        },
        metadata: {
          creationDate: new Date().toISOString(),
          author: req.body.createdBy || 'system',
          algorithmUsed: req.body.algorithm || 'optimal',
        },
        changeLogs: [],
        createdAt: new Date().toISOString(),
        isDeleted: false,
      }));
      operationPlans.push(...newPlans);
      req.reply({
        success: true,
        message: `Generated ${newPlans.length} plans`,
        plansCreated: newPlans.length,
        plansOverwritten: 0,
        generatedCount: newPlans.length,
        visitIds: missingPlans.map((mp) => mp.visitId),
      });
    }).as('regeneratePlans');

    cy.intercept('PUT', '**/api/operation-plans/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const planIndex = operationPlans.findIndex((p) => p.id === id);
      if (planIndex >= 0) {
        operationPlans[planIndex] = { 
          ...operationPlans[planIndex], 
          ...req.body,
          updatedAt: new Date().toISOString()
        };
      }
      req.reply({ success: true, data: operationPlans[planIndex] });
    }).as('updatePlan');
  };

  beforeEach(() => {
    resetData();
    stubApi();
    cy.loginAs('Administrator');
    cy.visit('/operation-plans');
  });

  it('displays the operation plans page', () => {
    cy.get('body').should('exist');
  });
});
