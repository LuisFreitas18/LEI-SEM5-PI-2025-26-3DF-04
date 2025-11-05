import { useAuth } from '../contexts/AuthContext';

export const Navbar = () => {
  const { user, logout, hasRole } = useAuth();

  const getRoles = () => {
    const roles = (user?.profile as any)?.realm_access?.roles || [];
    return roles.filter((role: string) => 
      ['Administrator', 'PortOperator', 'LogisticsOperator', 'HRManager'].includes(role)
    );
  };

  return (
    <nav style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 2rem',
      backgroundColor: '#0066cc',
      color: 'white'
    }}>
      <div>
        <h2 style={{ margin: 0 }}>🚢 Port Management</h2>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span>
          Welcome, <strong>{user?.profile?.preferred_username || 'User'}</strong>
        </span>
        <span style={{ fontSize: '0.875rem', opacity: 0.9 }}>
          Roles: {getRoles().join(', ') || 'None'}
        </span>
        <button 
          onClick={() => logout()}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: 'white',
            color: '#0066cc',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};
