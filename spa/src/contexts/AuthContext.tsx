import { createContext, useContext, ReactNode, useEffect } from 'react';
import { AuthProvider as OidcAuthProvider, useAuth as useOidcAuth, AuthProviderProps } from 'react-oidc-context';
import { User} from 'oidc-client-ts';
import { httpClient } from '../services/http/httpClient';


// Keycloak OIDC Configuration
const oidcConfig: AuthProviderProps = {
  authority: 'http://localhost:8080/realms/PortManagement',
  client_id: 'port-management-spa',
  redirect_uri: 'http://localhost:3000',
  post_logout_redirect_uri: 'http://localhost:3000',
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

  useEffect(() => {
    httpClient.setTokenGetter(() => auth.user?.access_token);
//    console.log('🔑 HttpClient configured with OIDC token getter');
  }, [auth.user?.access_token]);

  useEffect(() => {
    if (auth.user?.access_token) {
//      console.log('🔑 Access Token available:', auth.user.access_token.substring(0, 50) + '...');
      
      // Decode and log roles
      try {
        const payload = auth.user.access_token.split('.')[1];
        const decoded = JSON.parse(atob(payload));
//        console.log('👤 User roles:', decoded.realm_access?.roles || []);
//        console.log('👤 Token audience:', decoded.aud);
      } catch (e) {
        console.error('Failed to decode token');
      }
    }
  }, [auth.user?.access_token]);

  const value: AuthContextType = {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    login: () => auth.signinRedirect(),
    logout: () => auth.signoutRedirect(),
    getAccessToken: () => auth.user?.access_token,
    hasRole: (role: string) => {
      if (!auth.user?.access_token) return false;
      
      try {
        // Decode the access token to get roles (JWT format: header.payload.signature)
        const payload = auth.user.access_token.split('.')[1];
        const decodedPayload = JSON.parse(atob(payload));
        
        // Keycloak stores roles in realm_access.roles
        const roles = decodedPayload.realm_access?.roles || [];
        return Array.isArray(roles) && roles.includes(role);
      } catch (error) {
        console.error('Error decoding access token:', error);
        return false;
      }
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
