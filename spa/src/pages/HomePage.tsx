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
        <div className="feature-card">
          <h2>Vessel Management</h2>
          <p>Track and manage vessels, vessel types, and visits efficiently.</p>
        </div>
        
        <div className="feature-card">
          <h2>Dock Management</h2>
          <p>Organize and monitor dock allocations and availability.</p>
        </div>
        
        <div className="feature-card">
          <h2>Storage Areas</h2>
          <p>Manage storage areas and optimize space utilization.</p>
        </div>
        
        <div className="feature-card">
          <h2>Resource Planning</h2>
          <p>Track resources, qualifications, and staff assignments.</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
