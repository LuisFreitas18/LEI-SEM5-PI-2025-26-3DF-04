import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HomePage from '@/pages/HomePage';
import VesselTypesPage from '@/pages/VesselTypesPage';
import VesselsPage from '@/pages/VesselsPage';
import VesselVisitsPage from '@/pages/VesselVisitsPage';  
import DocksPage from '@/pages/DocksPage';
import StorageAreasPage from '@/pages/StorageAreasPage';
import QualificationsPage from '@/pages/QualificationsPage';
import StaffMembersPage from '@/pages/StaffMembersPage';
import ResourcesPage from '@/pages/ResourcesPage';
import SchedulingPage from '@/pages/SchedulingPage';
import DockRebalancingPage from '@/pages/DockRebalancingPage';
import PortVisualization3DPage from '@/pages/PortVisualization3DPage';
import PublicResourcesPage from '@/pages/PublicResourcesPage';
import UnifiedOperationPlansPage from '@/pages/UnifiedOperationPlansPage';
import VesselVisitExecutionsPage from '@/pages/VesselVisitExecutionsPage';
import ComplementaryTasksPage from '@/pages/ComplementaryTasksPage';
import ComplementaryTaskCategoriesPage from '@/pages/ComplementaryTaskCategoriesPage';
import PrivacyPolicyManagement from '@/pages/PrivacyPolicyManagement';
import DataRightsPage from '@/pages/DataRightsPage';
import AdminDataRightsPage from '@/pages/AdminDataRightsPage';
import IncidentRecordsPage from '@/pages/IncidentRecordsPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { LoginPage } from '@/components/LoginPage';
import { RoleProtectedRoute } from '@/components/RoleProtectedRoute';
import UserManagementPage from '@/pages/UserManagementPage';
import ActivationPage from '@/pages/ActivationPage';
import ShippingAgentOrganizationsPage from '@/pages/ShippingAgentOrganizationsPage';
import IncidentTypesPage from '@/pages/IncidentTypesPage';

/**
 * Application Routes
 * Centralized routing configuration with Role-Based Access Control
 * 
 * Role Mapping:
 * - Administrator: Full access to all pages
 * - PortAuthorityOfficer: Vessels, Docks, Storage Areas (US 2.2.1-2.2.7)
 * - LogisticsOperator: Qualifications, Resources, Staff (US 2.2.11-2.2.13)
 * - ShippingAgentRepresentative: Vessel Visits (US 2.2.8-2.2.10)
 */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public route - Login */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/activate" element={<ActivationPage />} />
      
      {/* Protected routes with role-based access control */}
      <Route path="/" element={<Layout />}>
        {/* Home - Public page (no authentication required) */}
        <Route index element={<HomePage />} />

        {/* US 2.2.1 - Vessel Types Management (Port Authority Officer only) */}
        <Route
          path="vessel-types"
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <VesselTypesPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 2.2.2 - Vessel Management (Port Authority Officer only) */}
        <Route 
          path="vessels" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <VesselsPage />
            </RoleProtectedRoute>
          } 
        />

        {/* US 2.2.7/8/9/10 - Vessel Visits Management (Shipping Agent Representative, Port Authority Officer. Different roles have different permissions to change attributes) */}
        <Route 
          path="vessel-visits" 
          element={
            <RoleProtectedRoute requiredRoles={['ShippingAgentRepresentative', 'PortAuthorityOfficer', 'Administrator']}>
              <VesselVisitsPage />
            </RoleProtectedRoute>
          } 
        />

        {/* US 2.2.3 - Docks Management (Port Authority Officer only) */}
        <Route 
          path="docks" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <DocksPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 2.2.4 - Storage Areas Management (Port Authority Officer only) */}
        <Route 
          path="storage-areas" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <StorageAreasPage />
            </RoleProtectedRoute>
          } 
        />

        {/* US 2.2.5 - Shipping Agent Organizations & Representatives (Port Authority Officer & Admin) */}
        <Route
          path="shipping-agent-organizations"
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <ShippingAgentOrganizationsPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 2.2.13 - Qualifications Management (Logistics Operator only) */}
        <Route 
          path="qualifications" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <QualificationsPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 2.2.11 - Staff Members Management (Logistics Operator only) */}
        <Route 
          path="staff-members" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <StaffMembersPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 2.2.12 - Resources Management (Logistics Operator only) */}
        <Route 
          path="resources" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <ResourcesPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 3.4.1 - Vessel Scheduling (Port Authority Officer only) */}
        <Route 
          path="scheduling" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <SchedulingPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 4.3.3 - Dock Rebalancing (Port Authority Officer only) */}
        <Route 
          path="dock-rebalancing" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <DockRebalancingPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 4.1.3 & 4.1.5 - Unified Operation Plans Management (Logistics Operator only) */}
        <Route 
          path="operation-plans" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <UnifiedOperationPlansPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* Legacy route - redirect to unified page */}
        <Route 
          path="search-operation-plans" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <UnifiedOperationPlansPage />
            </RoleProtectedRoute>
          } 
        />
        
        {/* US 4.1.10 & 4.1.7 - Vessel Visit Executions (Logistics Operator only) */}
        {/* Includes list (4.1.10) and create (4.1.7) via tabbed interface */}
        <Route 
          path="vessel-visit-executions" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <VesselVisitExecutionsPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 4.1.15 - Complementary Tasks Management (Logistics Operator, Port Operations Supervisor) */}
        <Route 
          path="complementary-tasks" 
          element={
            <RoleProtectedRoute requiredRoles={['PortOperationsSupervisor', 'LogisticsOperator', 'Administrator']}>
              <ComplementaryTasksPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 4.1.13 - Incident Records Management (Logistics Operator only) */}
        <Route 
          path="incident-records" 
          element={
            <RoleProtectedRoute requiredRoles={['LogisticsOperator', 'Administrator']}>
              <IncidentRecordsPage />
            </RoleProtectedRoute>
          }
        />

        {/* US 4.1.12 - Incident Records Management (Logistics Operator only) */}
        <Route 
          path="incident-types" 
          element={
            <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
              <IncidentTypesPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 4.1.14 - Complementary Task Categories Management (Port Operations Supervisor) */}
        <Route 
          path="complementary-task-categories" 
          element={
            <RoleProtectedRoute requiredRoles={['PortOperationsSupervisor', 'Administrator']}>
              <ComplementaryTaskCategoriesPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* US 4.5.1 - Privacy Policy Management (Administrator only) */}
        <Route 
          path="privacy-policy-management" 
          element={
            <RoleProtectedRoute requiredRoles={['Administrator']}>
              <PrivacyPolicyManagement />
            </RoleProtectedRoute>
          }
        />

        {/* US 4.5.3 - GDPR Data Rights (All authenticated users) */}
        <Route 
          path="data-rights" 
          element={
            <RoleProtectedRoute requiredRoles={['Administrator', 'PortAuthorityOfficer', 'LogisticsOperator', 'ShippingAgentRepresentative', 'PortOperationsSupervisor']}>
              <DataRightsPage />
            </RoleProtectedRoute>
          }
        />

        {/* US 4.5.3 - Admin GDPR Data Rights Management (Administrator only) */}
        <Route 
          path="admin/data-rights" 
          element={
            <RoleProtectedRoute requiredRoles={['Administrator']}>
              <AdminDataRightsPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* 3D Visualization Module - Port environment visualization (All authenticated users) */}
        <Route 
          path="port-3d-view" 
          element={
            <RoleProtectedRoute requiredRoles={['Administrator', 'PortAuthorityOfficer', 'LogisticsOperator', 'ShippingAgentRepresentative']}>
              <PortVisualization3DPage />
            </RoleProtectedRoute>
          }
        />

        {/* Public Resources - all authenticated roles (read), admins can upload/delete */}
        <Route
          path="public-resources"
          element={
            <RoleProtectedRoute requiredRoles={['Administrator', 'PortAuthorityOfficer', 'LogisticsOperator', 'ShippingAgentRepresentative']}>
              <PublicResourcesPage />
            </RoleProtectedRoute>
          }
        />

        {/* US 3.2.5 - Internal role assignment (Administrator only) */}
        <Route
          path="users"
          element={
            <RoleProtectedRoute requiredRoles={['Administrator']}>
              <UserManagementPage />
            </RoleProtectedRoute>
          }
        />
        
        {/* 404 Not Found */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
