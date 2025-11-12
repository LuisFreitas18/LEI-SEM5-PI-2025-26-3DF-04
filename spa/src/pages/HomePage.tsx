import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth as useOidcAuth } from 'react-oidc-context';
import './HomePage.css';

/**
 * Home Page
 * Landing page for the Port Management System
 */
const HomePage = () => {
  const { t } = useTranslation();

  // DEBUG: Check if authenticated
  const auth = useOidcAuth();

  if (auth.isAuthenticated) {
    console.log('User is authenticated');
  } else {
    console.log('User is not authenticated');
  }

  return (
    <div className="home-page">
      <h1>{t('home.title')}</h1>
      <p className="subtitle">
        {t('home.subtitle')}
      </p>

      <div className="features">

        <Link to="/vessel-types" className="feature-card">
          <div className="feature-icon">🚢</div>
          <h2>{t('home.features.vesselTypes.title')}</h2>
          <p>{t('home.features.vesselTypes.description')}</p>
        </Link>

        <Link to="/vessels" className="feature-card">
          <div className="feature-icon">⚓</div>
          <h2>{t('home.features.vessels.title')}</h2>
          <p>{t('home.features.vessels.description')}</p>
        </Link>

        <Link to="/vessel-visits" className="feature-card">
          <div className="feature-icon">📅</div>
          <h2>{t('home.features.vesselVisits.title')}</h2>
          <p>{t('home.features.vesselVisits.description')}</p>
        </Link>

        <Link to="/docks" className="feature-card">
          <div className="feature-icon">🏗️</div>
          <h2>{t('home.features.docks.title')}</h2>
          <p>{t('home.features.docks.description')}</p>
        </Link>

        <Link to="/storage-areas" className="feature-card">
          <div className="feature-icon">📦</div>
          <h2>{t('home.features.storage.title')}</h2>
          <p>{t('home.features.storage.description')}</p>
        </Link>

        <Link to="/qualifications" className="feature-card">
          <div className="feature-icon">🎓</div>
          <h2>{t('home.features.qualifications.title')}</h2>
          <p>{t('home.features.qualifications.description')}</p>
        </Link>

        <Link to="/staff-members" className="feature-card">
          <div className="feature-icon">👷</div>
          <h2>{t('home.features.staffMembers.title')}</h2>
          <p>{t('home.features.staffMembers.description')}</p>
        </Link>

        <Link to="/resources" className="feature-card">
          <div className="feature-icon">🔧</div>
          <h2>{t('home.features.resources.title')}</h2>
          <p>{t('home.features.resources.description')}</p>
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
