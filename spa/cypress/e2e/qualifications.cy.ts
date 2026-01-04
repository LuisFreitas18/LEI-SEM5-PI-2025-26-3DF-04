type QualificationTest = { code: string; name: string };

describe('Qualifications', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let qualifications: QualificationTest[];

  const resetData = () => {
    qualifications = [
      { code: 'CRANE-OP', name: 'Crane Operator License' },
      { code: 'YARD-SUP', name: 'Yard Supervisor' },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/qualifications*`, (req) => {
      const { search } = req.query;
      const term = typeof search === 'string' ? search.toLowerCase() : '';
      const result = term
        ? qualifications.filter(
            (q) => q.code.toLowerCase().includes(term) || q.name.toLowerCase().includes(term)
          )
        : qualifications;
      req.reply(result);
    }).as('getQualifications');

    cy.intercept('POST', `${apiBase}/qualifications`, (req) => {
      const newQualification: QualificationTest = {
        code: (req.body.code as string).toUpperCase(),
        name: req.body.name,
      };
      qualifications.push(newQualification);
      req.reply(newQualification);
    }).as('createQualification');

    cy.intercept('PUT', `${apiBase}/qualifications/*`, (req) => {
      const code = req.url.split('/').pop() as string;
      const idx = qualifications.findIndex((q) => q.code === code);
      if (idx !== -1) {
        qualifications[idx] = { ...qualifications[idx], ...req.body };
        req.reply(qualifications[idx]);
      } else {
        req.reply(req.body);
      }
    }).as('updateQualification');

    cy.intercept('DELETE', `${apiBase}/qualifications/*`, (req) => {
      const code = req.url.split('/').pop() as string;
      qualifications = qualifications.filter((q) => q.code !== code);
      req.reply({});
    }).as('deleteQualification');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/qualifications');
    cy.wait('@getQualifications');
    cy.on('window:confirm', () => true);
  });

  it('lists qualifications and allows searching', () => {
    cy.contains('CRANE-OP').should('be.visible');
    cy.contains('YARD-SUP').should('be.visible');

    cy.get('input[placeholder="Search qualifications..."]').clear().type('crane');
    cy.contains('button', 'Search').click();
    cy.wait('@getQualifications');

    cy.contains('CRANE-OP').should('be.visible');
    cy.contains('YARD-SUP').should('not.exist');
  });

  it('creates and deletes a qualification', () => {
    cy.contains('button', 'Add New Qualification').click();
    cy.get('#code').type('TRUCK-OP');
    cy.get('#name').type('Truck Operator');
    cy.contains('button', 'Create Qualification').click();
    cy.wait('@createQualification');
    cy.wait('@getQualifications');

    cy.contains('.success-message', 'Qualification "TRUCK-OP" created successfully!').should(
      'be.visible'
    );
    cy.contains('.qualifications-table', 'TRUCK-OP').should('exist');

    cy.contains('tr', 'TRUCK-OP').within(() => {
      cy.contains('button', 'Delete').click();
    });
    cy.wait('@deleteQualification');
    cy.wait('@getQualifications');
    cy.get('.qualifications-table').should('not.contain', 'TRUCK-OP');
  });
});
