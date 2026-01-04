type QualificationStaff = { code: string; name: string };
type StaffMemberTest = {
  id: string;
  shortName: string;
  email: string;
  phone: string;
  startDay: number;
  endDay: number;
  startHour: string;
  endHour: string;
  status: string;
  qualifications: QualificationStaff[];
};

describe('Staff Members', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let staffMembers: StaffMemberTest[];
  let qualifications: QualificationStaff[];

  const resetData = () => {
    qualifications = [
      { code: 'CRANE-OP', name: 'Crane Operator' },
      { code: 'YARD-SUP', name: 'Yard Supervisor' },
    ];

    staffMembers = [
      {
        id: 'staff-1',
        shortName: 'Alice Ops',
        email: 'alice@example.com',
        phone: '+351900000001',
        startDay: 1,
        endDay: 5,
        startHour: '09:00:00',
        endHour: '17:00:00',
        status: 'Available',
        qualifications: [qualifications[0]],
      },
    ];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/staffmembers*`, (req) => {
      const { name, status } = req.query;
      let result = [...staffMembers];

      if (typeof name === 'string' && name.trim()) {
        const term = name.toLowerCase();
        result = result.filter((m) => m.shortName.toLowerCase().includes(term));
      }
      if (typeof status === 'string' && status.trim()) {
        result = result.filter((m) => m.status === status);
      }

      req.reply(result);
    }).as('getStaffMembers');

    cy.intercept('GET', `${apiBase}/qualifications*`, qualifications).as('getQualifications');

    cy.intercept('POST', `${apiBase}/staffmembers`, (req) => {
      const newMember: StaffMemberTest = {
        id: `staff-${Date.now()}`,
        shortName: req.body.shortName,
        email: req.body.email,
        phone: req.body.phone,
        startDay: req.body.startDay,
        endDay: req.body.endDay,
        startHour: req.body.startHour,
        endHour: req.body.endHour,
        status: 'Available',
        qualifications: (req.body.qualifications || []).map((code: string) => {
          const qual = qualifications.find((q) => q.code === code);
          return qual || { code, name: code };
        }),
      };
      staffMembers.push(newMember);
      req.reply(newMember);
    }).as('createStaffMember');

    cy.intercept('DELETE', `${apiBase}/staffmembers/*`, (req) => {
      const id = req.url.split('/').pop() as string;
      staffMembers = staffMembers.filter((m) => m.id !== id);
      req.reply({});
    }).as('deleteStaffMember');
  };

  beforeEach(() => {
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/staff-members');
    cy.wait(['@getStaffMembers', '@getQualifications']);
    cy.on('window:confirm', () => true);
  });

  it('lists staff and filters by name', () => {
    cy.contains('Alice Ops').should('be.visible');
    cy.get('input[placeholder="Search by name..."]').type('Alice');
    cy.contains('button', 'Apply Filters').click();
    cy.wait('@getStaffMembers');
    cy.contains('Alice Ops').should('be.visible');
  });

  it('creates and deletes a staff member', () => {
    cy.contains('button', 'Add New Member').click();

    cy.get('#shortName').type('Bob Crane');
    cy.get('#email').type('bob@example.com');
    cy.get('#phone').type('+351900000002');
    cy.get('#startDay').select('1');
    cy.get('#endDay').select('5');
    cy.get('#startHour').clear().type('08:00');
    cy.get('#endHour').clear().type('16:00');
    cy.get('.qualification-checkbox').first().find('input').check();

    cy.contains('button', 'Create Member').click();
    cy.wait('@createStaffMember');
    cy.wait('@getStaffMembers');
    cy.contains('Bob Crane').should('exist');

    cy.contains('.staff-card', 'Bob Crane').within(() => {
      cy.contains('button', 'Delete').click();
    });
    cy.wait('@deleteStaffMember');
    cy.wait('@getStaffMembers');
    
    // Verify element is removed from DOM
    cy.get('.staff-card').should(($cards) => {
      const texts = $cards.map((i, el) => Cypress.$(el).text()).get();
      expect(texts.join('')).not.to.include('Bob Crane');
    });
  });
});
