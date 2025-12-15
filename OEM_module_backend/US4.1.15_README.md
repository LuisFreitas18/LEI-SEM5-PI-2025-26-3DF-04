# US 4.1.15 - Complementary Tasks Management

## 📋 User Story
**As a Logistics Operator**, I want to record and manage complementary tasks performed during vessel visits (e.g., maintenance, inspections, refueling, safety checks), so that I can track activities that may impact cargo operations and vessel turnaround time.

## 🎯 Acceptance Criteria
- ✅ Register complementary tasks with unique ID, category, description, and time period
- ✅ Associate tasks with specific vessel visits
- ✅ Mark tasks as suspending cargo operations when applicable
- ✅ Complete, cancel, or update task status
- ✅ Search and filter tasks by vessel visit, status, date range, or category
- ✅ Highlight ongoing tasks that impact cargo operations
- ✅ Soft delete with restore capability

## 🏗️ Implementation

### Architecture
- **Backend**: Node.js/TypeScript with Fastify (OEM Module)
- **Frontend**: React + TypeScript
- **Location**: `OEM_module_backend/` + `spa/src/pages/ComplementaryTasksPage.tsx`
- **Storage**: In-memory (can be replaced with database)
- **Validation**: Zod schemas

### Components Created

#### 1. Data Model
**File**: `src/models/complementaryTask.ts`

```typescript
interface ComplementaryTask {
  id: string;
  taskId: string; // Unique identifier (e.g., "TASK-001")
  vesselVisitId: string;
  category: string; // e.g., "Maintenance", "Inspection", "Safety"
  description: string;
  startTime: Date;
  endTime?: Date;
  status: TaskStatus; // Ongoing, Completed, Cancelled
  suspendCargoOperations: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
  isDeleted: boolean;
}

enum TaskStatus {
  Ongoing, Completed, Cancelled
}
```

**Features**:
- Unique task identification
- Category-based classification
- Time tracking (start/end)
- Impact flag for cargo operations
- Soft delete support

#### 2. Validation Schemas
**File**: `src/schemas/complementaryTaskSchemas.ts`

- `complementaryTaskSchema` - Full task DTO
- `createComplementaryTaskSchema` - Create request validation
- `updateComplementaryTaskSchema` - Update request validation
- `completeTaskSchema` - Complete task request
- `searchComplementaryTaskSchema` - Search filters

#### 3. Service Layer
**File**: `src/services/complementaryTaskService.ts`

**Methods**:
- `getAllTasks()` - Get all active tasks
- `getAllTasksIncludingDeleted()` - Get all including soft-deleted
- `getTaskById(id)` - Get single task
- `getTaskByTaskId(taskId)` - Get by unique task ID
- `getTasksByVesselVisitId(vesselVisitId)` - Get tasks for vessel visit
- `getTasksByStatus(status)` - Filter by status
- `getOngoingTasksImpactingOperations()` - Critical tasks affecting cargo
- `searchByDateRange(start, end)` - Date-based search
- `search(filters)` - Advanced multi-filter search
- `createTask(data)` - Create new task
- `updateTask(id, data)` - Update existing task
- `completeTask(id, endTime?)` - Mark task complete
- `cancelTask(id)` - Cancel ongoing task
- `softDeleteTask(id)` - Soft delete
- `hardDeleteTask(id)` - Permanent delete
- `restoreTask(id)` - Restore soft-deleted task

---

## 📡 API Endpoints

### Get All Tasks
```http
GET /api/complementary-tasks
```

**Query Parameters**:
- `includeDeleted` - Include soft-deleted tasks (true/false)

**Response**:
```json
[
  {
    "id": "uuid",
    "taskId": "TASK-001",
    "vesselVisitId": "VV-001",
    "category": "Maintenance",
    "description": "Engine maintenance check",
    "startTime": "2025-12-13T09:00:00Z",
    "endTime": null,
    "status": "Ongoing",
    "suspendCargoOperations": true,
    "notes": "Critical maintenance required",
    "createdAt": "2025-12-13T08:00:00Z",
    "isDeleted": false
  }
]
```

---

### Search Tasks with Filters
```http
GET /api/complementary-tasks/search
```

**Query Parameters**:
- `vesselVisitId` - Filter by vessel visit
- `status` - Filter by status (Ongoing, Completed, Cancelled)
- `category` - Filter by category (partial match)
- `startDate` - Start of date range (ISO 8601)
- `endDate` - End of date range (ISO 8601)
- `impactingOperations` - Only tasks suspending cargo (true/false)

**Example**:
```http
GET /api/complementary-tasks/search?status=Ongoing&impactingOperations=true
```

---

### Get Tasks Impacting Operations
```http
GET /api/complementary-tasks/impacting-operations
```

Returns all ongoing tasks that suspend cargo operations.

---

### Get Task by ID
```http
GET /api/complementary-tasks/:id
```

**Response**: Single task object or 404

---

### Get Tasks by Vessel Visit
```http
GET /api/complementary-tasks/by-vessel-visit/:vesselVisitId
```

Returns all tasks for a specific vessel visit.

---

### Get Tasks by Status
```http
GET /api/complementary-tasks/by-status/:status
```

**Parameters**:
- `status` - Ongoing, Completed, or Cancelled

---

### Create New Task
```http
POST /api/complementary-tasks
```

**Request Body**:
```json
{
  "taskId": "TASK-003",
  "vesselVisitId": "VV-002",
  "category": "Refueling",
  "description": "Vessel refueling operation",
  "startTime": "2025-12-13T08:00:00Z",
  "endTime": null,
  "suspendCargoOperations": true,
  "notes": "Refueling must be completed before loading cargo"
}
```

**Response**: `201 Created` with task object

---

### Update Task
```http
PUT /api/complementary-tasks/:id
```

**Request Body** (all fields optional):
```json
{
  "category": "Inspection",
  "description": "Updated description",
  "startTime": "2025-12-13T10:00:00Z",
  "endTime": "2025-12-13T11:00:00Z",
  "suspendCargoOperations": false,
  "notes": "Updated notes"
}
```

---

### Complete Task
```http
POST /api/complementary-tasks/:id/complete
```

**Request Body** (optional):
```json
{
  "endTime": "2025-12-13T12:00:00Z"
}
```

If `endTime` is not provided, current time is used.

---

### Cancel Task
```http
POST /api/complementary-tasks/:id/cancel
```

Cancels an ongoing task. Completed or cancelled tasks cannot be cancelled again.

---

### Delete Task
```http
DELETE /api/complementary-tasks/:id
```

**Query Parameters**:
- `permanent` - Permanently delete (true/false). Default: soft delete

**Response**: `204 No Content`

---

### Restore Deleted Task
```http
POST /api/complementary-tasks/:id/restore
```

Restores a soft-deleted task.

---

## 🎨 Frontend Integration

### Page Location
`spa/src/pages/ComplementaryTasksPage.tsx`

### Features
- ✅ Full CRUD operations
- ✅ Search and filter panel
- ✅ Highlighting of ongoing tasks impacting cargo
- ✅ Complete and cancel actions
- ✅ Role-based permissions (LogisticsOperator, PortAuthorityOfficer, Administrator)
- ✅ Responsive table with action buttons

### Service Location
`spa/src/services/api/complementaryTaskService.ts`

**Note**: Uses **OEM Backend** on port **5100** (Node.js), not the C# API on port 5000.

---

## 🔒 Permissions

| Action | LogisticsOperator | PortAuthorityOfficer | Administrator |
|--------|-------------------|---------------------|---------------|
| View   | ✅                | ✅                  | ✅            |
| Create | ✅                | ❌                  | ✅            |
| Update | ✅                | ❌                  | ✅            |
| Complete | ✅              | ❌                  | ✅            |
| Cancel | ✅                | ❌                  | ✅            |
| Delete | ❌                | ✅                  | ✅            |

---

## 🧪 Testing

### Sample Test Data
The model includes 3 pre-seeded tasks:
- **TASK-001**: Ongoing engine maintenance (suspends cargo)
- **TASK-002**: Completed safety inspection (no impact)
- **TASK-003**: Ongoing refueling (suspends cargo)

### Test Scenarios

#### 1. Create Task
```bash
curl -X POST http://localhost:5100/api/complementary-tasks \
  -H "Content-Type: application/json" \
  -d '{
    "taskId": "TASK-004",
    "vesselVisitId": "VV-001",
    "category": "Safety",
    "description": "Fire safety inspection",
    "startTime": "2025-12-13T14:00:00Z",
    "suspendCargoOperations": false
  }'
```

#### 2. Get Ongoing Impacting Tasks
```bash
curl http://localhost:5100/api/complementary-tasks/impacting-operations
```

#### 3. Complete Task
```bash
curl -X POST http://localhost:5100/api/complementary-tasks/{id}/complete \
  -H "Content-Type: application/json" \
  -d '{
    "endTime": "2025-12-13T16:00:00Z"
  }'
```

#### 4. Search by Date Range
```bash
curl "http://localhost:5100/api/complementary-tasks/search?startDate=2025-12-01T00:00:00Z&endDate=2025-12-31T23:59:59Z"
```

---

## 📊 Swagger Documentation

Access interactive API documentation at:
```
http://localhost:5100/docs
```

All endpoints are documented with:
- Request/response schemas
- Validation rules
- Example payloads
- Error responses

---

## 🔄 Integration with Vessel Visits

Complementary tasks are associated with vessel visits via `vesselVisitId`. This allows:
- Tracking all activities during a vessel's port stay
- Identifying tasks that may delay departure
- Analyzing impact on turnaround time
- Coordinating cargo operations around critical tasks

---

## 🚀 Running the Backend

```bash
cd OEM_module_backend
npm install
npm run dev
```

Backend runs on: `http://localhost:5100`

---

## ✅ Acceptance Criteria Verification

| Criterion | Status |
|-----------|--------|
| Register tasks with unique ID | ✅ |
| Associate with vessel visits | ✅ |
| Mark tasks suspending cargo ops | ✅ |
| Complete/cancel/update status | ✅ |
| Search by multiple filters | ✅ |
| Highlight impacting tasks | ✅ |
| Soft delete with restore | ✅ |

**All acceptance criteria met!** ✅

---

## 📝 Notes

- Uses in-memory storage (replace with PostgreSQL/MongoDB in production)
- All datetime fields use ISO 8601 format
- TaskId must be unique across all tasks
- Completed tasks cannot be cancelled
- Cancelled tasks cannot be completed
- End time must be after start time
- Frontend automatically detects host and connects to port 5100
