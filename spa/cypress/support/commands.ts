// ***********************************************
// Custom Cypress Commands
// ***********************************************

/**
 * Login as a specific role (mocking Auth0 authentication)
 */
Cypress.Commands.add('loginAs', (role: string) => {
  const userProfiles: Record<string, { username: string; roles: string[] }> = {
    Administrator: {
      username: 'admin@portmanagement.com',
      roles: ['Administrator'],
    },
    PortAuthorityOfficer: {
      username: 'officer@portmanagement.com',
      roles: ['PortAuthorityOfficer'],
    },
    LogisticsOperator: {
      username: 'logistics@portmanagement.com',
      roles: ['LogisticsOperator'],
    },
    ShippingAgentRepresentative: {
      username: 'agent@portmanagement.com',
      roles: ['ShippingAgentRepresentative'],
    },
  };

  const profile = userProfiles[role];
  if (!profile) {
    throw new Error(`Unknown role: ${role}`);
  }

  cy.mockAuth0Login(profile);
});

/**
 * Mock Auth0 Login by setting localStorage and intercepting Auth0 calls
 */
Cypress.Commands.add('mockAuth0Login', (userProfile: { username: string; roles: string[] }) => {
  const domain = Cypress.env('auth0Domain') || 'dev-u13rfe31lcdkg5xx.us.auth0.com';
  const clientId = Cypress.env('auth0ClientId') || 'Gy1oOkzIbXwhBB1iAlBts6Gwr918s6eS';

  // Create mock JWT token with roles
  const mockToken = createMockJWT(userProfile);

  const seedAuthStorage = (win: Window) => {
    try {
      win.localStorage.setItem('USE_MOCK_AUTH', 'true');
    } catch {
      // ignore
    }

    win.localStorage.setItem('auth_token', mockToken);

    // Mock OIDC user data
    const oidcUser = {
      access_token: mockToken,
      id_token: mockToken,
      profile: {
        preferred_username: userProfile.username,
        name: userProfile.username,
        'https://port-management/roles': userProfile.roles,
      },
    };

    win.localStorage.setItem(
      `oidc.user:https://${domain}:${clientId}`,
      JSON.stringify(oidcUser)
    );
  };

  // Seed current window (about:blank) and the next AUT window before it loads
  cy.window().then(seedAuthStorage);
  cy.once('window:before:load', seedAuthStorage);

  // Intercept Auth0 API calls
  cy.intercept('GET', /.*\.auth0\.com.*/, {
    statusCode: 200,
    body: {
      sub: 'auth0|123456',
      name: userProfile.username,
      email: userProfile.username,
      'https://port-management/roles': userProfile.roles,
    },
  }).as('auth0User');
});

/**
 * Create a mock JWT token (simplified, not cryptographically secure)
 */
function createMockJWT(userProfile: { username: string; roles: string[] }): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: 'auth0|123456', // ✅ Claim necessária para DataRightsController.GetUserExternalId()
      preferred_username: userProfile.username,
      email: userProfile.username,
      name: userProfile.username,
      'https://port-management/roles': userProfile.roles,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // Expires in 1 hour
    })
  );
  const signature = 'mock-signature';
  return `${header}.${payload}.${signature}`;
}

/**
 * Check if element contains text
 */
Cypress.Commands.add('shouldContainText', (selector: string, text: string) => {
  cy.get(selector).should('be.visible').and('contain', text);
});

// Export for TypeScript
export {};
