/**
 * Test Data Mocks - Complete mock objects for all entity types
 * Returns minimal valid objects that match the interface requirements
 */

export const createMockVesselType = (overrides = {}) => ({
  id: 'vt-1',
  vesselTypeName: 'Container Ship',
  vesselTypeDescription: 'Large cargo vessel',
  vesselCapacityTEU: 1000,
  operationalConstraints: {
    maxRows: 10,
    maxBays: 20,
    maxTiers: 8,
  },
  vessels: [],
  docks: [],
  ...overrides,
});

export const createMockVessel = (overrides = {}) => ({
  id: 'v-1',
  vesselName: 'Test Vessel',
  vesselType: createMockVesselType(),
  vesselTypeId: 'vt-1',
  imoNumber: 'IMO1234567',
  owner: 'Test Shipping Co.',
  captain: { name: 'Captain Smith', role: 'Captain' },
  crew: [
    { name: 'Officer Jones', role: 'First Officer' },
    { name: 'Engineer Brown', role: 'Chief Engineer' },
  ],
  vesselVisits: [],
  ...overrides,
});

export const createMockDock = (overrides = {}) => ({
  id: 'd-1',
  dockName: 'Test Dock',
  dockDescription: 'Test dock description',
  dockLocation: 'North',
  dockType: 'Container',
  maxVesselLength: 300.0,
  maxVesselWidth: 50.0,
  maxDraft: 15.0,
  length: 250.0,
  width: 40.0,
  depth: 18.0,
  capacity: 2,
  status: 'Active',
  location: {
    latitude: 41.1579,
    longitude: -8.629105,
  },
  ...overrides,
});

export const createMockStorageArea = (overrides = {}) => ({
  id: 'sa-1',
  storageAreaName: 'Test Area',
  storageAreaDescription: 'Test area description',
  storageAreaType: 'Container',
  capacity: 1000,
  currentOccupancy: 500,
  status: 'Active',
  dockId: 'd-1',
  dock: createMockDock(),
  ...overrides,
});

export const createMockQualification = (overrides = {}) => ({
  id: 'q-1',
  qualificationName: 'Crane Operator',
  qualificationDescription: 'Certified crane operator',
  requiredCertifications: ['ISO-9001'],
  validityPeriodMonths: 12,
  ...overrides,
});

export const createMockResource = (overrides = {}) => ({
  id: 'r-1',
  code: 'RES-001',
  description: 'Crane 01',
  typeName: 'STS_Crane',
  isMovable: false,
  craneContainersPerHour: 30,
  truckContainersPerTrip: null,
  truckAverageSpeedPerHour: null,
  status: 0, // Active
  setupTimeSeconds: 300,
  formattedSetupTime: '00:05:00',
  requiredQualifications: [],
  assignedDockId: null,
  vesselVisitIds: [],
  assignedDockDisplay: 'Not Assigned',
  ...overrides,
});

export const createMockStaffMember = (overrides = {}) => ({
  id: 'sm-1',
  shortName: 'John Doe',
  email: 'john.doe@example.com',
  phone: '+351912345678',
  startDay: 1, // Monday
  endDay: 5, // Friday
  startHour: '08:00:00',
  endHour: '17:00:00',
  status: 'Active',
  vesselVisitIds: [],
  qualifications: [],
  ...overrides,
});

export const createMockShippingAgentOrg = (overrides = {}) => ({
  id: 'sao-1',
  organizationName: 'Test Shipping Co.',
  taxIdNumber: '123456789',
  email: 'contact@testshipping.com',
  phoneNumber: '+351912345678',
  address: 'Test Address',
  status: 'Active',
  ...overrides,
});

export const createMockShippingAgentRep = (overrides = {}) => ({
  id: 'sar-1',
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@testshipping.com',
  phoneNumber: '+351912345678',
  organizationId: 'sao-1',
  organization: createMockShippingAgentOrg(),
  status: 'Active',
  ...overrides,
});

export const createMockVesselVisit = (overrides = {}) => ({
  id: 'vv-1',
  vesselId: 'v-1',
  vessel: createMockVessel(),
  dockId: 'd-1',
  dock: createMockDock(),
  arrivalDate: '2024-01-15T10:00:00Z',
  departureDate: '2024-01-16T14:00:00Z',
  status: 'Scheduled',
  purpose: 'Loading',
  assignedResources: [],
  assignedStaff: [],
  shippingAgentRepresentativeId: 'sar-1',
  shippingAgentRepresentative: createMockShippingAgentRep(),
  ...overrides,
});

// Helper to create arrays of mock data
export const createMockArray = <T>(createFn: (index: number) => T, count: number = 3): T[] => {
  return Array.from({ length: count }, (_, i) => createFn(i));
};
