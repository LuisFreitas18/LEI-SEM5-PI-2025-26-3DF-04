import { createContext, useContext, ReactNode } from 'react';
import { AuthProvider as OidcAuthProvider, useAuth as useOidcAuth, AuthProviderProps } from 'react-oidc-context';
import { User } from 'oidc-client-ts';

// Extended user profile interface for Keycloak
interface KeycloakProfile {
  realm_access?: {
    roles: string[];
  };
  resource_access?: {
    [clientId: string]: {
      roles: string[];
    };
  };
  [key: string]: any;
}

// Keycloak OIDC Configuration
const oidcConfig: AuthProviderProps = {
  authority: 'http://localhost:8080/realms/PortManagement',
  client_id: 'port-management-spa',
  redirect_uri: window.location.origin,
  post_logout_redirect_uri: window.location.origin,
  response_type: 'code',
  scope: 'openid profile email roles',
  
  // PKCE (Proof Key for Code Exchange) - recommended for SPAs
  automaticSilentRenew: true,
  loadUserInfo: true,
  
  // Metadata
  metadata: {
    issuer: 'http://localhost:8080/realms/PortManagement',
    authorization_endpoint: 'http://localhost:8080/realms/PortManagement/protocol/openid-connect/auth',
    token_endpoint: 'http://localhost:8080/realms/PortManagement/protocol/openid-connect/token',
    userinfo_endpoint: 'http://localhost:8080/realms/PortManagement/protocol/openid-connect/userinfo',
    end_session_endpoint: 'http://localhost:8080/realms/PortManagement/protocol/openid-connect/logout',
    jwks_uri: 'http://localhost:8080/realms/PortManagement/protocol/openid-connect/certs',
  },

  onSigninCallback: () => {
    // Navigate to the page the user was on before signing in
    window.history.replaceState({}, document.title, window.location.pathname);
  },
};

// Custom Auth Context for easier consumption
interface AuthContextType {
  user: User | null | undefined;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  getAccessToken: () => string | undefined;
  hasRole: (role: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  return (
    <OidcAuthProvider {...oidcConfig}>
      <AuthContextProvider>{children}</AuthContextProvider>
    </OidcAuthProvider>
  );
};

const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const auth = useOidcAuth();

  const value: AuthContextType = {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    login: () => auth.signinRedirect(),
    logout: () => auth.signoutRedirect(),
    getAccessToken: () => auth.user?.access_token,
    hasRole: (role: string) => {
      if (!auth.user?.profile) return false;
      
      // Type assertion for Keycloak profile
      const profile = auth.user.profile as KeycloakProfile;
      const roles = profile.realm_access?.roles || [];
      return Array.isArray(roles) && roles.includes(role);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
