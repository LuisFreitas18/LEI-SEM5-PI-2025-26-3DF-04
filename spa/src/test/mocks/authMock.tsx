import { ReactNode } from 'react';
import { vi } from 'vitest';

/**
 * Mock Auth Context for Testing
 */
export const mockAuthContext = {
  user: {
    profile: {
      preferred_username: 'testuser',
      name: 'Test User',
    },
    access_token: 'mock-access-token',
    id_token: 'mock-id-token',
  },
  isAuthenticated: true,
  isLoading: false,
  login: vi.fn(),
  logout: vi.fn(),
  getAccessToken: vi.fn(() => 'mock-access-token'),
  hasRole: vi.fn((role: string) => {
    // Default: user has Administrator role
    return role === 'Administrator';
  }),
};

/**
 * Mock Auth Provider for Testing
 */
export const MockAuthProvider = ({ children }: { children: ReactNode }) => {
  return <>{children}</>;
};

/**
 * Create mock user with specific roles
 */
export const createMockUser = (roles: string[]) => ({
  ...mockAuthContext,
  hasRole: vi.fn((role: string) => roles.includes(role)),
});

/**
 * Mock useAuth hook
 */
export const mockUseAuth = (customContext = {}) => {
  return {
    ...mockAuthContext,
    ...customContext,
  };
};
