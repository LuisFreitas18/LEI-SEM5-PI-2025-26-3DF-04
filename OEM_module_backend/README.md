# OEM API - Operations & Execution Management

## 📋 Overview
Node.js/TypeScript backend for Operation Plans Management (US 4.1.5) and Vessel Visit Execution Tracking (US 4.1.10).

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

## 📡 API Endpoints

### US 4.1.5 - Operation Plans

#### Get All Operation Plans
```http
GET /api/operation-plans
```

#### Get Operation Plan by ID
```http
GET /api/operation-plans/:id
```

#### Get Vessel Visits Without Operation Plans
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

#### Regenerate Operation Plans for a Day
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

### US 4.1.10 - Vessel Visit Executions

#### Search Vessel Visit Executions
```http
GET /api/vessel-visit-executions
```

**Query Parameters** (all optional):
- `vesselName` - Filter by vessel name (partial match)
- `vesselVisitId` - Filter by exact vessel visit ID
- `startDate` - Start date (ISO 8601 format)
- `endDate` - End date (ISO 8601 format)
- `status` - Filter by execution status

**Example Requests:**
```bash
# Search by period
GET /api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z

# Search by vessel
GET /api/vessel-visit-executions?vesselName=MSC

# Combined search
GET /api/vessel-visit-executions?vesselName=COSCO&startDate=2025-12-01T00:00:00Z&status=Completed
```

#### Get Execution by ID
```http
GET /api/vessel-visit-executions/:id
```

#### Get Execution by Vessel Visit ID
```http
GET /api/vessel-visit-executions/by-vessel-visit/:vesselVisitId
```

#### Get Performance Statistics
```http
GET /api/vessel-visit-executions/statistics
```

**Query Parameters:**
- `startDate` - Optional start date
- `endDate` - Optional end date
- `vesselName` - Optional vessel filter

**Response:**
```json
{
  "totalExecutions": 10,
  "completedExecutions": 8,
  "averageEfficiency": 88.5,
  "averageDelay": 22.3,
  "totalIncidents": 5
}
```

#### Create Vessel Visit Execution
```http
POST /api/vessel-visit-executions
```

#### Update Execution
```http
PUT /api/vessel-visit-executions/:id
```

#### Lifecycle Management
```http
POST /api/vessel-visit-executions/:id/start
POST /api/vessel-visit-executions/:id/complete
POST /api/vessel-visit-executions/:id/delay
POST /api/vessel-visit-executions/:id/cancel
```

#### Delete Execution
```http
DELETE /api/vessel-visit-executions/:id
```

For detailed documentation on US 4.1.10, see [US4.1.10_README.md](./US4.1.10_README.md)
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
│   │   ├── operationPlan.ts                # US 4.1.5 - Operation Plan data model
│   │   └── vesselVisitExecution.ts         # US 4.1.10 - Execution tracking model
│   ├── schemas/
│   │   ├── operationPlanSchemas.ts         # US 4.1.5 - Zod validation schemas
│   │   └── vesselVisitExecutionSchemas.ts  # US 4.1.10 - Zod validation schemas
│   ├── services/
│   │   ├── operationPlanService.ts         # US 4.1.5 - Business logic
│   │   └── vesselVisitExecutionService.ts  # US 4.1.10 - Business logic
│   ├── routes.ts                           # API routes (all endpoints)
│   ├── server.ts                           # Server setup
│   └── types.ts                            # TypeScript types
├── package.json
├── .env.example
├── README.md                               # Main documentation
└── US4.1.10_README.md                      # US 4.1.10 detailed docs
```

---

## 🧪 Testing

Access the Swagger documentation at http://localhost:5100/docs to test all endpoints interactively.

---

## 🔄 Migration from C#

This implementation replaces the C# OEM module with a Node.js version:
- ✅ All US 4.1.5 functionality migrated (Operation Plans)
- ✅ US 4.1.10 implemented (Vessel Visit Executions)
- ✅ Same API contract (compatible with existing frontend)
- ✅ In-memory storage (can be replaced with PostgreSQL)

**Original C# Implementation:**
- `OEM/Controllers/OperationPlansController.cs`
- `OEM/Application/Services/OperationPlanService.cs`
- `OEM/Domain/VesselVisitExecutions/`

**New Node.js Implementation:**
- `src/routes.ts` - API endpoints
- `src/services/operationPlanService.ts` - US 4.1.5 business logic
- `src/services/vesselVisitExecutionService.ts` - US 4.1.10 business logic
- `src/models/` - Data models

---

## 🎯 User Stories Implemented

### ✅ US 4.1.5 - Operation Plans Management
- Create and manage operation plans
- Identify vessel visits without plans
- Regenerate plans for specific days
- Multiple scheduling algorithms

### ✅ US 4.1.10 - Vessel Visit Execution Search
- Search executions by period
- Search executions by vessel
- View execution history
- Analyze performance metrics
- Track incidents and delays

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
