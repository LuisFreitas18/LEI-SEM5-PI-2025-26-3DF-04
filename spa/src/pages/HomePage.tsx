import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import './HomePage.css';

/**
 * Home Page
 * Landing page for the Port Management System
 */
const HomePage = () => {
  const { t } = useTranslation();
  const { isAuthenticated, hasRole, login } = useAuth();

  const features = [
    { icon: '🧭', titleKey: 'home.features.vesselTypes.title', descriptionKey: 'home.features.vesselTypes.description', path: '/vessel-types', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '🚢', titleKey: 'home.features.vessels.title', descriptionKey: 'home.features.vessels.description', path: '/vessels', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '🏢', titleKey: 'home.features.shippingAgents.title', descriptionKey: 'home.features.shippingAgents.description', path: '/shipping-agent-organizations', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '🗓️', titleKey: 'home.features.vesselVisits.title', descriptionKey: 'home.features.vesselVisits.description', path: '/vessel-visits', requiredRoles: ['ShippingAgentRepresentative', 'PortAuthorityOfficer', 'Administrator'] },
    { icon: '⚓', titleKey: 'home.features.docks.title', descriptionKey: 'home.features.docks.description', path: '/docks', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '📦', titleKey: 'home.features.storage.title', descriptionKey: 'home.features.storage.description', path: '/storage-areas', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '🎯', titleKey: 'home.features.qualifications.title', descriptionKey: 'home.features.qualifications.description', path: '/qualifications', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '🚚', titleKey: 'home.features.resources.title', descriptionKey: 'home.features.resources.description', path: '/resources', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '👥', titleKey: 'home.features.staff.title', descriptionKey: 'home.features.staff.description', path: '/staff-members', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '📅', titleKey: 'home.features.scheduling.title', descriptionKey: 'home.features.scheduling.description', path: '/scheduling', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '⚖️', titleKey: 'home.features.dockRebalancing.title', descriptionKey: 'home.features.dockRebalancing.description', path: '/dock-rebalancing', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '📋', titleKey: 'home.features.operationPlans.title', descriptionKey: 'home.features.operationPlans.description', path: '/operation-plans', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '✅', titleKey: 'home.features.vesselVisitExecutions.title', descriptionKey: 'home.features.vesselVisitExecutions.description', path: '/vessel-visit-executions', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '📝', titleKey: 'home.features.complementaryTasks.title', descriptionKey: 'home.features.complementaryTasks.description', path: '/complementary-tasks', requiredRoles: ['PortAuthorityOfficer', 'PortOperationsSupervisor', 'LogisticsOperator', 'Administrator'] },
    { icon: '📁', titleKey: 'home.features.complementaryTaskCategories.title', descriptionKey: 'home.features.complementaryTaskCategories.description', path: '/complementary-task-categories', requiredRoles: ['PortOperationsSupervisor', 'Administrator'] },
    { icon: '🚨', titleKey: 'home.features.incidents.title', descriptionKey: 'home.features.incidents.description', path: '/incident-records', requiredRoles: ['LogisticsOperator', 'Administrator'] },
    { icon: '⚠️', titleKey: 'home.features.incidentTypes.title', descriptionKey: 'home.features.incidentTypes.description', path: '/incident-types', requiredRoles: ['PortAuthorityOfficer', 'Administrator'] },
    { icon: '🌐', titleKey: 'home.features.port3DView.title', descriptionKey: 'home.features.port3DView.description', path: '/port-3d-view', requiredRoles: ['Administrator', 'PortAuthorityOfficer', 'PortOperationsSupervisor', 'LogisticsOperator', 'ShippingAgentRepresentative'] },
    { icon: '📂', titleKey: 'home.features.publicResources.title', descriptionKey: 'home.features.publicResources.description', path: '/public-resources', requiredRoles: ['Administrator', 'PortAuthorityOfficer', 'PortOperationsSupervisor', 'LogisticsOperator', 'ShippingAgentRepresentative'] },
    { icon: '�', titleKey: 'home.features.dataRights.title', descriptionKey: 'home.features.dataRights.description', path: '/data-rights', requiredRoles: ['Administrator', 'PortAuthorityOfficer', 'PortOperationsSupervisor', 'LogisticsOperator', 'ShippingAgentRepresentative'] },    { icon: '🛡️', titleKey: 'home.features.adminDataRights.title', descriptionKey: 'home.features.adminDataRights.description', path: '/admin/data-rights', requiredRoles: ['Administrator'] },    { icon: '�🔐', titleKey: 'home.features.users.title', descriptionKey: 'home.features.users.description', path: '/users', requiredRoles: ['Administrator'] },
    { icon: 'ℹ️', titleKey: 'home.features.privacyPolicy.title', descriptionKey: 'home.features.privacyPolicy.description', path: '/privacy-policy-management', requiredRoles: ['Administrator'] }
  ];

  const hasPermission = (requiredRoles: string[]) => {
    if (!isAuthenticated) return false;
    return requiredRoles.some(role => hasRole(role));
  };

  if (!isAuthenticated) {
    return (
      <div className="home-page">
        <div className="login-prompt-container">
          <div className="login-prompt-card">
            <div className="login-prompt-icon">🚢</div>
            <h1>{t('home.title', 'Welcome to Port Management System')}</h1>
            <p className="subtitle">
              {t('home.subtitle', 'Comprehensive solution for managing port operations, vessels, staff, and resources')}
            </p>
            <p className="login-message">
              {t('home.loginRequired', 'Please log in to access the system')}
            </p>
            <button onClick={() => login()} className="login-prompt-button">
              🔐 {t('nav.login', 'Login')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      <h1>{t('home.title', 'Welcome to Port Management System')}</h1>
      <p className="subtitle">
        {t('home.subtitle', 'Comprehensive solution for managing port operations, vessels, staff, and resources')}
      </p>

      <div className="features">
        {features.map((feature, index) => {
          const hasAccess = hasPermission(feature.requiredRoles);
          if (!hasAccess) return null;

          return (
            <Link key={index} to={feature.path} className="feature-card">
              <div className="feature-icon">{feature.icon}</div>
              <h2>{t(feature.titleKey)}</h2>
              <p>{t(feature.descriptionKey)}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default HomePage;
