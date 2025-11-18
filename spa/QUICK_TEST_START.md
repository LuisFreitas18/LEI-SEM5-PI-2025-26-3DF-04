# Quick Start - Running Tests

## Prerequisites

Make sure the API backend is running:
```bash
# From project root
dotnet run
```

## Option 1: Run All Tests Quickly

```bash
cd spa

# Run unit and integration tests
npm test

# In another terminal, run E2E tests
npm run e2e:headless
```

## Option 2: Run Tests Interactively

### Unit Tests (with UI)
```bash
cd spa
npm run test:ui
```
- Opens Vitest UI at `http://localhost:51204/__vitest__/`
- Shows test results in real-time
- Click on tests to see details

### E2E Tests (with Cypress UI)
```bash
cd spa

# Make sure dev server is running first
npm run dev

# In another terminal
npm run cypress
```
- Opens Cypress Test Runner
- Click on test files to run them
- See tests execute in browser

## Option 3: CI/CD Mode (Headless)

```bash
cd spa

# Run all tests without UI
npm run test:run && npm run e2e:headless
```

## Generate Coverage Report

```bash
cd spa
npm run test:coverage

# Open the HTML report
start coverage/index.html
```

## Test Examples by Category

### 1. Form Validation Tests
```bash
npm test -- QualificationsPage.validation
npm test -- VesselsPage.validation
```

### 2. API Communication Tests
```bash
npm test -- api.communication
```

### 3. Authorization Tests
```bash
npm test -- authorization
npm run cypress -- --spec "cypress/e2e/authorization.cy.ts"
```

### 4. CRUD Operations E2E
```bash
npm run cypress -- --spec "cypress/e2e/qualifications.crud.cy.ts"
npm run cypress -- --spec "cypress/e2e/vessels.crud.cy.ts"
```

### 5. User Feedback Tests
```bash
npm run cypress -- --spec "cypress/e2e/user-feedback.cy.ts"
```

## Expected Results

✅ **Unit Tests**: ~20 tests should pass  
✅ **Integration Tests**: ~10 tests should pass  
✅ **E2E Tests**: ~40 tests should pass  

## Common Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run tests in watch mode |
| `npm run test:run` | Run all tests once |
| `npm run test:coverage` | Generate coverage report |
| `npm run cypress` | Open Cypress interactive mode |
| `npm run e2e:headless` | Run E2E tests in CI mode |
| `npm run test:all` | Run all tests (unit + E2E) |

## Troubleshooting

**Problem**: Cypress says "Cannot connect to app"
```bash
# Solution: Start dev server first
npm run dev
# Wait for "Local: http://localhost:3000"
# Then run Cypress in another terminal
```

**Problem**: Tests timeout or fail
```bash
# Solution: Make sure backend API is running
cd ..
dotnet run
```

**Problem**: Auth0 errors
```bash
# Solution: Tests use mocked auth, no real Auth0 needed
# If you see auth errors, check cypress/support/commands.ts
```

## Next Steps

1. Read `TESTING_GUIDE.md` for comprehensive documentation
2. Explore test files in `src/test/` and `cypress/e2e/`
3. Add new tests for your features
4. Maintain >80% coverage

Happy Testing! 🧪
