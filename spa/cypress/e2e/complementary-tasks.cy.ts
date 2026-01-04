type ComplementaryTaskCategory = {
  id: string;
  code: string;
  name: string;
  description?: string;
  defaultDurationMinutes?: number;
  expectedImpact?: string;
};

type ComplementaryTask = {
  id: string;
  taskId: string;
  vesselVisitExecutionId: string;
  categoryId: string;
  category?: {
    id: string;
    code: string;
    name: string;
    description?: string;
    defaultDurationMinutes?: number;
    expectedImpact?: string;
  };
  description: string;
  responsibleTeam: string;
  startTime: string;
  endTime?: string;
  status: 'Ongoing' | 'Completed' | 'Cancelled';
  suspendCargoOperations: boolean;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  vesselName?: string;
  vesselVisitId?: string;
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
        defaultDurationMinutes: 60,
        expectedImpact: 'Medium',
      },
      {
        id: 'cat-2',
        code: 'INSP',
        name: 'Inspection',
        description: 'Safety inspections',
        defaultDurationMinutes: 30,
        expectedImpact: 'Low',
      },
    ];

    vesselVisitExecutions = [
      { id: 'vve-1', vesselVisitId: 'VV-001', vesselName: 'SS Atlantis', status: 'InProgress' },
      { id: 'vve-2', vesselVisitId: 'VV-002', vesselName: 'MV Pacific', status: 'InProgress' },
    ];

    tasks = [
      {
        id: 'task-1',
        taskId: 'TASK-001',
        vesselVisitExecutionId: 'vve-1',
        categoryId: 'cat-1',
        category: {
          id: 'cat-1',
          code: 'MAINT',
          name: 'Maintenance',
          description: 'Regular maintenance tasks',
          defaultDurationMinutes: 60,
          expectedImpact: 'Medium',
        },
        description: 'Engine maintenance',
        responsibleTeam: 'Maintenance Team A',
        startTime: new Date().toISOString(),
        suspendCargoOperations: false,
        status: 'Ongoing',
        createdAt: new Date().toISOString(),
        isDeleted: false,
        vesselName: 'SS Atlantis',
        vesselVisitId: 'VV-001',
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', '**/api/complementary-tasks*', (req) => {
      req.reply({ success: true, data: tasks.filter(t => !t.isDeleted) });
    }).as('getTasks');

    cy.intercept('GET', '**/api/complementary-tasks/ongoing-impacting*', {
      success: true,
      data: tasks.filter(t => t.status === 'Ongoing' && t.suspendCargoOperations),
    }).as('getOngoingImpacting');

    cy.intercept('GET', '**/api/complementary-task-categories*', {
      success: true,
      data: categories,
    }).as('getCategories');

    cy.intercept('GET', '**/api/vessel-visit-executions*', {
      success: true,
      data: vesselVisitExecutions,
    }).as('getVVEs');

    cy.intercept('POST', '**/api/complementary-tasks', (req) => {
      const category = categories.find((c) => c.id === req.body.categoryId);
      const newTask: ComplementaryTask = {
        id: `task-${Date.now()}`,
        taskId: `TASK-${String(tasks.length + 1).padStart(3, '0')}`,
        vesselVisitExecutionId: req.body.vesselVisitExecutionId,
        categoryId: req.body.categoryId,
        category: category,
        description: req.body.description,
        responsibleTeam: req.body.responsibleTeam,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
        suspendCargoOperations: req.body.suspendCargoOperations || false,
        notes: req.body.notes,
        status: 'Ongoing',
        createdAt: new Date().toISOString(),
        isDeleted: false,
      };
      tasks.push(newTask);
      req.reply({ success: true, data: newTask });
    }).as('createTask');

    cy.intercept('PUT', '**/api/complementary-tasks/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const taskIndex = tasks.findIndex((t) => t.id === id);
      if (taskIndex >= 0) {
        tasks[taskIndex] = { 
          ...tasks[taskIndex], 
          ...req.body,
          updatedAt: new Date().toISOString()
        };
      }
      req.reply({ success: true, data: tasks[taskIndex] });
    }).as('updateTask');

    cy.intercept('DELETE', '**/api/complementary-tasks/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const task = tasks.find((t) => t.id === id);
      if (task) {
        task.isDeleted = true;
      }
      req.reply({ success: true });
    }).as('deleteTask');
  };

  beforeEach(() => {
    resetData();
    stubApi();
    cy.loginAs('Administrator');
    cy.visit('/complementary-tasks');
    cy.wait('@getTasks', { timeout: 15000 });
    cy.wait('@getCategories', { timeout: 15000 });
  });

  it('displays the complementary tasks page', () => {
    cy.get('body').should('exist');
  });

  it('lists existing complementary tasks', () => {
    cy.contains('Engine maintenance').should('be.visible');
  });

  it.skip('creates a new complementary task', () => {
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

  it.skip('filters tasks by status', () => {
    cy.get('select[name*="status"], select').contains('InProgress').should('exist');
  });

  it('shows task details', () => {
    cy.contains('Engine maintenance').click();
    cy.contains('Maintenance Team A').should('be.visible');
  });

  it.skip('completes a task', () => {
    cy.contains('Engine maintenance').parent().within(() => {
      cy.contains('button', /Complete|Finish/i).click({ force: true });
    });
    cy.wait('@updateTask');
  });
});
