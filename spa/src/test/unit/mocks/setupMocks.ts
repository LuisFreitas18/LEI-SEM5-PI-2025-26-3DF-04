/**
 * Global Test Setup - Configures all service mocks with valid default implementations
 * Import this at the top of every test file BEFORE importing components
 */
import { vi } from 'vitest';
import * as mockData from './testData';

// Mock all services with default implementations returning empty arrays
export const setupServiceMocks = () => {
  vi.mock('@/services/api/vesselTypeService', () => ({
    default: {
      getAllVesselTypes: vi.fn().mockResolvedValue([]),
      getVesselTypeById: vi.fn().mockResolvedValue(mockData.createMockVesselType()),
      createVesselType: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateVesselType: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteVesselType: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/vesselService', () => ({
    default: {
      getAllVessels: vi.fn().mockResolvedValue([]),
      getVesselById: vi.fn().mockResolvedValue(mockData.createMockVessel()),
      createVessel: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateVessel: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteVessel: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/vesselVisitService', () => ({
    default: {
      getAllVesselVisits: vi.fn().mockResolvedValue([]),
      getAllVessels: vi.fn().mockResolvedValue([]),
      getAllDocks: vi.fn().mockResolvedValue([]),
      getAllStaffMembers: vi.fn().mockResolvedValue([]),
      getAllResources: vi.fn().mockResolvedValue([]),
      getAllShippingAgentRepresentatives: vi.fn().mockResolvedValue([]),
      getAllShippingAgentOrganizations: vi.fn().mockResolvedValue([]),
      getVesselVisitById: vi.fn().mockResolvedValue(mockData.createMockVesselVisit()),
      createVesselVisit: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateVesselVisit: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteVesselVisit: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/dockService', () => ({
    default: {
      getAllDocks: vi.fn().mockResolvedValue([]),
      getDockById: vi.fn().mockResolvedValue(mockData.createMockDock()),
      createDock: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateDock: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteDock: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/storageAreaService', () => ({
    default: {
      getAllStorageAreas: vi.fn().mockResolvedValue([]),
      getAllDocks: vi.fn().mockResolvedValue([]),
      getStorageAreaById: vi.fn().mockResolvedValue(mockData.createMockStorageArea()),
      createStorageArea: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateStorageArea: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteStorageArea: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/qualificationService', () => ({
    default: {
      getAllQualifications: vi.fn().mockResolvedValue([]),
      getQualificationById: vi.fn().mockResolvedValue(mockData.createMockQualification()),
      createQualification: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateQualification: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteQualification: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/resourceService', () => ({
    default: {
      getAllResources: vi.fn().mockResolvedValue([]),
      getResourceById: vi.fn().mockResolvedValue(mockData.createMockResource()),
      createResource: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateResource: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteResource: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/staffMemberService', () => ({
    default: {
      getAllStaffMembers: vi.fn().mockResolvedValue([]),
      getStaffMemberById: vi.fn().mockResolvedValue(mockData.createMockStaffMember()),
      createStaffMember: vi.fn().mockImplementation((data) => Promise.resolve({ id: 'new-id', ...data })),
      updateStaffMember: vi.fn().mockImplementation((id, data) => Promise.resolve({ id, ...data })),
      deleteStaffMember: vi.fn().mockResolvedValue(undefined),
    },
  }));

  vi.mock('@/services/api/schedulingService', () => ({
    schedulingService: {
      getSchedule: vi.fn().mockResolvedValue([]),
    },
  }));

  // Mock AuthContext
  vi.mock('@/contexts/AuthContext', () => ({
    useAuth: () => ({
      isAuthenticated: true,
      user: { 
        name: 'Test User', 
        email: 'test@example.com', 
        roles: ['Administrator'],
        profile: { preferred_username: 'testuser', name: 'Test User' }
      },
      hasRole: () => true,
      login: vi.fn(),
      logout: vi.fn(),
      isLoading: false,
    }),
  }));
};
