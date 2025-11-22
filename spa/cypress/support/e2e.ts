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
