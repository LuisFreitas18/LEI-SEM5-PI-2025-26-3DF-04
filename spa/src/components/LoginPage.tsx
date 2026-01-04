import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './LoginPage.css';

export const LoginPage = () => {
  const { login, isLoading, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [autoLoginAttempted, setAutoLoginAttempted] = useState(false);

  // Se já está autenticado, redirecionar para a página solicitada
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      console.log('✅ Already authenticated, redirecting...');
      
      // Tentar obter a URL guardada
      let redirectUrl = '/';
      
      try {
        const savedUrl = sessionStorage.getItem('postLoginRedirect');
        if (savedUrl) {
          console.log('📍 Found saved redirect URL:', savedUrl);
          redirectUrl = new URL(savedUrl).pathname + new URL(savedUrl).search;
          sessionStorage.removeItem('postLoginRedirect');
        } else if (location.state?.from) {
          console.log('📍 Using location state:', location.state.from);
          redirectUrl = location.state.from;
        }
      } catch (e) {
        console.warn('⚠️ Error reading redirect URL:', e);
      }
      
      console.log('🚀 Redirecting to:', redirectUrl);
      navigate(redirectUrl, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, location.state]);

  // Auto-login quando a página carrega (exceto se já autenticado ou em callback)
  useEffect(() => {
    const isCallback = window.location.search.includes('code=') || 
                      window.location.search.includes('state=') ||
                      window.location.search.includes('error=');
    
    if (!isAuthenticated && !isLoading && !autoLoginAttempted && !isCallback) {
      console.log('🔄 Auto-initiating login flow...');
      setAutoLoginAttempted(true);
      // Pequeno delay para garantir que a UI renderiza primeiro
      setTimeout(() => login(), 100);
    }
  }, [isAuthenticated, isLoading, autoLoginAttempted, login]);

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
