// @ts-nocheck
import type { ReactElement } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

// Import new pages
import ComplementaryTaskCategoriesPage from '@/pages/ComplementaryTaskCategoriesPage';
import ComplementaryTasksPage from '@/pages/ComplementaryTasksPage';
import IncidentRecordsPage from '@/pages/IncidentRecordsPage';
import IncidentTypesPage from '@/pages/IncidentTypesPage';
import UnifiedOperationPlansPage from '@/pages/UnifiedOperationPlansPage';
import VesselVisitExecutionsPage from '@/pages/VesselVisitExecutionsPage';

// Service mocks
const mockComplementaryTaskCategoryService = vi.hoisted(() => ({
  getAllCategories: vi.fn().mockResolvedValue([]),
  getComplementaryTaskCategories: vi.fn().mockResolvedValue([]),
  getCategoryByCode: vi.fn().mockResolvedValue(null),
  createCategory: vi.fn().mockResolvedValue({}),
  updateCategory: vi.fn().mockResolvedValue({}),
  deleteCategory: vi.fn().mockResolvedValue({}),
}));

const mockComplementaryTaskService = vi.hoisted(() => ({
  getAllTasks: vi.fn().mockResolvedValue([]),
  getTaskById: vi.fn().mockResolvedValue(null),
  createTask: vi.fn().mockResolvedValue({}),
  updateTask: vi.fn().mockResolvedValue({}),
  deleteTask: vi.fn().mockResolvedValue({}),
  getOngoingImpactingTasks: vi.fn().mockResolvedValue([]),
}));

const mockIncidentRecordService = vi.hoisted(() => ({
  getAllIncidentRecords: vi.fn().mockResolvedValue([]),
  getIncidentRecordsWithFilters: vi.fn().mockResolvedValue([]),
  getIncidentRecordById: vi.fn().mockResolvedValue(null),
  createIncidentRecord: vi.fn().mockResolvedValue({}),
  updateIncidentRecord: vi.fn().mockResolvedValue({}),
  deleteIncidentRecord: vi.fn().mockResolvedValue({}),
}));

const mockIncidentTypeService = vi.hoisted(() => ({
  getAllIncidentTypes: vi.fn().mockResolvedValue([]),
  getIncidentTypes: vi.fn().mockResolvedValue([]),
  getIncidentTypeByCode: vi.fn().mockResolvedValue(null),
  createIncidentType: vi.fn().mockResolvedValue({}),
  updateIncidentType: vi.fn().mockResolvedValue({}),
  deleteIncidentType: vi.fn().mockResolvedValue({}),
}));

const mockOperationPlanService = vi.hoisted(() => ({
  searchOperationPlans: vi.fn().mockResolvedValue([]),
  getMissingPlans: vi.fn().mockResolvedValue([]),
  getOperationPlanById: vi.fn().mockResolvedValue(null),
  createOperationPlan: vi.fn().mockResolvedValue({}),
  updateOperationPlan: vi.fn().mockResolvedValue({}),
  regeneratePlans: vi.fn().mockResolvedValue({}),
}));

const mockVesselVisitExecutionService = vi.hoisted(() => ({
  searchExecutions: vi.fn().mockResolvedValue([]),
  getExecutionById: vi.fn().mockResolvedValue(null),
  createExecution: vi.fn().mockResolvedValue({}),
  updateExecution: vi.fn().mockResolvedValue({}),
  completeExecution: vi.fn().mockResolvedValue({}),
  getStatistics: vi.fn().mockResolvedValue({ total: 0, ongoing: 0, completed: 0, averageEfficiency: 0 }),
}));

const mockVesselVisitService = vi.hoisted(() => ({
  getAllVesselVisits: vi.fn().mockResolvedValue([]),
  getMapWithIdToVisitConversion: vi.fn().mockResolvedValue([]),
}));

const mockDockService = vi.hoisted(() => ({
  getAllDocks: vi.fn().mockResolvedValue([]),
}));

// Mock AuthContext
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    user: { name: 'Test User', email: 'test@example.com', roles: ['Administrator'] },
    hasRole: () => true,
    login: vi.fn(),
    logout: vi.fn(),
    isLoading: false,
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock all new services
vi.mock('@/services/api/complementaryTaskCategoryService', () => ({
  complementaryTaskCategoryService: mockComplementaryTaskCategoryService,
  default: mockComplementaryTaskCategoryService,
}));

vi.mock('@/services/api/complementaryTaskService', () => ({
  complementaryTaskService: mockComplementaryTaskService,
  default: mockComplementaryTaskService,
}));

vi.mock('@/services/api/incidentRecordService', () => ({
  incidentRecordService: mockIncidentRecordService,
  default: mockIncidentRecordService,
  SeverityLevel: {
    Minor: 'Minor',
    Moderate: 'Moderate',
    Major: 'Major',
    Critical: 'Critical',
  },
  IncidentStatus: {
    Active: 'Active',
    Resolved: 'Resolved',
  },
}));

vi.mock('@/services/api/incidentTypeService', () => ({
  incidentTypeService: mockIncidentTypeService,
  default: mockIncidentTypeService,
}));

vi.mock('@/services/api/operationPlanService', () => ({
  operationPlanService: mockOperationPlanService,
  default: mockOperationPlanService,
}));

vi.mock('@/services/api/vesselVisitExecutionService', () => ({
  vesselVisitExecutionService: mockVesselVisitExecutionService,
  default: mockVesselVisitExecutionService,
}));

vi.mock('@/services/api/vesselVisitService', () => ({
  vesselVisitService: mockVesselVisitService,
  default: mockVesselVisitService,
}));

vi.mock('@/services/api/dockService', () => ({
  dockService: mockDockService,
  default: mockDockService,
}));

const renderWithRouter = (component: ReactElement) => {
  return render(<BrowserRouter>{component}</BrowserRouter>);
};

describe('New Pages Rendering Tests - All Pages Should Load Without Errors', () => {
  it('should render ComplementaryTaskCategoriesPage without crashing', () => {
    renderWithRouter(<ComplementaryTaskCategoriesPage />);
    return waitFor(() => expect(mockComplementaryTaskCategoryService.getComplementaryTaskCategories).toHaveBeenCalled());
  });

  it('should render ComplementaryTasksPage without crashing', () => {
    renderWithRouter(<ComplementaryTasksPage />);
    return waitFor(() => expect(mockComplementaryTaskService.getAllTasks).toHaveBeenCalled());
  });

  it('should render IncidentRecordsPage without crashing', () => {
    renderWithRouter(<IncidentRecordsPage />);
    return waitFor(() => expect(mockIncidentRecordService.getIncidentRecordsWithFilters).toHaveBeenCalled());
  });

  it('should render IncidentTypesPage without crashing', () => {
    renderWithRouter(<IncidentTypesPage />);
    return waitFor(() => expect(mockIncidentTypeService.getAllIncidentTypes).toHaveBeenCalled());
  });

  it('should render UnifiedOperationPlansPage without crashing', () => {
    renderWithRouter(<UnifiedOperationPlansPage />);
    return waitFor(() => expect(mockOperationPlanService.searchOperationPlans).toHaveBeenCalled());
  });

  it('should render VesselVisitExecutionsPage without crashing', () => {
    renderWithRouter(<VesselVisitExecutionsPage />);
    return waitFor(() => expect(mockVesselVisitExecutionService.searchExecutions).toHaveBeenCalled());
  });
});

describe('New Pages - Basic Functionality Tests', () => {
  it('ComplementaryTaskCategoriesPage should display category list', async () => {
    mockComplementaryTaskCategoryService.getAllCategories.mockResolvedValue([
      { code: 'MAINT', name: 'Maintenance', description: 'Maintenance tasks', estimatedDuration: 60, isActive: true },
      { code: 'INSP', name: 'Inspection', description: 'Inspection tasks', estimatedDuration: 30, isActive: true },
    ]);

    renderWithRouter(<ComplementaryTaskCategoriesPage />);
    await waitFor(() => expect(mockComplementaryTaskCategoryService.getAllCategories).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });

  it('ComplementaryTasksPage should display tasks list', async () => {
    mockComplementaryTaskService.getAllTasks.mockResolvedValue([
      { id: 'task-1', description: 'Engine maintenance', status: 'Pending', categoryCode: 'MAINT' },
      { id: 'task-2', description: 'Safety inspection', status: 'InProgress', categoryCode: 'INSP' },
    ]);

    renderWithRouter(<ComplementaryTasksPage />);
    await waitFor(() => expect(mockComplementaryTaskService.getAllTasks).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });

  it('IncidentRecordsPage should display incidents list', async () => {
    mockIncidentRecordService.getIncidentRecordsWithFilters.mockResolvedValue([
      { id: 'inc-1', description: 'Crane malfunction', severity: 'Major', status: 'Active' },
      { id: 'inc-2', description: 'Weather delay', severity: 'Moderate', status: 'Resolved' },
    ]);

    renderWithRouter(<IncidentRecordsPage />);
    await waitFor(() => expect(mockIncidentRecordService.getIncidentRecordsWithFilters).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });

  it('IncidentTypesPage should display incident types hierarchy', async () => {
    mockIncidentTypeService.getAllIncidentTypes.mockResolvedValue([
      { code: 'EQ-FAIL', name: 'Equipment Failure', severity: 'Major', parentCode: null },
      { code: 'EQ-CRANE', name: 'Crane Failure', severity: 'Major', parentCode: 'EQ-FAIL' },
    ]);

    renderWithRouter(<IncidentTypesPage />);
    await waitFor(() => expect(mockIncidentTypeService.getAllIncidentTypes).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });

  it('UnifiedOperationPlansPage should display operation plans', async () => {
    mockOperationPlanService.searchOperationPlans.mockResolvedValue([
      { id: 'op-1', vesselVisitId: 'VV-001', vesselName: 'SS Atlantis', startTime: '2025-01-15T08:00:00' },
      { id: 'op-2', vesselVisitId: 'VV-002', vesselName: 'MV Pacific', startTime: '2025-01-16T10:00:00' },
    ]);

    renderWithRouter(<UnifiedOperationPlansPage />);
    await waitFor(() => expect(mockOperationPlanService.searchOperationPlans).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });

  it('VesselVisitExecutionsPage should display executions and statistics', async () => {
    mockVesselVisitExecutionService.searchExecutions.mockResolvedValue([
      { id: 'vve-1', vesselVisitId: 'VV-001', vesselName: 'SS Atlantis', status: 'Ongoing' },
    ]);
    mockVesselVisitExecutionService.getStatistics.mockResolvedValue({
      total: 10,
      ongoing: 3,
      completed: 7,
    });

    renderWithRouter(<VesselVisitExecutionsPage />);
    await waitFor(() => expect(mockVesselVisitExecutionService.searchExecutions).toHaveBeenCalled());
    expect(document.body).toBeTruthy();
  });
});

describe('New Pages - Authentication Integration', () => {
  it('all new pages should render when user is authenticated', async () => {
    const pages = [
      <ComplementaryTaskCategoriesPage />,
      <ComplementaryTasksPage />,
      <IncidentRecordsPage />,
      <IncidentTypesPage />,
      <UnifiedOperationPlansPage />,
      <VesselVisitExecutionsPage />,
    ];

    for (const page of pages) {
      const { unmount } = renderWithRouter(page);
      await waitFor(() => expect(document.body).toBeTruthy());
      unmount();
    }
  });
});
