// @ts-nocheck
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Header from '@/components/layout/Header';
import * as AuthContext from '@/contexts/AuthContext';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: vi.fn(),
  }),
}));

describe('Authorization Tests - Dynamic Menu Rendering', () => {
  it('should render all menu items for Administrator', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'admin', name: 'Admin User' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'Administrator'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Administrator should see all menu items (checking hrefs since text is i18n keys)
    expect(screen.getByRole('link', { name: /vesselTypes/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /vessels/i })).toBeInTheDocument();
    expect(screen.getByText(/Vessel Visits/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /docks/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /qualifications/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^nav\.resources$/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^nav\.storageAreas$/i })).toBeInTheDocument();
  });

  it('should render limited menu for PortAuthorityOfficer', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'officer', name: 'Port Officer' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'PortAuthorityOfficer'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Should see port-related menu items (checking hrefs since text is i18n keys)
    expect(screen.getByRole('link', { name: /vesselTypes/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /vessels/i })).toBeInTheDocument();
    expect(screen.getByText(/Vessel Visits/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /docks/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /storageAreas/i })).toBeInTheDocument();
    expect(screen.getByText(/Scheduling/i)).toBeInTheDocument();

    // Should NOT see logistics menu items
    expect(screen.queryByRole('link', { name: /qualifications/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^nav\.resources$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /staff/i })).not.toBeInTheDocument();
  });

  it('should render limited menu for LogisticsOperator', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'logistics', name: 'Logistics User' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'LogisticsOperator'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Should see logistics menu items
    expect(screen.getByText(/nav\.qualifications/i)).toBeInTheDocument();
    expect(screen.getByText(/nav\.resources/i)).toBeInTheDocument();
    expect(screen.getByText(/nav\.staff/i)).toBeInTheDocument();

    // Should NOT see port authority menu items
    expect(screen.queryByText(/Vessel Types/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Docks/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Scheduling/i)).not.toBeInTheDocument();
  });

  it('should render minimal menu for ShippingAgentRepresentative', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'agent', name: 'Shipping Agent' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'ShippingAgentRepresentative'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    // Should only see vessel visits
    expect(screen.getByText(/Vessel Visits/i)).toBeInTheDocument();

    // Should NOT see other menu items
    expect(screen.queryByText(/Vessel Types/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Qualifications/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Scheduling/i)).not.toBeInTheDocument();
  });

  it('should show login button when not authenticated', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      hasRole: vi.fn(() => false),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => undefined),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    expect(screen.getByText(/Login/i)).toBeInTheDocument();
  });

  it('should show user name and logout button when authenticated', () => {
    vi.spyOn(AuthContext, 'useAuth').mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
      user: { 
        profile: { preferred_username: 'testuser', name: 'Test User' },
        access_token: 'mock-token',
      } as any,
      hasRole: vi.fn((role: string) => role === 'Administrator'),
      login: vi.fn(),
      logout: vi.fn(),
      getAccessToken: vi.fn(() => 'mock-token'),
    });

    render(
      <BrowserRouter>
        <Header />
      </BrowserRouter>
    );

    expect(screen.getByText(/testuser/i)).toBeInTheDocument();
    expect(screen.getByTitle(/Logout/i)).toBeInTheDocument();
  });
});
