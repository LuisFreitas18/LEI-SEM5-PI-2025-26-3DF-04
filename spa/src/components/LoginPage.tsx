import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import './LoginPage.css';

export const LoginPage = () => {
  const { login, isLoading } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">🚢</div>
          <h1 className="login-title">Port Management System</h1>
          <p className="login-subtitle">{t('login.subtitle', 'Please sign in to continue')}</p>
        </div>
        
        <button 
          onClick={() => login()}
          disabled={isLoading}
          className="login-button"
        >
          {isLoading ? t('login.loading', 'Loading...') : t('login.button', 'Sign in with Keycloak')}
        </button>

        <div className="login-features">
          <ul>
            <li>{t('login.feature1', 'Secure authentication with Keycloak')}</li>
            <li>{t('login.feature2', 'Manage vessels and port operations')}</li>
            <li>{t('login.feature3', 'Real-time data synchronization')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
