import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import './Header.css';
import logoIcon from '../../assets/images/company_logo.ico'; // Company Logo


/**
 * Header Component
 * Navigation bar for the application
 */
const Header = () => {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, login, logout } = useAuth();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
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
            <li><Link to="/">{t('nav.home')}</Link></li>
            <li><Link to="/vessels">{t('nav.vessels')}</Link></li>
            <li><Link to="/docks">{t('nav.docks')}</Link></li>
            <li><Link to="/storage-areas">{t('nav.storageAreas')}</Link></li>
            <li><Link to="/qualifications">{t('nav.qualifications')}</Link></li>
          </ul>
        </nav>
        <div className="header-controls">
          {isAuthenticated && user ? (
            <>
              <span className="user-name">👤 {user.profile.name || user.profile.preferred_username}</span>
              <button 
                className="control-btn logout-btn" 
                onClick={() => logout()}
                title={t('nav.logout', 'Logout')}
              >
                🚪 {t('nav.logout', 'Logout')}
              </button>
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
            {i18n.language === 'en' ? '🇬🇧 English' : '🇵🇹 Português'}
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
