import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useDataRightsNotifications } from '@/hooks/useDataRightsNotifications';
import './Header.css';
import logoIcon from '../../assets/images/company_logo.ico'; // Company Logo


/**
 * Header Component
 * Navigation bar for the application
 */
const Header = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, login, logout, hasRole } = useAuth();
  const { notificationCount } = useDataRightsNotifications(isAuthenticated);
  const anyRole = ['Administrator', 'PortAuthorityOfficer', 'PortOperationsSupervisor', 'LogisticsOperator', 'ShippingAgentRepresentative']
    .some(role => hasRole(role));

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  // Função para obter o emoji da role
  const getRoleEmoji = () => {
    if (hasRole('Administrator')) return '👑';
    if (hasRole('PortAuthorityOfficer')) return '⚓';
    if (hasRole('PortOperationsSupervisor')) return '🎯';
    if (hasRole('LogisticsOperator')) return '📦';
    if (hasRole('ShippingAgentRepresentative')) return '🚢';
    return '👤';
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/" className="logo-link">
            <img src={logoIcon} alt="Port Management Logo" className="logo-icon" />
            <span className="logo-text">Port Management System</span>
          </Link>
        </div>
        <nav className="nav">
          <ul>
            {anyRole && (
              <li><Link to="/public-resources">Public Resources</Link></li>
            )}

            {(hasRole('Administrator')) && (
              <>
                <li><Link to="/vessel-types">{t('nav.vesselTypes')}</Link></li>
                <li><Link to="/vessels">{t('nav.vessels')}</Link></li>
                <li><Link to="/vessel-visits">{t('nav.vesselVisits', 'Vessel Visits')}</Link></li>
                <li><Link to="/shipping-agent-organizations">{t('nav.shippingAgents', 'Shipping Agents')}</Link></li>
                <li><Link to="/docks">{t('nav.docks')}</Link></li>
                <li><Link to="/qualifications">{t('nav.qualifications')}</Link></li>
                <li><Link to="/resources">{t('nav.resources')}</Link></li>
                <li><Link to="/storage-areas">{t('nav.storageAreas')}</Link></li>
                <li><Link to="/staff-members">{t('nav.staff')}</Link></li>
                <li><Link to="/scheduling">{t('nav.scheduling', 'Scheduling')}</Link></li>
                <li><Link to="/dock-rebalancing">{t('nav.dockRebalancing', 'Rebalancing')}</Link></li>
                <li><Link to="/operation-plans">{t('nav.operationPlans', 'Operation Plans')}</Link></li>
                <li><Link to="/vessel-visit-executions">{t('nav.vesselVisitExecutions', 'VV Executions')}</Link></li>
                <li><Link to="/complementary-tasks">{t('nav.complementaryTasks', 'Complementary Tasks')}</Link></li>
                <li><Link to="/complementary-task-categories">{t('nav.complementaryTaskCategories', 'Task Categories')}</Link></li>
                <li><Link to="/incident-records">{t('nav.incidentRecords', 'Incident Records')}</Link></li>
                <li><Link to="/incident-types">{t('nav.incidentTypes', 'Incident Types')}</Link></li>
                <li><Link to="/port-3d-view">{t('nav.port3DView', '3D View')}</Link></li>
                <li><Link to="/users">{t('nav.users', 'Users')}</Link></li>
              </>
            )}

            {(hasRole('PortAuthorityOfficer')) && (
              <>
                <li><Link to="/vessel-types">{t('nav.vesselTypes')}</Link></li>
                <li><Link to="/vessels">{t('nav.vessels')}</Link></li>
                <li><Link to="/vessel-visits">{t('nav.vesselVisits', 'Vessel Visits')}</Link></li>
                <li><Link to="/shipping-agent-organizations">{t('nav.shippingAgents', 'Shipping Agents')}</Link></li>
                <li><Link to="/docks">{t('nav.docks')}</Link></li>
                <li><Link to="/storage-areas">{t('nav.storageAreas')}</Link></li>
                <li><Link to="/scheduling">{t('nav.scheduling', 'Scheduling')}</Link></li>
                <li><Link to="/dock-rebalancing">{t('nav.dockRebalancing', 'Rebalancing')}</Link></li>
                <li><Link to="/complementary-tasks">{t('nav.complementaryTasks', 'Complementary Tasks')}</Link></li>
                <li><Link to="/complementary-task-categories">{t('nav.complementaryTaskCategories', 'Task Categories')}</Link></li>
                <li><Link to="/incident-types">{t('nav.incidentTypes', 'Incident Types')}</Link></li>                
                <li><Link to="/port-3d-view">{t('nav.port3DView', '3D View')}</Link></li>
              </>
            )}

            {(hasRole('LogisticsOperator')) && (
              <>
                <li><Link to="/qualifications">{t('nav.qualifications')}</Link></li>
                <li><Link to="/resources">{t('nav.resources')}</Link></li>
                <li><Link to="/staff-members">{t('nav.staff')}</Link></li>
                <li><Link to="/operation-plans">{t('nav.operationPlans', 'Operation Plans')}</Link></li>
                <li><Link to="/vessel-visit-executions">{t('nav.vesselVisitExecutions', 'VV Executions')}</Link></li>
                <li><Link to="/complementary-tasks">{t('nav.complementaryTasks', 'Complementary Tasks')}</Link></li>
                <li><Link to="/incident-records">{t('nav.incidentRecords', 'Incident Records')}</Link></li>
                <li><Link to="/port-3d-view">{t('nav.port3DView', '3D View')}</Link></li>
              </>
            )}

            {(hasRole('PortOperationsSupervisor')) && (
              <>
                <li><Link to="/complementary-tasks">{t('nav.complementaryTasks', 'Complementary Tasks')}</Link></li>
                <li><Link to="/complementary-task-categories">{t('nav.complementaryTaskCategories', 'Task Categories')}</Link></li>
                <li><Link to="/port-3d-view">{t('nav.port3DView', '3D View')}</Link></li>
              </>
            )}

            {(hasRole('ShippingAgentRepresentative')) && (
              <>
                <li><Link to="/vessel-visits">{t('nav.vesselVisits', 'Vessel Visits')}</Link></li>
                <li><Link to="/port-3d-view">{t('nav.port3DView', '3D View')}</Link></li>
              </>
            )}
          </ul>
        </nav>
        <div className="header-controls">
          {isAuthenticated && user ? (
            <>
              {/* Data Rights Link - Available to all authenticated users */}
              <Link to="/data-rights" className="data-rights-link" title={t('nav.dataRights', 'My Data Rights')}>
                🔒
                {notificationCount > 0 && (
                  <span className="notification-badge">{notificationCount}</span>
                )}
              </Link>

              {/* Badge da role do utilizador com botão de logout integrado */}
              <div className="user-role-container">
                <span className="user-role-badge">
                  <span className="role-emoji">{getRoleEmoji()}</span>
                  <span className="user-name-display">
                    {user.profile.preferred_username || user.profile.name}
                  </span>
                </span>
                <button
                  className="logout-emoji-btn"
                  onClick={() => logout()}
                  title={t('nav.logout', 'Logout')}
                >
                  👋
                </button>
              </div>
            </>
          ) : (
            <button
              className="control-btn login-btn"
              onClick={() => login()}
              title={t('nav.login', 'Login')}
            >
              🔐 {t('nav.login', 'Login')}
            </button>
          )}
          <button
            className="control-btn language-btn"
            onClick={toggleLanguage}
            title={i18n.language === 'en' ? 'Switch to Portuguese' : 'Mudar para Inglês'}
          >
            {i18n.language === 'en' ? '🇺🇸 English' : '🇵🇹 Português'}
          </button>
          <button
            className="control-btn theme-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;


