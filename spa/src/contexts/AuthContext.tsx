import { createContext, useContext, ReactNode, useEffect, useMemo, useState } from 'react';
import { AuthProvider as OidcAuthProvider, useAuth as useOidcAuth, AuthProviderProps } from 'react-oidc-context';
import { User } from 'oidc-client-ts';
import { httpClient } from '../services/http/httpClient';
import PrivacyPolicyAcceptance from '../components/PrivacyPolicyAcceptance';

const POST_LOGIN_REDIRECT_KEY = 'postLoginRedirect';

// Auth0 Configuration
const AUTH0_DOMAIN = import.meta.env.VITE_AUTH0_DOMAIN || 'YOUR_AUTH0_DOMAIN.auth0.com';
const AUTH0_CLIENT_ID = import.meta.env.VITE_AUTH0_CLIENT_ID || 'YOUR_AUTH0_CLIENT_ID';
const AUTH0_AUDIENCE = import.meta.env.VITE_AUTH0_AUDIENCE || 'https://port-management-api';

console.log('🔐 Auth0 Config:', {
  domain: AUTH0_DOMAIN,
  clientId: AUTH0_CLIENT_ID,
  audience: AUTH0_AUDIENCE,
  env: import.meta.env.MODE
});

const getRedirectUri = () => {
  const currentUrl = window.location.origin;
  console.log('🔗 Auto-detected redirect URI:', currentUrl);
  return currentUrl;
};

const AUTH0_REDIRECT_URI = getRedirectUri();

const detectTestMode = () => {
  if (typeof window === 'undefined') return false;
  if ((window as any).Cypress) return true;
  try {
    if (window.localStorage.getItem('USE_MOCK_AUTH') === 'true') return true;
    // If Cypress already seeded the oidc.user entry, prefer mock auth
    return Object.keys(window.localStorage).some((k) => k.startsWith('oidc.user:'));
  } catch {
    return false;
  }
};

// Auth0 OIDC Configuration
const oidcConfig: AuthProviderProps = {
  authority: `https://${AUTH0_DOMAIN}`,
  client_id: AUTH0_CLIENT_ID,
  redirect_uri: AUTH0_REDIRECT_URI,
  post_logout_redirect_uri: AUTH0_REDIRECT_URI,
  response_type: 'code',
  scope: 'openid profile email offline_access', // Added offline_access for refresh tokens
  extraQueryParams: {
    audience: AUTH0_AUDIENCE,
  },

  // Disable PKCE for HTTP (only works in HTTPS or localhost)
  // In production with HTTPS, this should be removed
  disablePKCE: true,

  // PKCE (Proof Key for Code Exchange) - required for SPAs
  automaticSilentRenew: true,
  loadUserInfo: true,

  onSigninCallback: (user) => {
    console.log('🎯 onSigninCallback triggered', { state: user?.state });
    
    const storedRedirect = (() => {
      try {
        return sessionStorage.getItem(POST_LOGIN_REDIRECT_KEY);
      } catch {
        return null;
      }
    })();

    console.log('📍 Stored redirect:', storedRedirect);
    
    const requestedUrl = (typeof user?.state === 'string' && user.state) || storedRedirect;
    let targetPath = '/';

    if (requestedUrl) {
      try {
        const candidate = new URL(requestedUrl, window.location.origin);
        // Prevent open redirect by ensuring same origin
        if (candidate.origin === window.location.origin) {
          // Extract just the path and search, not full URL
          targetPath = candidate.pathname + candidate.search + candidate.hash;
          console.log('✅ Will redirect to:', targetPath);
        } else {
          console.warn('⚠️ Invalid origin, redirecting to home');
        }
      } catch (e) {
        console.warn('⚠️ Invalid URL, redirecting to home:', e);
        // Ignore malformed URLs and fall back to home
      }
    } else {
      console.log('ℹ️ No saved URL, redirecting to home');
    }

    // DON'T remove from sessionStorage yet - let LoginPage read it first
    // sessionStorage.removeItem(POST_LOGIN_REDIRECT_KEY);

    // Remove OAuth params from current URL but DON'T navigate yet
    // Let the LoginPage handle the actual navigation
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete('code');
    cleanUrl.searchParams.delete('state');
    cleanUrl.searchParams.delete('session_state');

    console.log('🔄 Cleaning URL, auth process complete');
    
    // Replace URL in history without reloading to clean up OAuth params
    window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search);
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
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Lightweight auth provider for Cypress E2E runs.
 * React OIDC can be heavy/redirect-happy in headless Electron;
 * when running under Cypress we read the mocked user directly from localStorage.
 */
const TestAuthProvider = ({ children }: { children: ReactNode }) => {
  const loadUser = (): User | null => {
    if (typeof window === 'undefined') return null;

    // Look for any oidc.user:* entry that Cypress set for us
    const keys = Object.keys(localStorage).filter(k => k.startsWith('oidc.user:'));
    for (const key of keys) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as User;
        if (parsed?.profile) return parsed;
      } catch {
        // ignore and try next key
      }
    }

    // Fallback: simple admin user for tests
    return {
      id_token: 'mock-id-token',
      access_token: 'mock-access-token',
      expired: false,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
      profile: {
        preferred_username: 'cypress@mock',
        name: 'cypress@mock',
        'https://port-management/roles': ['Administrator'],
      },
      state: null,
      scope: 'openid profile email',
      session_state: null,
      token_type: 'Bearer',
    } as unknown as User;
  };

  const [user, setUser] = useState<User | null>(loadUser);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    httpClient.setTokenGetter(() => user?.access_token || user?.id_token);
  }, [user?.access_token, user?.id_token]);

  useEffect(() => {
    const syncUser = () => setUser(loadUser());
    window.addEventListener('storage', syncUser);
    return () => window.removeEventListener('storage', syncUser);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  const value: AuthContextType = {
    user,
    isAuthenticated: !!user,
    isLoading: false,
    login: () => {
      // In tests we simply rely on mockAuth0Login()
    },
    logout: () => {
      localStorage.clear();
      setUser(null);
    },
    getAccessToken: () => user?.access_token || user?.id_token,
    hasRole: (role: string) => {
      const roles = (user as any)?.profile?.['https://port-management/roles'] || [];
      return Array.isArray(roles) && roles.includes(role);
    },
    theme,
    toggleTheme: () => setTheme(prev => (prev === 'light' ? 'dark' : 'light')),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const useMock = useMemo(() => detectTestMode(), []);

  if (useMock) {
    return <TestAuthProvider>{children}</TestAuthProvider>;
  }

  return (
    <OidcAuthProvider {...oidcConfig}>
      <AuthContextProvider>{children}</AuthContextProvider>
    </OidcAuthProvider>
  );
};

const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const auth = useOidcAuth();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const stored = typeof window !== 'undefined' ? localStorage.getItem('theme') : null;
    if (stored === 'light' || stored === 'dark') return stored;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });
  const [internalRoles, setInternalRoles] = useState<string[] | null>(null);
  const [showPrivacyAcceptance, setShowPrivacyAcceptance] = useState(false);

  // Apply theme to root and persist
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Debug auth state changes
  useEffect(() => {
    console.log('🔄 Auth state changed:', {
      isLoading: auth.isLoading,
      isAuthenticated: auth.isAuthenticated,
      error: auth.error,
      hasUser: !!auth.user,
    });
    
    if (auth.error) {
      console.error('❌ Auth error:', auth.error);
      
      // If we get a state error, it means we're trying to process a callback
      // without the proper state. Clean up the URL and try again.
      if (auth.error.message?.includes('state')) {
        console.warn('⚠️ Cleaning up invalid callback URL');
        window.history.replaceState({}, document.title, window.location.pathname);
        window.location.reload();
      }
    }
    
    if (auth.user) {
      console.log('✅ User authenticated:', {
        email: auth.user.profile.email,
        name: auth.user.profile.name,
      });
    }
  }, [auth.isLoading, auth.isAuthenticated, auth.error, auth.user]);

  // Load internal roles from API so UI matches backend authorization
  useEffect(() => {
    const sub = auth.user?.profile?.sub;
    if (!sub) {
      setInternalRoles(null);
      setShowPrivacyAcceptance(false); // Reset when logged out
      return;
    }

    let cancelled = false;
    const loadInternalUser = async () => {
      try {
        // First, ensure user exists in database (creates if first login)
        await httpClient.post('/api/users/ensure-user', {});
        
        // Then load user data with roles
        const user = await httpClient.get<{ roles?: string[] }>(
          `/api/users/${encodeURIComponent(sub)}`
        );
        if (!cancelled) {
          setInternalRoles(user?.roles || null);
          // ALWAYS trigger privacy check on new login (forces re-check even if was false)
          setShowPrivacyAcceptance(false); // Reset first
          setTimeout(() => setShowPrivacyAcceptance(true), 100); // Then trigger
        }
      } catch (error: any) {
        if (!cancelled) {
          // Only show warning if it's not a 404 (user not registered yet is expected)
          if (error?.response?.status !== 404) {
            console.warn('⚠️ Failed to load internal user for role sync:', error);
          }
          setInternalRoles(null);
          // Still show privacy check for non-internal users
          setShowPrivacyAcceptance(false);
          setTimeout(() => setShowPrivacyAcceptance(true), 100);
        }
      }
    };

    loadInternalUser();
    return () => {
      cancelled = true;
    };
  }, [auth.user?.profile?.sub]);

  // Safe base64 decode function that handles padding issues
  const safeBase64Decode = (str: string): string => {
    try {
      // Add padding if needed
      let paddedStr = str;
      while (paddedStr.length % 4) {
        paddedStr += '=';
      }

      // Replace URL-safe characters with standard base64 characters
      paddedStr = paddedStr.replace(/-/g, '+').replace(/_/g, '/');

      return atob(paddedStr);
    } catch (error) {
      console.error('❌ Failed to decode base64 string:', str.substring(0, 20) + '...', error);
      throw error;
    }
  };

  useEffect(() => {
    // WORKAROUND: Use ID token if access token is encrypted (JWE)
    const token = auth.user?.access_token;
    const tokenToUse = token && token.split('.').length === 5
      ? auth.user?.id_token  // Use ID token if access token is encrypted
      : token;                // Use access token if it's a regular JWT

    httpClient.setTokenGetter(() => tokenToUse);

    if (token && token.split('.').length === 5) {
      console.warn('⚠️ Access token is encrypted (JWE). Using ID token as fallback.');
      console.log('🔑 HttpClient configured with ID token (WORKAROUND)');
    } else {
      //      console.log('🔑 HttpClient configured with access token');
    }
  }, [auth.user?.access_token, auth.user?.id_token]);

  useEffect(() => {
    if (auth.user?.id_token) {
      //      console.log('🆔 ID Token available:', auth.user.id_token.substring(0, 50) + '...');

      // Decode and log roles from ID token
      try {
        const tokenParts = auth.user.id_token.split('.');
        //        console.log('🔍 ID Token parts:', tokenParts.length);

        if (tokenParts.length === 3) {
          // const payload = tokenParts[1];
          // Use safe base64 decode for debugging too
          // const decoded = JSON.parse(safeBase64Decode(payload));
          //          console.log('👤 Decoded ID token payload:', decoded);
          //          console.log('👤 Auth0 roles claim:', decoded['https://port-management/roles']);
          //          console.log('👤 All claims:', Object.keys(decoded));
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
    login: async () => {
      console.log('🔑 Login called, using OIDC redirect...');
      try {
        // Preserve the current route (e.g., /activate?token=...) so we can resume after IAM login
        const currentUrl = window.location.href;
        console.log('💾 Saving current URL for post-login redirect:', currentUrl);
        
        try {
          sessionStorage.setItem(POST_LOGIN_REDIRECT_KEY, currentUrl);
        } catch (e) {
          console.warn('⚠️ Failed to save to sessionStorage:', e);
          // ignore storage issues; state parameter still carries the URL
        }

        // Use the proper OIDC flow which handles state management
        console.log('🚀 Starting OIDC signin redirect...');
        await auth.signinRedirect({ state: currentUrl });
      } catch (error) {
        console.error('❌ Error during redirect:', error);
      }
    },
    logout: () => {
      console.log('🚪 Logout called');
      auth.signoutRedirect();
    },
    getAccessToken: () => auth.user?.access_token,
    hasRole: (role: string) => {
      // Prefer internal roles from API (truth source used by backend)
      if (Array.isArray(internalRoles) && internalRoles.includes(role)) {
        return true;
      }

      // In tests we may already have roles on the profile
      const profileRoles = (auth.user as any)?.profile?.['https://port-management/roles'];
      if (Array.isArray(profileRoles) && profileRoles.includes(role)) {
        return true;
      }

      // Try ID token first (contains roles in Auth0)
      const tokenToUse = auth.user?.id_token || auth.user?.access_token;

      if (!tokenToUse) {
        console.log('🔍 No token available for role check');
        return false;
      }

      try {
        const tokenParts = tokenToUse.split('.');

        // Check if it's a valid JWT (3 parts) not JWE (5 parts)
        if (tokenParts.length !== 3) {
          console.log('🔍 Invalid JWT format, expected 3 parts, got:', tokenParts.length);
          return false;
        }

        const payload = tokenParts[1];

        if (!payload || payload.trim() === '') {
          console.log('🔍 Empty JWT payload');
          return false;
        }

        //        console.log('🔍 Decoding JWT payload for role check:', role);

        // Use safe base64 decoding with proper padding and URL-safe character handling
        const decodedPayloadString = safeBase64Decode(payload);
        const decodedPayload = JSON.parse(decodedPayloadString);

        // Auth0 stores roles in custom namespace claim
        const roles = decodedPayload['https://port-management/roles'] || [];

        //        console.log('🔍 Found roles in token:', roles);

        if (!Array.isArray(roles)) {
          //          console.log('🔍 Roles is not an array:', typeof roles);
          return false;
        }

        const hasRole = roles.includes(role);
        //        console.log('🔍 Role check result:', role, '→', hasRole);

        return hasRole;
      } catch (error) {
        console.error('❌ Error checking role:', error);
        console.error('❌ Token preview:', tokenToUse?.substring(0, 50) + '...');
        return false;
      }
    },
    theme,
    toggleTheme: () => setTheme(prev => (prev === 'light' ? 'dark' : 'light')),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {showPrivacyAcceptance && auth.isAuthenticated && (
        <PrivacyPolicyAcceptance onAccepted={() => setShowPrivacyAcceptance(false)} />
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
