// ***********************************************************
// This support file runs before every single test
// ***********************************************************

import './commands';
import './prepareAuth';

// Prevent TypeScript errors for custom commands
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to login with Auth0 (mocked for testing)
       * @param role - User role to simulate
       * @example cy.loginAs('Administrator')
       */
      loginAs(role: string): Chainable<void>;
      
      /**
       * Custom command to intercept Auth0 and mock authentication
       * @param userProfile - User profile data
       */
      mockAuth0Login(userProfile: { username: string; roles: string[] }): Chainable<void>;
      
      /**
       * Custom command to check if element is visible and contains text
       * @param selector - CSS selector
       * @param text - Text to check
       */
      shouldContainText(selector: string, text: string): Chainable<void>;
    }
  }
}

// Disable uncaught exception handling (optional, for cleaner test output)
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent the test from failing
  // Adjust as needed for your application
  if (err.message.includes('ResizeObserver')) {
    return false;
  }
  return true;
});

// Global interceptor for DataRights endpoints to prevent 401 loops
beforeEach(() => {
  // Intercept DataRights endpoints and return empty/mock data by default
  cy.intercept('GET', '**/api/DataRights/my-requests', {
    statusCode: 200,
    body: {
      success: true,
      data: [],
      message: 'No requests found',
    },
  }).as('getMyRequestsGlobal');

  // Debug interceptor for DataRights endpoints
  cy.intercept('**/DataRights/**', (req) => {
    console.log('🔍 DataRights Request:', {
      url: req.url,
      method: req.method,
      headers: {
        authorization: req.headers.authorization ? '✅ Present' : '❌ Missing',
        contentType: req.headers['content-type'],
      },
    });
  });
});
