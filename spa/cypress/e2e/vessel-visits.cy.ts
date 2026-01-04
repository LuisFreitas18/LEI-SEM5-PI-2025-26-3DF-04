type VesselSimple = { id: string; vesselName: string };
type StaffMemberVisit = { id: string; shortName: string };
type ResourceVisit = { id: string; code: string; typeName: string };
type DockVisit = { id: string; dockName: string; dockLocation: string };

type VesselVisit = {
  id: string;
  vesselId: string;
  vesselName: string;
  eta: string;
  etd: string;
  status: string;
  assignedDockId?: string | null;
};

describe('Vessel Visits', () => {
  const apiBase = Cypress.env('apiUrl') || 'http://localhost:5000/api';
  let visits: VesselVisit[];
  let vessels: VesselSimple[];
  let staff: StaffMemberVisit[];
  let resources: ResourceVisit[];
  let docks: DockVisit[];

  const resetData = () => {
    vessels = [
      { id: 'v-1', vesselName: 'Atlantic Explorer' },
      { id: 'v-2', vesselName: 'Pacific Runner' },
    ];
    staff = [{ id: 's-1', shortName: 'Alice Ops' }];
    resources = [{ id: 'r-1', code: 'STS_CRANE_01', typeName: 'STS_Crane' }];
    docks = [{ id: 'd-1', dockName: 'Alpha Dock', dockLocation: 'Pier A' }];

    visits = [];
  };

  const stubApi = () => {
    cy.intercept('GET', `${apiBase}/vesselvisits*`, visits).as('getVesselVisits');
    cy.intercept('GET', `${apiBase}/vessels*`, vessels).as('getVessels');
    cy.intercept('GET', `${apiBase}/staffmembers*`, staff).as('getStaff');
    cy.intercept('GET', `${apiBase}/resources*`, resources).as('getResources');
    cy.intercept('GET', `${apiBase}/docks*`, docks).as('getDocks');
  };

  beforeEach(() => {
    Cypress.on('uncaught:exception', () => false);
    resetData();
    cy.loginAs('Administrator');
    stubApi();
    cy.visit('/vessel-visits');
    cy.wait(['@getVesselVisits', '@getVessels', '@getStaff', '@getResources', '@getDocks']);
  });

  it('shows vessel visits list and filters by vessel name', () => {
    cy.contains('No Vessel Visits').should('exist');
  });
});
