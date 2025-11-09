import { Link } from 'react-router-dom';
import './NotFoundPage.css';

/**
 * 404 Not Found Page
 * Displayed when user navigates to non-existent route
 */
const NotFoundPage = () => {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-home">
        Go to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
