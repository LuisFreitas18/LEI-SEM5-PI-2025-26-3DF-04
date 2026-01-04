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

// Global interceptors for API endpoints to prevent 401 loops
beforeEach(() => {
  // ========================================
  // .NET Backend (localhost:5000) - DataRights
  // ========================================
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

  // ========================================
  // OEM Backend (localhost:5100) - Global Mock Responses
  // ========================================
  
  // Complementary Task Categories
  cy.intercept('GET', 'http://localhost:5100/api/complementary-task-categories*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemGetCategoriesGlobal');

  // Complementary Tasks
  cy.intercept('GET', 'http://localhost:5100/api/complementary-tasks*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemGetTasksGlobal');

  // Incident Records
  cy.intercept('GET', 'http://localhost:5100/api/incident-records*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemGetIncidentsGlobal');

  // Incident Types
  cy.intercept('GET', 'http://localhost:5100/api/incident-types*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemGetIncidentTypesGlobal');

  // Vessel Visit Executions
  cy.intercept('POST', 'http://localhost:5100/api/vessel-visit-executions/search*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemSearchVVEsGlobal');

  cy.intercept('GET', 'http://localhost:5100/api/vessel-visit-executions/statistics*', {
    statusCode: 200,
    body: { success: true, data: { totalExecutions: 0, ongoingExecutions: 0, completedExecutions: 0 } },
  }).as('oemGetVVEStatsGlobal');

  // Operation Plans
  cy.intercept('POST', 'http://localhost:5100/api/operation-plans/search*', {
    statusCode: 200,
    body: { success: true, data: [], count: 0 },
  }).as('oemSearchPlansGlobal');

  cy.intercept('GET', 'http://localhost:5100/api/operation-plans/missing*', {
    statusCode: 200,
    body: { success: true, data: [] },
  }).as('oemGetMissingPlansGlobal');

  // Debug interceptor for OEM endpoints
  cy.intercept('http://localhost:5100/api/**', (req) => {
    console.log('🌐 OEM Backend Request:', {
      url: req.url,
      method: req.method,
      headers: {
        authorization: req.headers.authorization ? '✅ Present' : '❌ Missing',
      },
    });
  });
});
