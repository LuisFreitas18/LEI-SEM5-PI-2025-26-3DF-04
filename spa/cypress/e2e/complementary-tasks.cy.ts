type ComplementaryTaskCategory = {
  id: string;
  code: string;
  name: string;
  description: string;
};

type ComplementaryTask = {
  id: string;
  vesselVisitExecutionId: string;
  categoryId: string;
  categoryCode?: string;
  categoryName?: string;
  description: string;
  responsibleTeam: string;
  startTime: string;
  endTime?: string;
  suspendCargoOperations: boolean;
  notes?: string;
  status: 'Pending' | 'InProgress' | 'Completed' | 'Cancelled';
};

describe('Complementary Tasks', () => {
  const apiBase = 'http://localhost:5100/api';
  let tasks: ComplementaryTask[];
  let categories: ComplementaryTaskCategory[];
  let vesselVisitExecutions: any[];

  const resetData = () => {
    categories = [
      {
        id: 'cat-1',
        code: 'MAINT',
        name: 'Maintenance',
        description: 'Regular maintenance tasks',
      },
      {
        id: 'cat-2',
        code: 'INSP',
        name: 'Inspection',
        description: 'Safety inspections',
      },
    ];

    vesselVisitExecutions = [
      { id: 'vve-1', vesselVisitId: 'VV-001', vesselName: 'SS Atlantis' },
      { id: 'vve-2', vesselVisitId: 'VV-002', vesselName: 'MV Pacific' },
    ];

    tasks = [
      {
        id: 'task-1',
        vesselVisitExecutionId: 'vve-1',
        categoryId: 'cat-1',
        categoryCode: 'MAINT',
        categoryName: 'Maintenance',
        description: 'Engine maintenance',
        responsibleTeam: 'Maintenance Team A',
        startTime: new Date().toISOString(),
        suspendCargoOperations: false,
        status: 'InProgress',
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/complementary-tasks*`, (req) => {
      req.reply({ success: true, data: tasks });
    }).as('getTasks');

    cy.intercept('GET', `${apiBase}/complementary-tasks/ongoing-impacting*`, {
      success: true,
      data: [],
    }).as('getOngoingImpacting');

    cy.intercept('GET', `${apiBase}/complementary-task-categories*`, {
      success: true,
      data: categories,
    }).as('getCategories');

    cy.intercept('GET', `${apiBase}/vessel-visit-executions/search*`, {
      success: true,
      data: vesselVisitExecutions,
    }).as('getVVEs');

    cy.intercept('POST', `${apiBase}/complementary-tasks`, (req) => {
      const newTask: ComplementaryTask = {
        id: `task-${Date.now()}`,
        vesselVisitExecutionId: req.body.vesselVisitExecutionId,
        categoryId: req.body.categoryId,
        categoryCode: categories.find((c) => c.id === req.body.categoryId)?.code,
        categoryName: categories.find((c) => c.id === req.body.categoryId)?.name,
        description: req.body.description,
        responsibleTeam: req.body.responsibleTeam,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        suspendCargoOperations: req.body.suspendCargoOperations || false,
        notes: req.body.notes,
        status: 'Pending',
      };
      tasks.push(newTask);
      req.reply({ success: true, data: newTask });
    }).as('createTask');

    cy.intercept('PUT', `${apiBase}/complementary-tasks/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      const taskIndex = tasks.findIndex((t) => t.id === id);
      if (taskIndex >= 0) {
        tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
      }
      req.reply({ success: true, data: tasks[taskIndex] });
    }).as('updateTask');

    cy.intercept('DELETE', `${apiBase}/complementary-tasks/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      tasks = tasks.filter((t) => t.id !== id);
      req.reply({ success: true });
    }).as('deleteTask');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/complementary-tasks');
    cy.wait(['@getTasks', '@getCategories']);
  });

  it('displays the complementary tasks page', () => {
    cy.contains('Complementary Tasks').should('be.visible');
  });

  it('lists existing complementary tasks', () => {
    cy.contains('Engine maintenance').should('be.visible');
    cy.contains('Maintenance Team A').should('be.visible');
  });

  it('creates a new complementary task', () => {
    cy.contains('button', /Create|New/i).click();

    // Fill form
    cy.get('select').first().select('vve-1');
    cy.get('select').eq(1).select('cat-2');
    cy.get('textarea, input[name*="description"]').first().type('Safety inspection required');
    cy.get('input[name*="responsibleTeam"], input[name*="team"]').type('Safety Team B');

    // Submit
    cy.contains('button', /Create|Submit/i).click();
    cy.wait('@createTask');

    cy.contains('Safety inspection required').should('be.visible');
  });

  it('filters tasks by status', () => {
    cy.get('select[name*="status"], select').contains('InProgress').should('exist');
  });

  it('shows task details', () => {
    cy.contains('Engine maintenance').click();
    cy.contains('Maintenance Team A').should('be.visible');
  });

  it('completes a task', () => {
    cy.contains('Engine maintenance').parent().within(() => {
      cy.contains('button', /Complete|Finish/i).click({ force: true });
    });
    cy.wait('@updateTask');
  });
});
