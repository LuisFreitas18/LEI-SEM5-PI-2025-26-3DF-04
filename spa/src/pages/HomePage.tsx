import { Link } from 'react-router-dom';
import './HomePage.css';

/**
 * Home Page
 * Landing page for the Port Management System
 */
const HomePage = () => {
  return (
    <div className="home-page">
      <h1>Welcome to Port Management System</h1>
      <p className="subtitle">
        A comprehensive solution for managing port operations, vessels, docks, and storage areas.
      </p>
      
      <div className="features">
        <Link to="/vessels" className="feature-card">
          <h2>Vessel Management</h2>
          <p>Track and manage vessels, vessel types, and visits efficiently.</p>
        </Link>
        
        <Link to="/docks" className="feature-card">
          <h2>Dock Management</h2>
          <p>Organize and monitor dock allocations and availability.</p>
        </Link>
        
        <Link to="/storage-areas" className="feature-card">
          <h2>Storage Areas</h2>
          <p>Manage storage areas and optimize space utilization.</p>
        </Link>
        
        <Link to="/qualifications" className="feature-card">
          <h2>Qualifications</h2>
          <p>Manage staff qualifications, certifications, and validity periods.</p>
        </Link>
        
        <div className="feature-card">
          <h2>Resource Planning</h2>
          <p>Track resources and staff assignments.</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
