// Ensure mock auth is used before the app bootstraps in Cypress runs
// This avoids real OIDC redirects in headless mode.

Cypress.on('window:before:load', (win) => {
  try {
    win.localStorage.setItem('USE_MOCK_AUTH', 'true');
  } catch {
    // ignore storage issues
  }
});
