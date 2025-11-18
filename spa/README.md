# Port Management System - SPA

A modern Single Page Application (SPA) built with **React**, **TypeScript**, and **Vite** for managing port operations.

## 🚀 Features

- ✅ **React 18** - Modern React with hooks and functional components
- ✅ **TypeScript** - Type-safe development
- ✅ **Vite** - Lightning-fast build tool and dev server
- ✅ **React Router v6** - Client-side routing
- ✅ **Axios** - HTTP client for REST API consumption
- ✅ **Modular Architecture** - Well-organized folder structure
- ✅ **ESLint** - Code quality and consistency
- ✅ **Vitest** - Unit and integration testing
- ✅ **Cypress** - End-to-end testing
- ✅ **Mock Service Worker (MSW)** - API mocking for tests

## 📁 Project Structure

```
spa/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   │   └── layout/      # Layout components (Header, Footer, Layout)
│   ├── pages/           # Page components for routing
│   │   ├── HomePage.tsx
│   │   ├── VesselsPage.tsx
│   │   ├── DocksPage.tsx
│   │   ├── StorageAreasPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── routing/         # Route configuration
│   │   └── AppRoutes.tsx
│   ├── services/        # API and HTTP services
│   │   ├── api/         # API service modules
│   │   ├── config/      # API configuration
│   │   ├── http/        # HTTP client (Axios)
│   │   └── index.ts     # Service exports
│   ├── test/            # 🧪 Test files
│   │   ├── unit/        # Unit tests
│   │   ├── integration/ # Integration tests
│   │   ├── mocks/       # Test mocks (Auth, API)
│   │   └── setup.ts     # Test setup
│   ├── types/           # TypeScript type definitions
│   │   ├── common.types.ts
│   │   └── vessel.types.ts
│   ├── hooks/           # Custom React hooks (for future use)
│   ├── utils/           # Utility functions (for future use)
│   ├── assets/          # Images, fonts, etc. (for future use)
│   ├── App.tsx          # Main App component
│   ├── main.tsx         # Application entry point
│   └── index.css        # Global styles
├── cypress/             # 🧪 E2E tests
│   ├── e2e/             # E2E test files
│   └── support/         # Cypress commands and setup
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── vite.config.ts       # Vite configuration
├── cypress.config.ts    # Cypress configuration
├── TESTING_GUIDE.md     # 📖 Complete testing documentation
└── README.md            # This file
```

## 🛠️ Setup Instructions

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn** package manager

### Installation

1. **Navigate to the SPA directory:**
   ```bash
   cd spa
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   
   Create a `.env` file in the `spa` directory:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

### Development

**Start the development server:**
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

**Run tests during development:**
```bash
npm test              # Unit tests (watch mode)
npm run test:ui       # Visual test UI
npm run cypress       # E2E tests (interactive)
```

### Build

**Build for production:**
```bash
npm run build
```

The built files will be in the `dist/` directory.

**Preview production build:**
```bash
npm run preview
```

### Testing

**Run all tests:**
```bash
npm run test:run      # Unit tests (CI mode)
npm run test:coverage # Generate coverage report
npm run e2e:headless  # E2E tests (headless)
npm run test:all      # All tests
```
npm run preview
```

### Linting

**Run ESLint:**
```bash
npm run lint
```

## 🌐 HTTP Client Configuration

The application uses **Axios** for REST API communication with the following features:

### Features
- ✅ Base URL configuration via environment variables
- ✅ Request/Response interceptors
- ✅ Automatic authentication token handling
- ✅ Centralized error handling
- ✅ Request/Response logging (development mode)

### Usage Example

```typescript
import { vesselService } from '@/services';

// Get all vessels
const vessels = await vesselService.getAllVessels();

// Get vessel by ID
const vessel = await vesselService.getVesselById('vessel-id');

// Create new vessel
const newVessel = await vesselService.createVessel({
  name: 'Vessel Name',
  imoNumber: 'IMO1234567',
  callSign: 'CALL123',
  vesselTypeId: 'type-id'
});
```

### HTTP Client Methods

The `httpClient` service provides:
- `get<T>(url, params?)` - GET requests
- `post<T>(url, data?)` - POST requests
- `put<T>(url, data?)` - PUT requests
- `patch<T>(url, data?)` - PATCH requests
- `delete<T>(url)` - DELETE requests

### Error Handling

Errors are automatically handled by the HTTP client:
- **401 Unauthorized** - Redirects to login
- **403 Forbidden** - Logs permission error
- **404 Not Found** - Logs resource not found
- **500 Server Error** - Logs server error
- **Network errors** - Logs connectivity issues

## 🧭 Routing

Routes are configured using **React Router v6** in `src/routing/AppRoutes.tsx`:

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | HomePage | Landing page |
| `/vessels` | VesselsPage | Vessel management |
| `/docks` | DocksPage | Dock management |
| `/storage-areas` | StorageAreasPage | Storage area management |
| `*` | NotFoundPage | 404 page |

### Adding New Routes

1. Create page component in `src/pages/`
2. Add route in `src/routing/AppRoutes.tsx`
3. Add navigation link in `src/components/layout/Header.tsx`

## 📦 Adding New Features

### Creating a New Service

1. Create service file in `src/services/api/`
2. Define TypeScript types in `src/types/`
3. Export from `src/services/index.ts`

Example:
```typescript
// src/services/api/dockService.ts
import httpClient from '../http/httpClient';
import API_CONFIG from '../config/api.config';
import { Dock } from '@/types/dock.types';

class DockService {
  async getAllDocks(): Promise<Dock[]> {
    return httpClient.get<Dock[]>(API_CONFIG.ENDPOINTS.DOCKS);
  }
}

export const dockService = new DockService();
export default dockService;
```

### Creating a New Component

1. Create component directory in `src/components/`
2. Create component file (`.tsx`)
3. Create styles file (`.css`)
4. Export from component

Example:
```typescript
// src/components/VesselCard/VesselCard.tsx
import './VesselCard.css';

interface VesselCardProps {
  name: string;
  imoNumber: string;
}

const VesselCard = ({ name, imoNumber }: VesselCardProps) => {
  return (
    <div className="vessel-card">
      <h3>{name}</h3>
      <p>IMO: {imoNumber}</p>
    </div>
  );
};

export default VesselCard;
```

## 🎨 Styling

- CSS modules are used for component-specific styles
- Global styles are in `src/index.css`
- Component styles follow the pattern: `ComponentName.css`

## 🔧 Configuration

### Vite Configuration (`vite.config.ts`)

- **Port:** 3000
- **Proxy:** `/api` → `http://localhost:5000`
- **Build output:** `dist/`

### TypeScript Configuration (`tsconfig.json`)

- **Target:** ES2020
- **JSX:** react-jsx
- **Strict mode:** Enabled
- **Path aliases:** Configured for cleaner imports

### Path Aliases

```typescript
import Component from '@/components/Component';
import { Type } from '@/types/Type';
import { service } from '@/services';
```

## 📝 Best Practices

1. **Use TypeScript** - Define types for all data structures
2. **Component Organization** - One component per file
3. **Services** - Centralize API calls in service classes
4. **Error Handling** - Use try-catch in async operations
5. **Code Style** - Follow ESLint rules
6. **Naming** - Use PascalCase for components, camelCase for functions
7. **Exports** - Use default exports for components

## 🔍 API Integration

The SPA is configured to communicate with the backend API running on `http://localhost:5000`.

### API Endpoints (configured in `src/services/config/api.config.ts`)

- `/api/vessels` - Vessel management
- `/api/vesseltypes` - Vessel types
- `/api/docks` - Dock management
- `/api/storageareas` - Storage areas
- `/api/shippingagents` - Shipping agents
- `/api/staffmembers` - Staff management
- `/api/resources` - Resource management
- `/api/qualifications` - Qualifications
- `/api/vesselvisits` - Vessel visits

## 🚧 Future Enhancements

- [ ] State management (Redux/Zustand)
- [x] Unit testing (Vitest) ✅
- [x] E2E testing (Cypress) ✅
- [ ] Progressive Web App (PWA)
- [ ] Performance optimization

## 🧪 Testing

This project includes comprehensive testing coverage:

### Quick Start
```bash
# Run unit tests
npm test

# Run E2E tests
npm run cypress

# Generate coverage report
npm run test:coverage
```

### Test Documentation
- 📖 **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Complete testing documentation
- ⚡ **[QUICK_TEST_START.md](./QUICK_TEST_START.md)** - Quick start guide
- 🎨 **[TESTING_VISUAL_GUIDE.md](./TESTING_VISUAL_GUIDE.md)** - Visual reference
- 🎓 **[AVALIACAO_TESTES.md](./AVALIACAO_TESTES.md)** - Evaluation guide

### Test Coverage
- ✅ **~30 Unit Tests** - Component validation, authorization
- ✅ **~12 Integration Tests** - API communication
- ✅ **~45 E2E Tests** - Full user workflows
- ✅ **Coverage** - >70% code coverage

### Test Categories
1. **Form Validation** - Required fields, patterns, max lengths
2. **API Communication** - GET, POST, PUT, DELETE operations
3. **Authorization** - Role-based access control, dynamic menus
4. **CRUD Operations** - Create, Read, Update, Delete workflows
5. **User Feedback** - Success/error messages, loading states

For detailed testing instructions, see **[TESTING_GUIDE.md](./TESTING_GUIDE.md)**.
- [ ] E2E testing (Cypress/Playwright)
- [ ] Authentication & Authorization
- [ ] Form validation (React Hook Form)
- [ ] UI component library (Material-UI/Ant Design)
- [ ] Progressive Web App (PWA)
- [ ] Internationalization (i18n)

## 📄 License

This project is part of the Port Management System.

## 👥 Development Team

LEI-SEM5-PI-2025-26-3DF-04

---

**Happy Coding! 🚀**
