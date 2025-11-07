import { ReactNode, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
}

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 */
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
    const { isAuthenticated, isLoading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

  useEffect(() => {
    // If not loading and not authenticated, redirect to login
    if (!isLoading && !isAuthenticated) {
      console.log('❌ Not authenticated - redirecting to /login');
      // 🔥 Guardar a página atual para voltar depois do login
      navigate('/login', { 
        replace: true, 
        state: { from: location } 
      });
    }
  }, [isLoading, isAuthenticated, navigate, location]);

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.2rem',
        color: 'var(--text-primary)'
      }}>
        🔄 Loading...
      </div>
    );
  }

  // If not authenticated, show loading (will redirect via useEffect)
  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.2rem',
        color: 'var(--text-primary)'
      }}>
        🔐 Redirecting to login...
      </div>
    );
  }

  // User is authenticated, render the protected content
  return <>{children}</>;
};
