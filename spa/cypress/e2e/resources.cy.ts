type QualificationResource = { code: string; name: string };
type DockResource = { id: string; dockName: string; dockLocation: string };

type ResourceTest = {
  id: string;
  code: string;
  description: string;
  typeName: string;
  isMovable: boolean;
  craneContainersPerHour: number | null;
  truckContainersPerTrip: number | null;
  truckAverageSpeedPerHour: number | null;
  status: number;
  setupTimeSeconds: number;
  formattedSetupTime: string;
  requiredQualifications: string[];
  assignedDockId: string | null;
  assignedDockDisplay: string;
  vesselVisitIds: string[];
};

describe('Resources', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let qualifications: QualificationResource[];
  let docks: DockResource[];
  let resources: ResourceTest[];
  const seedAuth = (win: Window) => {
    const domain = Cypress.env('auth0Domain') || 'dev-u13rfe31lcdkg5xx.us.auth0.com';
    const clientId = Cypress.env('auth0ClientId') || 'Gy1oOkzIbXwhBB1iAlBts6Gwr918s6eS';
    const mockToken = btoa(
      JSON.stringify({
        sub: 'auth0|resource',
        preferred_username: 'admin@portmanagement.com',
        'https://port-management/roles': ['Administrator'],
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );

    win.localStorage.setItem('USE_MOCK_AUTH', 'true');
    const oidcUser = {
      access_token: mockToken,
      id_token: mockToken,
      profile: {
        preferred_username: 'admin@portmanagement.com',
        name: 'admin@portmanagement.com',
        'https://port-management/roles': ['Administrator'],
      },
    };
    win.localStorage.setItem(
      `oidc.user:https://${domain}:${clientId}`,
      JSON.stringify(oidcUser)
    );
  };

  const resetData = () => {
    qualifications = [
      { code: 'CRANE-OP', name: 'Crane Operator' },
      { code: 'YARD-SUP', name: 'Yard Supervisor' },
    ];

    docks = [
      { id: 'dock-1', dockName: 'North Dock', dockLocation: 'Pier A' },
      { id: 'dock-2', dockName: 'South Dock', dockLocation: 'Pier B' },
    ];

    resources = [
      {
        id: 'res-1',
        code: 'STS_CRANE_01',
        description: 'STS Crane Alpha',
        typeName: 'STS_Crane',
        isMovable: false,
        craneContainersPerHour: 35,
        truckContainersPerTrip: null,
        truckAverageSpeedPerHour: null,
        status: 0,
        setupTimeSeconds: 1800,
        formattedSetupTime: '30m',
        requiredQualifications: ['CRANE-OP'],
        assignedDockId: 'dock-1',
        assignedDockDisplay: 'North Dock - Pier A',
        vesselVisitIds: [],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/resources*`, (req) => {
      const { search, kind, status } = req.query;
      let result = [...resources];

      if (typeof search === 'string' && search.trim()) {
        const term = search.toLowerCase();
        result = result.filter(
          (r) => r.code.toLowerCase().includes(term) || r.description.toLowerCase().includes(term)
        );
      }

      if (typeof kind === 'string' && kind) {
        if (kind === 'crane') {
          result = result.filter((r) => r.typeName.includes('Crane'));
        } else if (kind === 'truck') {
          result = result.filter((r) => r.typeName.includes('Truck'));
        }
      }

      if (typeof status === 'string' && status !== '') {
        result = result.filter((r) => r.status === Number(status));
      }

      req.reply(result);
    }).as('getResources');

    cy.intercept('POST', `${apiBase}/resources`, (req) => {
      const typeName = req.body.isMovable
        ? req.body.movableType === 'Truck'
          ? 'Truck'
          : 'YardCrane'
        : 'STS_Crane';
      const setupSeconds = Number(req.body.setupTimeSeconds) || 0;
      const dockId = req.body.assignedDockId || null;
      const dock = docks.find((d) => d.id === dockId);
      const newResource: ResourceTest = {
        id: `res-${Date.now()}`,
        code: req.body.code,
        description: req.body.description,
        typeName,
        isMovable: !!req.body.isMovable,
        craneContainersPerHour: req.body.craneContainersPerHour ?? null,
        truckContainersPerTrip: req.body.truckContainersPerTrip ?? null,
        truckAverageSpeedPerHour: req.body.truckAverageSpeedPerHour ?? null,
        status: 0,
        setupTimeSeconds: setupSeconds,
        formattedSetupTime: `${Math.floor(setupSeconds / 60)}m`,
        requiredQualifications: req.body.requiredQualificationCodes || [],
        assignedDockId: dockId,
        assignedDockDisplay: dock ? `${dock.dockName} - ${dock.dockLocation}` : 'No dock assigned',
        vesselVisitIds: [],
      };

      resources.push(newResource);
      req.reply(newResource);
    }).as('createResource');

    cy.intercept('GET', `${apiBase}/qualifications*`, {
      statusCode: 200,
      body: qualifications,
    }).as('getQualifications');

    cy.intercept('GET', `${apiBase}/docks*`, {
      statusCode: 200,
      body: docks,
    }).as('getDocks');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/resources', {
      onBeforeLoad: (win) => seedAuth(win),
    });
    cy.wait(['@getResources', '@getQualifications', '@getDocks'], { timeout: 20000 });
    cy.get('.resources-page', { timeout: 10000 }).should('exist');
  });

  it('shows resources list and applies filters', () => {
    cy.contains('STS_CRANE_01').should('be.visible');
    cy.get('input[placeholder="Search by code or description..."]').type('STS');
    cy.contains('button', 'Apply Filters').click();
    cy.wait('@getResources');
    cy.contains('STS_CRANE_01').should('be.visible');
  });

  it('creates a new static resource', () => {
    cy.contains('button', 'Add New Resource').click();
    cy.get('#code').type('STS_CRANE_02');
    cy.get('#description').type('STS Crane Beta');
    cy.get('#craneContainersPerHour').type('30');
    cy.get('#setupTimeSeconds').clear().type('1200');
    cy.get('#assignedDockId').select('dock-2');
    cy.get('.qualification-checkbox').first().find('input').check();

    cy.contains('button', 'Create').click();
    cy.wait('@createResource');
    cy.wait('@getResources');

    cy.contains('.success-message', 'Resource "STS_CRANE_02" created successfully!').should(
      'be.visible'
    );
    cy.contains('STS_CRANE_02').should('exist');
    cy.contains('STS Crane Beta').should('exist');
  });
});
