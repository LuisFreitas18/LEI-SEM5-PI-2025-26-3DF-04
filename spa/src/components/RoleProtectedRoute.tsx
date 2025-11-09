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
      console.log('❌ Not authenticated - redirecting to /login');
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

  // Authenticated but missing required role
  if (!hasRequiredRole) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.2rem',
        color: 'var(--text-primary)',
        gap: '1rem',
        textAlign: 'center',
        padding: '2rem'
      }}>
        <div style={{ fontSize: '3rem' }}>🚫</div>
        <div>Access Denied</div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          You don't have permission to access this page.
          <br />
          Required roles: {requiredRoles.join(', ')}
        </div>
        <button 
          onClick={() => navigate(fallbackPath)}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            fontSize: '1rem',
            cursor: 'pointer',
            borderRadius: '4px',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)'
          }}
        >
          ← Return to Home
        </button>
      </div>
    );
  }

  console.log('✅ Access granted - User has required roles');
  return <>{children}</>;
};
