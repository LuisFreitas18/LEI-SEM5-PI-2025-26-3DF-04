import { createContext, useContext, ReactNode, useEffect } from 'react';
import { AuthProvider as OidcAuthProvider, useAuth as useOidcAuth, AuthProviderProps } from 'react-oidc-context';
import { User} from 'oidc-client-ts';
import { httpClient } from '../services/http/httpClient';

// Auth0 Configuration
const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN || 'YOUR_AUTH0_DOMAIN.auth0.com';
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID || 'YOUR_AUTH0_CLIENT_ID';
const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE || 'https://port-management-api';
const REDIRECT_URI = import.meta.env.VITE_REDIRECT_URI || 'http://localhost:3000';

// Auth0 OIDC Configuration
const oidcConfig: AuthProviderProps = {
  authority: `https://${AUTH0_DOMAIN}`,
  client_id: AUTH0_CLIENT_ID,
  redirect_uri: REDIRECT_URI,
  post_logout_redirect_uri: REDIRECT_URI,
  response_type: 'code',
  scope: 'openid profile email offline_access', // Added offline_access for refresh tokens
  audience: AUTH0_AUDIENCE,
  
  // PKCE (Proof Key for Code Exchange) - required for SPAs
  automaticSilentRenew: true,
  loadUserInfo: true,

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
    if (auth.user?.id_token) {
      console.log('🆔 ID Token available:', auth.user.id_token.substring(0, 50) + '...');
      
      // Decode and log roles from ID token
      try {
        const tokenParts = auth.user.id_token.split('.');
        console.log('🔍 ID Token parts:', tokenParts.length);
        
        if (tokenParts.length === 3) {
          const payload = tokenParts[1];
          const decoded = JSON.parse(atob(payload));
          console.log('👤 Decoded ID token payload:', decoded);
          console.log('👤 Auth0 roles claim:', decoded['https://port-management/roles']);
          console.log('👤 All claims:', Object.keys(decoded));
        }
      } catch (e) {
        console.error('❌ Failed to decode ID token:', e);
      }
    }
    
    if (auth.user?.access_token) {
      const tokenParts = auth.user.access_token.split('.');
      if (tokenParts.length === 5) {
        console.warn('⚠️ Access token is encrypted (JWE format). Using ID token for roles instead.');
      }
    }
  }, [auth.user?.id_token, auth.user?.access_token]);

  const value: AuthContextType = {
    user: auth.user,
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    login: () => auth.signinRedirect(),
    logout: () => auth.signoutRedirect(),
    getAccessToken: () => auth.user?.access_token,
    hasRole: (role: string) => {
      // Try ID token first (contains roles in Auth0)
      const tokenToUse = auth.user?.id_token || auth.user?.access_token;
      
      if (!tokenToUse) {
        return false;
      }
      
      try {
        const tokenParts = tokenToUse.split('.');
        
        // Check if it's a valid JWT (3 parts) not JWE (5 parts)
        if (tokenParts.length !== 3) {
          // If access token is encrypted, roles should be in ID token
          return false;
        }
        
        const payload = tokenParts[1];
        
        if (!payload || payload.trim() === '') {
          return false;
        }
        
        const decodedPayload = JSON.parse(atob(payload));
        
        // Auth0 stores roles in custom namespace claim
        const roles = decodedPayload['https://port-management/roles'] || [];
        
        if (!Array.isArray(roles)) {
          return false;
        }
        
        return roles.includes(role);
      } catch (error) {
        console.error('❌ Error checking role:', error);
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
