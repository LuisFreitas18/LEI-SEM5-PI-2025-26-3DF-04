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
    const { isAuthenticated, isLoading, login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

  useEffect(() => {
    // If not loading and not authenticated, trigger login
    if (!isLoading && !isAuthenticated) {
      console.log('❌ Not authenticated, current path:', location.pathname + location.search);
      
      // Guardar a URL completa para retornar depois do login
      const returnUrl = location.pathname + location.search + location.hash;
      try {
        sessionStorage.setItem('postLoginRedirect', window.location.href);
        console.log('💾 Saved return URL:', window.location.href);
      } catch (e) {
        console.warn('⚠️ Failed to save return URL:', e);
      }
      
      // Navegar para /login (que vai iniciar o fluxo OAuth)
      navigate('/login', { 
        replace: true, 
        state: { from: returnUrl } 
      });
    }
  }, [isLoading, isAuthenticated, navigate, location, login]);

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
