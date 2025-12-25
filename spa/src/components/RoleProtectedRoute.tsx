import { ReactNode, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface RoleProtectedRouteProps {
  children: ReactNode;
  requiredRoles: string[]; // Array de roles permitidas
  fallbackPath?: string; // Para onde redirecionar se não tiver permissão
}

/**
 * Role-Based Protected Route Component
 * Verifica autenticação E se o user tem pelo menos uma das roles necessárias
 * 
 * @example
 * // Apenas Port Authority Officers e Admins podem aceder
 * <RoleProtectedRoute requiredRoles={['PortAuthorityOfficer', 'Administrator']}>
 *   <VesselsPage />
 * </RoleProtectedRoute>
 */
export const RoleProtectedRoute = ({ 
  children, 
  requiredRoles,
  fallbackPath = '/' 
}: RoleProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasRole, user } = useAuth();
  const navigate = useNavigate();

  // Verifica se o user tem pelo menos uma das roles necessárias
  const hasRequiredRole = requiredRoles.some(role => hasRole(role));

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      console.log('❌ Not authenticated - saving current path and redirecting to /login');
      // Save current path so we can return here after login
      try {
        sessionStorage.setItem('postLoginRedirect', window.location.href);
      } catch (err) {
        console.warn('Could not save redirect path:', err);
      }
      navigate('/login', { replace: true });
      return;
    }

    // If authenticated but lacks required role
    if (!isLoading && isAuthenticated && user?.access_token && !hasRequiredRole) {
      console.warn('⚠️ Access denied. User lacks required roles:', requiredRoles);
    }
  }, [isLoading, isAuthenticated, hasRequiredRole, navigate, fallbackPath, requiredRoles, user]);

  // Loading state
  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.2rem',
        color: 'var(--text-primary)',
        gap: '1rem'
      }}>
        <div>🔄 Loading...</div>
      </div>
    );
  }

  // Not authenticated - redirect handled by useEffect
  if (!isAuthenticated) {
    return null;
  }

  // Wait for user data
  if (!user?.access_token) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.2rem',
        color: 'var(--text-primary)'
      }}>
        🔄 Loading user data...
      </div>
    );
  }

  // Authenticated but missing required role - redirecionar silenciosamente para home
  if (!hasRequiredRole) {
    navigate(fallbackPath, { replace: true });
    return null;
  }

  console.log('✅ Access granted - User has required roles');
  return <>{children}</>;
};
