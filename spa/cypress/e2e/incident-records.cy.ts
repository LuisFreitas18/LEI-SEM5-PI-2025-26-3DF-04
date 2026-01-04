type IncidentType = {
  id: string;
  code: string;
  name: string;
  description: string;
  severity: 'Minor' | 'Moderate' | 'Major' | 'Critical';
  isParent: boolean;
  parentIncidentTypeId?: string;
  isDeleted?: boolean;
};

type IncidentRecord = {
  id: string;
  incidentTypeId: string;
  incidentTypeCode?: string;
  incidentTypeName?: string;
  severityLevel: 'Minor' | 'Moderate' | 'Major' | 'Critical';
  description: string;
  startTime: string;
  endTime?: string;
  status: 'Active' | 'Resolved' | 'Investigating';
  affectedVVEs?: string[];
};

describe('Incident Records', () => {
  const apiBase = 'http://localhost:5100/api';
  let incidents: IncidentRecord[];
  let incidentTypes: IncidentType[];
  let vesselVisitExecutions: any[];

  const resetData = () => {
    incidentTypes = [
      {
        id: 'type-1',
        code: 'EQ-FAIL',
        name: 'Equipment Failure',
        description: 'Equipment malfunction',
        severity: 'Major',
        isParent: true,
        isDeleted: false,
      },
      {
        id: 'type-2',
        code: 'WEATHER',
        name: 'Weather Delay',
        description: 'Adverse weather conditions',
        severity: 'Moderate',
        isParent: true,
        isDeleted: false,
      },
    ];

    vesselVisitExecutions = [
      { id: 'vve-1', vesselVisitId: 'VV-001', vesselName: 'SS Atlantis' },
      { id: 'vve-2', vesselVisitId: 'VV-002', vesselName: 'MV Pacific' },
    ];

    incidents = [
      {
        id: 'incident-1',
        incidentTypeId: 'type-1',
        incidentTypeCode: 'EQ-FAIL',
        incidentTypeName: 'Equipment Failure',
        severityLevel: 'Major',
        description: 'Crane malfunction at Dock A',
        startTime: new Date().toISOString(),
        status: 'Active',
        affectedVVEs: ['vve-1'],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/incident-records*`, (req) => {
      req.reply({ success: true, data: incidents });
    }).as('getIncidents');

    cy.intercept('GET', `${apiBase}/incident-records/types*`, {
      success: true,
      data: incidentTypes.filter((t) => !t.isDeleted),
    }).as('getIncidentTypes');

    cy.intercept('POST', `${apiBase}/vessel-visit-executions/search*`, {
      success: true,
      data: vesselVisitExecutions,
    }).as('getVVEs');

    cy.intercept('GET', `${apiBase}/incident-records/vve-mapping*`, {
      success: true,
      data: new Map(vesselVisitExecutions.map((v) => [v.id, v.vesselVisitId])),
    }).as('getVVEMapping');

    cy.intercept('POST', `${apiBase}/incident-records`, (req) => {
      const newIncident: IncidentRecord = {
        id: `incident-${Date.now()}`,
        incidentTypeId: req.body.incidentTypeId,
        incidentTypeCode: incidentTypes.find((t) => t.id === req.body.incidentTypeId)?.code,
        incidentTypeName: incidentTypes.find((t) => t.id === req.body.incidentTypeId)?.name,
        severityLevel: req.body.severityLevel,
        description: req.body.description,
        startTime: req.body.startTime,
        status: 'Active',
        affectedVVEs: [],
      };
      incidents.push(newIncident);
      req.reply({ success: true, data: newIncident });
    }).as('createIncident');

    cy.intercept('PUT', `${apiBase}/incident-records/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      const incidentIndex = incidents.findIndex((i) => i.id === id);
      if (incidentIndex >= 0) {
        incidents[incidentIndex] = { ...incidents[incidentIndex], ...req.body };
      }
      req.reply({ success: true, data: incidents[incidentIndex] });
    }).as('updateIncident');

    cy.intercept('PUT', `${apiBase}/incident-records/*/resolve`, (req) => {
      const id = req.url.split('/')[req.url.split('/').length - 2];
      const incident = incidents.find((i) => i.id === id);
      if (incident) {
        incident.status = 'Resolved';
        incident.endTime = new Date().toISOString();
      }
      req.reply({ success: true });
    }).as('resolveIncident');

    cy.intercept('POST', `${apiBase}/incident-records/*/associate-vves`, (req) => {
      const id = req.url.split('/')[req.url.split('/').length - 2];
      const incident = incidents.find((i) => i.id === id);
      if (incident) {
        incident.affectedVVEs = req.body.vveIds || [];
      }
      req.reply({ success: true });
    }).as('associateVVEs');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/incident-records');
    cy.wait(['@getIncidents', '@getIncidentTypes']);
  });

  it('displays the incident records page', () => {
    cy.contains('Incident Records').should('be.visible');
  });

  it('lists existing incidents', () => {
    cy.contains('Crane malfunction').should('be.visible');
    cy.contains('Active').should('be.visible');
  });

  it('highlights active incidents', () => {
    cy.contains('Active').should('be.visible');
    cy.get('[class*="active"], .status-active, [data-status="Active"]').should('exist');
  });

  it('creates a new incident', () => {
    cy.contains('button', /Create|New|Record/i).click();

    // Fill form
    cy.get('select[name*="type"]').first().select('type-2');
    cy.get('select[name*="severity"]').select('Moderate');
    cy.get('textarea[name*="description"]').type('Heavy rain causing delays');
    cy.get('input[type="datetime-local"]').type(new Date().toISOString().slice(0, 16));

    cy.contains('button', /Create|Submit/i).click();
    cy.wait('@createIncident');

    cy.contains('Heavy rain').should('be.visible');
  });

  it('filters incidents by severity', () => {
    cy.get('select[name*="severity"]').select('Major');
    cy.contains('button', /Search|Filter/i).click();
    cy.contains('Crane malfunction').should('be.visible');
  });

  it('filters incidents by status', () => {
    cy.get('select[name*="status"]').select('Active');
    cy.contains('button', /Search|Filter/i).click();
    cy.contains('Active').should('be.visible');
  });

  it('filters incidents by date range', () => {
    const today = new Date().toISOString().split('T')[0];
    cy.get('input[type="date"]').first().type(today);
    cy.contains('button', /Search|Filter/i).click();
  });

  it('associates VVEs to an incident', () => {
    cy.contains('Crane malfunction').parent().within(() => {
      cy.contains('button', /Associate|VVE/i).click({ force: true });
    });

    // Select VVEs
    cy.get('input[type="checkbox"]').first().check();
    cy.contains('button', /Associate|Confirm/i).click();
    cy.wait('@associateVVEs');
  });

  it('resolves an incident', () => {
    cy.contains('Crane malfunction').parent().within(() => {
      cy.contains('button', /Resolve|Complete/i).click({ force: true });
    });
    cy.wait('@resolveIncident');
  });

  it('views incident details', () => {
    cy.contains('Crane malfunction').click();
    cy.contains('Equipment Failure').should('be.visible');
    cy.contains(/Details|Information/i).should('be.visible');
  });

  it('clears filters', () => {
    cy.get('select[name*="severity"]').select('Major');
    cy.contains('button', /Clear|Reset/i).click();
  });
});
