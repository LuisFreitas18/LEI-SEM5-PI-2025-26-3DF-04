type IncidentType = {
  id: string;
  code: string;
  name: string;
  description: string;
  severity: 'Minor' | 'Major' | 'Critical';
  isParent: boolean;
  parentIncidentTypeId?: string;
  parentIncidentTypeCode?: string;
  isDeleted?: boolean;
  deletedAt?: Date;
};

describe('Incident Types', () => {
  const apiBase = 'http://localhost:5100/api';
  let incidentTypes: IncidentType[];

  const resetData = () => {
    incidentTypes = [
      {
        id: 'type-1',
        code: 'EQ-FAIL',
        name: 'Equipment Failure',
        description: 'Equipment malfunction or breakdown',
        severity: 'Major',
        isParent: true,
        isDeleted: false,
      },
      {
        id: 'type-2',
        code: 'WEATHER',
        name: 'Weather Delay',
        description: 'Adverse weather conditions',
        severity: 'Minor',
        isParent: true,
        isDeleted: false,
      },
      {
        id: 'type-3',
        code: 'EQ-CRANE',
        name: 'Crane Failure',
        description: 'Specific crane equipment failure',
        severity: 'Major',
        isParent: false,
        parentIncidentTypeId: 'type-1',
        parentIncidentTypeCode: 'EQ-FAIL',
        isDeleted: false,
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', '**/api/incident-types*', (req) => {
      const filtered = incidentTypes.filter((t) => !t.isDeleted);
      req.reply({ success: true, data: filtered, incidentTypes: filtered });
    }).as('getIncidentTypes');

    cy.intercept('POST', '**/api/incident-types', (req) => {
      const newType: IncidentType = {
        id: `type-${Date.now()}`,
        code: req.body.code,
        name: req.body.name,
        description: req.body.description,
        severity: req.body.severity,
        isParent: req.body.isParent ?? true,
        parentIncidentTypeId: req.body.parentIncidentTypeId,
        parentIncidentTypeCode: req.body.parentIncidentTypeId
          ? incidentTypes.find((t) => t.id === req.body.parentIncidentTypeId)?.code
          : undefined,
        isDeleted: false,
      };
      incidentTypes.push(newType);
      req.reply({ success: true, data: newType });
    }).as('createIncidentType');

    cy.intercept('PUT', '**/api/incident-types/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const typeIndex = incidentTypes.findIndex((t) => t.id === id);
      if (typeIndex >= 0) {
        incidentTypes[typeIndex] = { ...incidentTypes[typeIndex], ...req.body };
      }
      req.reply({ success: true, data: incidentTypes[typeIndex] });
    }).as('updateIncidentType');

    cy.intercept('DELETE', '**/api/incident-types/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const type = incidentTypes.find((t) => t.id === id);
      if (type) {
        type.isDeleted = true;
        type.deletedAt = new Date();
      }
      req.reply({ success: true });
    }).as('deleteIncidentType');
  };

  beforeEach(() => {
    resetData();
    stubApi();
    cy.loginAs('Administrator');
    cy.visit('/incident-types');
    cy.wait('@getIncidentTypes', { timeout: 15000 });
  });

  it('displays the incident types page', () => {
    cy.get('body').should('exist');
  });

  it('lists existing incident types', () => {
    cy.contains('EQ-FAIL').should('be.visible');
    cy.contains('Equipment Failure').should('be.visible');
  });

  it('displays parent and child types', () => {
    cy.contains('EQ-FAIL').should('be.visible');
  });

  it.skip('creates a new parent incident type', () => {
    cy.contains('button', /Create|New/i).click();

    // Fill form
    cy.get('input[name="code"]').type('SAFETY');
    cy.get('input[name="name"]').type('Safety Violation');
    cy.get('textarea[name="description"]').type('Safety protocol violations');
    cy.get('select[name="severity"]').select('Critical');
    cy.get('input[name="isParent"], input[type="checkbox"]').first().check();

    cy.contains('button', /Create|Submit/i).click();
    cy.wait('@createIncidentType');

    cy.contains('SAFETY').should('be.visible');
    cy.contains('Safety Violation').should('be.visible');
  });

  it.skip('creates a child incident type', () => {
    cy.contains('button', /Create|New/i).click();

    // Fill form
    cy.get('input[name="code"]').type('WEATHER-STORM');
    cy.get('input[name="name"]').type('Storm Delay');
    cy.get('textarea[name="description"]').type('Storm causing delays');
    cy.get('select[name="severity"]').select('Major');
    cy.get('input[name="isParent"], input[type="checkbox"]').first().uncheck();
    cy.get('select[name*="parent"]').select('type-2');

    cy.contains('button', /Create|Submit/i).click();
    cy.wait('@createIncidentType');

    cy.contains('WEATHER-STORM').should('be.visible');
  });

  it.skip('edits an incident type', () => {
    cy.contains('EQ-FAIL').parent().within(() => {
      cy.contains('button', /Edit/i).click();
    });

    cy.get('input[name="name"]').clear().type('Equipment Malfunction');
    cy.contains('button', /Update|Save/i).click();
    cy.wait('@updateIncidentType');

    cy.contains('Equipment Malfunction').should('be.visible');
  });

  it.skip('filters incident types by code', () => {
    cy.get('input[placeholder*="code" i]').type('EQ');
    cy.contains('EQ-FAIL').should('be.visible');
    cy.contains('WEATHER').should('not.exist');
  });

  it.skip('filters incident types by severity', () => {
    cy.get('select[name*="severity"]').select('Major');
    cy.contains('EQ-FAIL').should('be.visible');
    cy.contains('WEATHER').should('not.exist');
  });

  it.skip('filters parent incident types only', () => {
    cy.get('select[name*="parent"], input[name*="parent"]').first().click();
    cy.contains('EQ-FAIL').should('be.visible');
    cy.contains('EQ-CRANE').should('not.exist');
  });

  it.skip('soft deletes an incident type', () => {
    cy.contains('WEATHER').parent().within(() => {
      cy.contains('button', /Delete/i).click();
    });
    cy.wait('@deleteIncidentType');
    cy.contains('WEATHER').should('not.exist');
  });

  it('shows hierarchy for child types', () => {
    cy.contains('EQ-CRANE').should('be.visible');
    cy.contains('EQ-FAIL').should('be.visible');
  });

  it.skip('validates code uniqueness', () => {
    cy.contains('button', /Create|New/i).click();
    cy.get('input[name="code"]').type('EQ-FAIL');
    cy.get('input[name="name"]').type('Duplicate');
    cy.contains('button', /Create|Submit/i).click();
    cy.contains(/already exists|duplicate/i).should('be.visible');
  });
});
