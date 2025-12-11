# OEM API - Operations & Execution Management

## 📋 Overview
Node.js/TypeScript backend for Operation Plans Management (US 4.1.5).

**Stack:**
- **Fastify** - Fast web framework
- **TypeScript** - Type safety
- **Zod** - Schema validation
- **Swagger** - API documentation

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd OEM_module_backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env if needed (default port: 5100)
```

### 3. Run Development Server
```bash
npm run dev
```

The API will be available at:
- **API**: http://localhost:5100
- **Swagger Docs**: http://localhost:5100/docs

---

## 📡 API Endpoints - US 4.1.5

### Get All Operation Plans
```http
GET /api/operation-plans
```

### Get Operation Plan by ID
```http
GET /api/operation-plans/:id
```

### Get Vessel Visits Without Operation Plans
```http
GET /api/operation-plans/missing-for-day/:date
```
**Parameters:**
- `date` - Format: `yyyy-MM-dd` (e.g., `2025-12-11`)

**Response Example:**
```json
[
  {
    "id": "123",
    "visitId": "VV-001",
    "vesselName": "MSC Gülsün",
    "eta": "2025-12-11T08:00:00Z",
    "etd": "2025-12-11T16:00:00Z",
    "status": "Approved",
    "dockId": "DOCK-A"
  }
]
```

### Regenerate Operation Plans for a Day
```http
POST /api/operation-plans/regenerate-day
```
**Body:**
```json
{
  "date": "2025-12-11",
  "algorithm": "optimal",
  "createdBy": "operator@example.com"
}
```

**Valid Algorithms:**
- `optimal` - Optimal scheduling
- `eat` - Earliest Arrival Time
- `edt` - Earliest Departure Time
- `spt` - Shortest Processing Time
- `mst` - Minimum Slack Time
- `spt_improved` - Improved SPT
- `custom` - Custom algorithm

**Response:**
```json
{
  "success": true,
  "message": "Successfully regenerated plans for 2025-12-11",
  "plansCreated": 5,
  "plansOverwritten": 2
}
```

---

## 🔗 Integration

### Required Services
1. **MDR API** (Port 5000) - Master Data Registry
   - Provides vessel visit data
   
2. **Planning & Scheduling API** (Port 8080) - Prolog Server
   - Executes scheduling algorithms

### Frontend Configuration
Update the frontend to point to this API:
```typescript
// spa/src/services/api/operationPlanService.ts
const OEM_BASE_URL = 'http://localhost:5100/api/operation-plans';
```

---

## 📁 Project Structure

```
OEM_module_backend/
├── src/
│   ├── models/
│   │   └── operationPlan.ts          # Data model
│   ├── schemas/
│   │   └── operationPlanSchemas.ts   # Zod validation schemas
│   ├── services/
│   │   └── operationPlanService.ts   # Business logic
│   ├── routes.ts                      # API routes
│   ├── server.ts                      # Server setup
│   └── types.ts                       # TypeScript types
├── package.json
└── .env.example
```

---

## 🧪 Testing

Access the Swagger documentation at http://localhost:5100/docs to test all endpoints interactively.

---

## 🔄 Migration from C#

This implementation replaces the C# OEM module with a Node.js version:
- ✅ All US 4.1.5 functionality migrated
- ✅ Same API contract (compatible with existing frontend)
- ✅ In-memory storage (can be replaced with PostgreSQL)

**Original C# Implementation:**
- `OEM/Controllers/OperationPlansController.cs`
- `OEM/Application/Services/OperationPlanService.cs`

**New Node.js Implementation:**
- `src/routes.ts` - API endpoints
- `src/services/operationPlanService.ts` - Business logic
- `src/models/operationPlan.ts` - Data model

---

## ⚠️ Important Notes

1. **In-Memory Storage**: Current implementation uses in-memory storage. For production, integrate with PostgreSQL.

2. **Port Configuration**: Default port is `5100` to avoid conflicts with MDR API (5000).

3. **CORS**: Configured to allow all origins (`*`). Restrict in production.

4. **Authentication**: Not implemented yet. Add JWT/Auth0 integration for production.

---

## 📦 Production Deployment

```bash
# Build (if using TypeScript compilation)
npm run build

# Start production server
npm start
```

For containerization, create a `Dockerfile` and deploy with Docker/Kubernetes.
