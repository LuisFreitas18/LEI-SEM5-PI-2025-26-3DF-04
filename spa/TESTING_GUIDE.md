# 🧪 Testing Guide - Port Management SPA

Comprehensive testing suite for the Port Management Single Page Application.

## 📋 Table of Contents

- [Test Types](#test-types)
- [Setup](#setup)
- [Running Tests](#running-tests)
- [Test Coverage](#test-coverage)
- [Writing Tests](#writing-tests)
- [CI/CD Integration](#cicd-integration)

---

## 🎯 Test Types

### 1. **Unit Tests** (Vitest + React Testing Library)
- Component validation logic
- Form validation rules
- Helper functions and utilities
- **Location**: `src/test/unit/`

### 2. **Integration Tests** (Vitest + MSW)
- API communication
- Data fetching and persistence
- Service layer integration
- **Location**: `src/test/integration/`

### 3. **E2E Tests** (Cypress)
- Full user workflows
- Authorization and access control
- CRUD operations
- Search and filter functionality
- **Location**: `cypress/e2e/`

---

## 🚀 Setup

All dependencies are already installed. If you need to reinstall:

```bash
cd spa
npm install
```

### Environment Variables

Create `.env.local` for testing (optional):

```env
VITE_AUTH0_DOMAIN=your-auth0-domain.auth0.com
VITE_AUTH0_CLIENT_ID=your-client-id
VITE_AUTH0_AUDIENCE=https://port-management-api
```

---

## ▶️ Running Tests

### Unit & Integration Tests (Vitest)

```bash
# Run all tests in watch mode
npm test

# Run tests once (CI mode)
npm run test:run

# Run with UI dashboard
npm run test:ui

# Run only unit tests
npm run test:unit

# Run only integration tests
npm run test:integration

# Generate coverage report
npm run test:coverage
```

### E2E Tests (Cypress)

```bash
# Open Cypress Test Runner (interactive)
npm run cypress
# or
npm run e2e

# Run E2E tests in headless mode (CI)
npm run cypress:run
# or
npm run e2e:headless

# Run all tests (unit + integration + E2E)
npm run test:all
```

---

## 📊 Test Coverage

### Coverage Reports

After running `npm run test:coverage`, view the HTML report:

```bash
# Open coverage/index.html in your browser
start coverage/index.html   # Windows
open coverage/index.html    # macOS
xdg-open coverage/index.html # Linux
```

### Coverage Goals

| Category | Target |
|----------|--------|
| Statements | > 80% |
| Branches | > 75% |
| Functions | > 80% |
| Lines | > 80% |

---

## 📝 Writing Tests

### Unit Test Example

```typescript
// src/test/unit/MyComponent.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import MyComponent from '@/components/MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### Integration Test Example

```typescript
// src/test/integration/myService.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { server } from '../mocks/apiMock';
import * as myService from '@/services/api/myService';

beforeEach(() => server.listen());
afterEach(() => server.close());

describe('MyService API Integration', () => {
  it('should fetch data from API', async () => {
    const data = await myService.getData();
    expect(data).toBeDefined();
  });
});
```

### E2E Test Example

```typescript
// cypress/e2e/myFeature.cy.ts
describe('My Feature', () => {
  beforeEach(() => {
    cy.loginAs('Administrator');
    cy.visit('/my-page');
  });

  it('should perform action', () => {
    cy.get('button').click();
    cy.contains('Success').should('be.visible');
  });
});
```

---

## 🧪 Test Categories

### 1. Form Validation Tests

**Files:**
- `src/test/unit/QualificationsPage.validation.test.tsx`
- `src/test/unit/VesselsPage.validation.test.tsx`

**Coverage:**
- ✅ Required field validation
- ✅ Format validation (IMO, patterns)
- ✅ Max length constraints
- ✅ Field hints and error messages

### 2. API Communication Tests

**Files:**
- `src/test/integration/api.communication.test.ts`

**Coverage:**
- ✅ Fetch data from REST API
- ✅ Create resources (POST)
- ✅ Update resources (PUT)
- ✅ Delete resources (DELETE)
- ✅ Error handling (400, 404, 500)
- ✅ Authentication token attachment

### 3. Authorization Tests

**Files:**
- `src/test/unit/RoleProtectedRoute.test.tsx`
- `src/test/unit/Header.authorization.test.tsx`
- `cypress/e2e/authorization.cy.ts`

**Coverage:**
- ✅ Dynamic menu rendering by role
- ✅ Route protection
- ✅ Access denied pages
- ✅ Role-based navigation prevention

### 4. E2E CRUD Tests

**Files:**
- `cypress/e2e/qualifications.crud.cy.ts`
- `cypress/e2e/vessels.crud.cy.ts`

**Coverage:**
- ✅ Create operations
- ✅ Read/List operations
- ✅ Update operations
- ✅ Delete operations
- ✅ Search and filter functionality

### 5. User Feedback Tests

**Files:**
- `cypress/e2e/user-feedback.cy.ts`

**Coverage:**
- ✅ Success messages after actions
- ✅ Error messages (API errors)
- ✅ Validation errors near fields
- ✅ Loading states
- ✅ Cancel operations

---

## 🔐 Testing Authentication

Tests use **mocked Auth0 authentication** to avoid real OAuth flows:

```typescript
// In E2E tests
cy.loginAs('Administrator'); // Simulates login with specific role

// Available roles:
// - Administrator
// - PortAuthorityOfficer
// - LogisticsOperator
// - ShippingAgentRepresentative
```

---

## 🛠️ Troubleshooting

### Common Issues

**Issue**: Tests fail with "Cannot find module '@/...'"
```bash
# Solution: Check vite.config.ts aliases are correct
```

**Issue**: Cypress can't connect to app
```bash
# Solution: Start dev server first
npm run dev
# Then in another terminal:
npm run cypress
```

**Issue**: MSW handlers not working
```bash
# Solution: Check that server.listen() is called in beforeEach
```

---

## 🚀 CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: cd spa && npm ci
      
      - name: Run unit tests
        run: cd spa && npm run test:run
      
      - name: Run E2E tests
        run: |
          cd spa
          npm run dev &
          sleep 5
          npm run e2e:headless
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## 📚 Test Documentation

### Test Naming Convention

```typescript
// Unit tests: [Component/Feature].test.tsx
QualificationsPage.validation.test.tsx

// Integration tests: [service/feature].test.ts
api.communication.test.ts

// E2E tests: [feature].cy.ts
authorization.cy.ts
```

### Test Structure

```typescript
describe('Feature/Component Name', () => {
  beforeEach(() => {
    // Setup
  });

  describe('Specific Scenario', () => {
    it('should do something specific', () => {
      // Test implementation
    });
  });
});
```

---

## 📈 Current Test Coverage

| Test Type | Files | Tests | Status |
|-----------|-------|-------|--------|
| Unit Tests | 3 | 20+ | ✅ |
| Integration Tests | 1 | 10+ | ✅ |
| E2E Tests | 4 | 40+ | ✅ |

---

## 🎓 Learning Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Cypress Documentation](https://docs.cypress.io/)
- [MSW (Mock Service Worker)](https://mswjs.io/)

---

## ✅ Checklist

Before submitting code, ensure:

- [ ] All unit tests pass (`npm run test:run`)
- [ ] All E2E tests pass (`npm run e2e:headless`)
- [ ] Coverage is above 80%
- [ ] No console errors in tests
- [ ] New features have corresponding tests

---

**Last Updated**: November 18, 2025  
**Maintained by**: Port Management Team
