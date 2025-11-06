import { Link } from 'react-router-dom';
import './Header.css';
import logoIcon from '../../assets/images/company_logo.ico'; // Company Logo


/**
 * Header Component
 * Navigation bar for the application
 */
const Header = () => {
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
            <li><Link to="/">Home</Link></li>
            <li><Link to="/vessels">Vessels</Link></li>
            <li><Link to="/docks">Docks</Link></li>
            <li><Link to="/storage-areas">Storage Areas</Link></li>
            <li><Link to="/qualifications">Qualifications</Link></li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
