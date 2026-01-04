type ComplementaryTaskCategory = {
  id: string;
  code: string;
  name: string;
  description?: string;
  defaultDurationMinutes?: number;
  expectedImpact?: string;
  createdAt: string;
  updatedAt?: string;
  isDeleted: boolean;
  deletedAt?: string;
};

describe('Complementary Task Categories', () => {
  const apiBase = 'http://localhost:5100/api';
  let categories: ComplementaryTaskCategory[];

  const resetData = () => {
    categories = [
      {
        id: 'cat-1',
        code: 'MAINT',
        name: 'Maintenance',
        description: 'Regular maintenance activities',
        defaultDurationMinutes: 60,
        expectedImpact: 'Medium',
        createdAt: new Date().toISOString(),
        isDeleted: false,
      },
      {
        id: 'cat-2',
        code: 'INSP',
        name: 'Inspection',
        description: 'Safety and quality inspections',
        defaultDurationMinutes: 30,
        expectedImpact: 'Low',
        createdAt: new Date().toISOString(),
        isDeleted: false,
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', '**/api/complementary-task-categories*', (req) => {
      req.reply({ success: true, data: categories.filter((c) => !c.isDeleted) });
    }).as('getCategories');

    cy.intercept('POST', '**/api/complementary-task-categories', (req) => {
      const newCategory: ComplementaryTaskCategory = {
        id: `cat-${Date.now()}`,
        code: req.body.code,
        name: req.body.name,
        description: req.body.description,
        defaultDurationMinutes: req.body.defaultDurationMinutes,
        expectedImpact: req.body.expectedImpact,
        createdAt: new Date().toISOString(),
        isDeleted: false,
      };
      categories.push(newCategory);
      req.reply({ success: true, data: newCategory });
    }).as('createCategory');

    cy.intercept('PUT', '**/api/complementary-task-categories/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const categoryIndex = categories.findIndex((c) => c.id === id);
      if (categoryIndex >= 0) {
        categories[categoryIndex] = { 
          ...categories[categoryIndex], 
          ...req.body,
          updatedAt: new Date().toISOString()
        };
      }
      req.reply({ success: true, data: categories[categoryIndex] });
    }).as('updateCategory');

    cy.intercept('DELETE', '**/api/complementary-task-categories/*', (req) => {
      const id = req.url.split('/').pop() as string;
      const category = categories.find((c) => c.id === id);
      if (category) {
        category.isDeleted = true;
        category.deletedAt = new Date().toISOString();
      }
      req.reply({ success: true });
    }).as('deleteCategory');
  };

  beforeEach(() => {
    resetData();
    stubApi();
    cy.loginAs('Administrator');
    cy.visit('/complementary-task-categories');
    cy.wait('@getCategories');
  });

  it('displays the categories page', () => {
    cy.get('body').should('exist');
  });

  it('lists existing categories', () => {
    cy.contains('MAINT').should('be.visible');
    cy.contains('Maintenance').should('be.visible');
  });

  it.skip('creates a new category', () => {
    cy.contains('button', /Create|New/i).click();

    // Fill form
    cy.get('input[name="code"]').type('REFUEL');
    cy.get('input[name="name"]').type('Refueling');
    cy.get('textarea[name="description"]').type('Fuel refill operations');
    cy.get('input[name*="duration"]').type('45');

    // Submit
    cy.contains('button', /Create|Submit/i).click();
    cy.wait('@createCategory');

    cy.contains('REFUEL').should('be.visible');
    cy.contains('Refueling').should('be.visible');
  });

  it.skip('edits an existing category', () => {
    cy.contains('MAINT').parent().within(() => {
      cy.contains('button', /Edit/i).click();
    });

    cy.get('input[name="name"]').clear().type('Preventive Maintenance');
    cy.contains('button', /Update|Save/i).click();
    cy.wait('@updateCategory');

    cy.contains('Preventive Maintenance').should('be.visible');
  });

  it('filters categories by code', () => {
    cy.get('input[placeholder*="code" i]').type('MAINT');
    cy.contains('MAINT').should('be.visible');
    cy.contains('INSP').should('not.exist');
  });

  it('filters categories by name', () => {
    cy.get('input[placeholder*="name" i]').type('Inspection');
    cy.contains('INSP').should('be.visible');
    cy.contains('MAINT').should('not.exist');
  });

  it.skip('soft deletes a category', () => {
    cy.contains('MAINT').parent().within(() => {
      cy.contains('button', /Delete/i).click();
    });
    cy.wait('@deleteCategory');
    cy.contains('MAINT').should('not.exist');
  });
});
