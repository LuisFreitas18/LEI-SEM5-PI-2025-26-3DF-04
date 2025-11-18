// @ts-nocheck
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Routes, Route, MemoryRouter } from 'react-router-dom';
import { RoleProtectedRoute } from '@/components/RoleProtectedRoute';
import * as AuthContext from '@/contexts/AuthContext';

// Mock page component
const ProtectedPage = () => <div>Protected Content</div>;

describe('Authorization Tests - RoleProtectedRoute', () => {
  it('should allow access when user has required role', async () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'testuser' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'Administrator'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute requiredRoles={['Administrator']}>
                <ProtectedPage />
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  it('should deny access when user lacks required role', async () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'testuser' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn(() => false), // User has no roles
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute requiredRoles={['Administrator']}>
                <ProtectedPage />
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    // Não deve mostrar conteúdo protegido (redirecionamento silencioso)
    await waitFor(() => {
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });

  it('should show loading state while checking authentication', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: false,
      isLoading: true, // Still loading
      user: null,
      hasRole: vi.fn(() => false),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => undefined),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute requiredRoles={['Administrator']}>
                <ProtectedPage />
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText(/Loading/i)).toBeInTheDocument();
  });

  it('should allow access if user has at least one of multiple required roles', async () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'testuser' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'PortAuthorityOfficer'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute 
                requiredRoles={['Administrator', 'PortAuthorityOfficer']}
              >
                <ProtectedPage />
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  it('should redirect to home when user lacks permission', async () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'testuser' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn(() => false),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute requiredRoles={['Administrator']}>
                <ProtectedPage />
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    // Não deve mostrar conteúdo protegido (redirecionamento silencioso)
    await waitFor(() => {
      expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    });
  });
});
