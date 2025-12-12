# US 4.1.10 - Vessel Visit Execution Search and Performance Analysis

## 📋 User Story
**As a Logistics Operator**, I want to search and list Vessel Visit Executions (VVEs) over a given period or for a specific vessel, so that I can review execution history and analyze performance.

## 🎯 Acceptance Criteria
- ✅ Search VVEs by date range (period)
- ✅ Search VVEs by vessel name
- ✅ Combine multiple search filters
- ✅ View execution details including operations and incidents
- ✅ Access performance statistics (efficiency, delays, incidents)
- ✅ Review execution history

## 🏗️ Implementation

### Architecture
- **Backend**: Node.js/TypeScript with Fastify
- **Location**: `OEM_module_backend/`
- **Storage**: In-memory (can be replaced with database)
- **Validation**: Zod schemas

### Components Created

#### 1. Data Model
**File**: `src/models/vesselVisitExecution.ts`

```typescript
interface VesselVisitExecution {
  id: string;
  vesselVisitId: string;
  operationPlanId: string;
  vesselName?: string;
  actualArrival?: Date;
  actualDeparture?: Date;
  status: ExecutionStatus;
  operations: ExecutedOperation[];
  incidents: Incident[];
  createdAt: Date;
  updatedAt?: Date;
  totalDuration?: number;
  delayTime?: number;
  efficiencyScore?: number;
}

enum ExecutionStatus {
  Pending, InProgress, Completed, Delayed, Cancelled
}
```

**Features**:
- In-memory storage with sample data for testing
- Search by date range, vessel name, status
- Advanced search with combined filters
- Performance statistics calculation

#### 2. Validation Schemas
**File**: `src/schemas/vesselVisitExecutionSchemas.ts`

Zod schemas for:
- Vessel Visit Execution DTO
- Search filters
- Create/Update DTOs
- Statistics response

#### 3. Service Layer
**File**: `src/services/vesselVisitExecutionService.ts`

**Key Methods**:
- `search()` - Advanced search with multiple filters
- `searchByPeriod()` - Search by date range
- `searchByVessel()` - Search by vessel name
- `getStatistics()` - Performance analytics
- `startExecution()`, `completeExecution()` - Lifecycle management

#### 4. REST API Routes
**File**: `src/routes.ts`

## 📡 API Endpoints

### 1. Search Vessel Visit Executions (Main US 4.1.10 Endpoint)
```http
GET /api/vessel-visit-executions
```

**Query Parameters** (all optional):
- `vesselName` - Filter by vessel name (partial match)
- `vesselVisitId` - Filter by exact vessel visit ID
- `startDate` - Start date (ISO 8601 format)
- `endDate` - End date (ISO 8601 format)
- `status` - Filter by execution status

**Example Requests**:
```bash
# Search by period
GET /api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z

# Search by vessel
GET /api/vessel-visit-executions?vesselName=MSC

# Combined search
GET /api/vessel-visit-executions?vesselName=COSCO&startDate=2025-12-01T00:00:00Z&status=Completed
```

**Response**:
```json
[
  {
    "id": "uuid",
    "vesselVisitId": "VV-001",
    "operationPlanId": "OP-001",
    "vesselName": "MSC Gülsün",
    "actualArrival": "2025-12-01T08:15:00Z",
    "actualDeparture": "2025-12-01T16:30:00Z",
    "status": "Completed",
    "operations": [...],
    "incidents": [...],
    "totalDuration": 495,
    "delayTime": 15,
    "efficiencyScore": 92
  }
]
```

### 2. Get Execution by ID
```http
GET /api/vessel-visit-executions/:id
```

### 3. Get Execution by Vessel Visit ID
```http
GET /api/vessel-visit-executions/by-vessel-visit/:vesselVisitId
```

### 4. Performance Statistics
```http
GET /api/vessel-visit-executions/statistics
```

**Query Parameters**:
- `startDate` - Optional start date
- `endDate` - Optional end date
- `vesselName` - Optional vessel filter

**Response**:
```json
{
  "totalExecutions": 10,
  "completedExecutions": 8,
  "averageEfficiency": 88.5,
  "averageDelay": 22.3,
  "totalIncidents": 5
}
```

### 5. Create Vessel Visit Execution
```http
POST /api/vessel-visit-executions
```

**Request Body**:
```json
{
  "vesselVisitId": "VV-004",
  "operationPlanId": "OP-004",
  "vesselName": "Ever Forward",
  "actualArrival": "2025-12-15T10:00:00Z",
  "status": "Pending"
}
```

### 6. Update Execution
```http
PUT /api/vessel-visit-executions/:id
```

### 7. Lifecycle Management
```http
POST /api/vessel-visit-executions/:id/start
POST /api/vessel-visit-executions/:id/complete
POST /api/vessel-visit-executions/:id/delay
POST /api/vessel-visit-executions/:id/cancel
```

### 8. Delete Execution
```http
DELETE /api/vessel-visit-executions/:id
```

## 🧪 Testing

### Sample Data
The model includes pre-seeded sample data with 3 executions:

1. **MSC Gülsün** - Completed execution (2025-12-01)
2. **COSCO Shipping Universe** - In progress with incident (2025-12-05)
3. **Ever Given** - Completed with delays (2025-12-10)

### Test Scenarios

#### 1. Search by Period
```bash
# Get all executions in December 2025
curl "http://localhost:3000/api/vessel-visit-executions?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

#### 2. Search by Vessel
```bash
# Find all MSC vessel executions
curl "http://localhost:3000/api/vessel-visit-executions?vesselName=MSC"
```

#### 3. Get Statistics
```bash
# Overall performance
curl "http://localhost:3000/api/vessel-visit-executions/statistics"

# Period-specific statistics
curl "http://localhost:3000/api/vessel-visit-executions/statistics?startDate=2025-12-01T00:00:00Z&endDate=2025-12-10T23:59:59Z"
```

#### 4. Get All Executions
```bash
curl "http://localhost:3000/api/vessel-visit-executions"
```

## 🚀 Running the Server

1. Navigate to OEM backend:
```bash
cd OEM_module_backend
```

2. Install dependencies (if not done):
```bash
npm install
```

3. Start the server:
```bash
npm run dev
```

4. Access Swagger documentation:
```
http://localhost:3000/docs
```

## 📊 Performance Metrics

The system tracks:
- **Total Duration**: Time from arrival to departure (minutes)
- **Delay Time**: Delays encountered during execution (minutes)
- **Efficiency Score**: 0-100 rating based on performance
- **Incidents**: Number and severity of incidents
- **Operations**: Individual cargo operations with timings

## 🔄 Integration with Other Modules

### MDR Module (C# .NET)
- VesselVisitExecution references `vesselVisitId` from MDR
- Logical reference only, no foreign key
- Maintains loose coupling between modules

### Operation Plans
- Each execution is linked to an `operationPlanId`
- Can track execution vs. plan variance

## 🛠️ Future Enhancements

1. **Database Integration**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Real-time Updates**: WebSocket support for live execution tracking
3. **Advanced Analytics**: Machine learning for delay prediction
4. **Reports**: PDF/Excel export of execution history
5. **Dashboards**: Visual analytics for performance trends

## 📝 Notes

- All timestamps use ISO 8601 format (UTC)
- Search is case-insensitive for vessel names
- Date range searches are inclusive
- Sample data is automatically seeded on server start
- Swagger UI provides interactive API testing

## ✅ US 4.1.10 Verification

| Acceptance Criteria | Status | Verification |
|---------------------|--------|--------------|
| Search by period | ✅ | `GET /api/vessel-visit-executions?startDate=...&endDate=...` |
| Search by vessel | ✅ | `GET /api/vessel-visit-executions?vesselName=...` |
| Combined filters | ✅ | Multiple query parameters supported |
| View execution details | ✅ | Full execution data in response |
| Performance statistics | ✅ | `GET /api/vessel-visit-executions/statistics` |
| Review history | ✅ | All search endpoints support historical data |

---

**Implementation Date**: December 2025  
**Technology Stack**: Node.js, TypeScript, Fastify, Zod  
**Module**: OEM (Operations & Execution Management)
