# US 4.1.15 - Complementary Tasks Management

## 📋 User Story
**As a Logistics Operator**, I want to record and manage Complementary Tasks performed during vessel visits, so that non-cargo activities (e.g., inspections, cleaning, maintenance) can be tracked and correlated with operational efficiency.

## 🎯 Acceptance Criteria

### ✅ Implemented Features

1. **Task Types**
   - ✅ Tasks can run in parallel with cargo operations
   - ✅ Tasks can suspend cargo operations temporarily
   - ✅ `suspendCargoOperations` flag controls this behavior

2. **CRUD Operations via REST API**
   - ✅ Create new complementary tasks
   - ✅ Read/List tasks with filtering
   - ✅ Update existing tasks
   - ✅ Delete tasks (soft delete with restore capability)
   - ✅ Complete and cancel tasks

3. **SPA Features**
   - ✅ Simple form to log/edit complementary tasks
   - ✅ Filtering and listing by vessel, date range, status, category
   - ✅ Highlighting ongoing tasks impacting operations
   - ✅ Alert banner for tasks currently suspending cargo operations

4. **Task Record Fields**
   - ✅ Unique generated ID (`taskId` - e.g., TASK-0001)
   - ✅ Reference to Category (Maintenance, Inspection, Safety, Refueling, Cleaning, Repair, Regulatory, Other)
   - ✅ Responsible team/service field
   - ✅ Start and end timestamps
   - ✅ Completion status (Ongoing, Completed, Cancelled)
   - ✅ VVE (Vessel Visit Execution) reference
   - ✅ Suspend cargo operations flag

## 🏗️ Implementation Structure

### Backend (Node.js/TypeScript - OEM Module)

#### 1. Data Model
**Location**: `OEM_module_backend/src/Interfaces/ComplementaryTask.ts`

```typescript
interface IComplementaryTask {
  id: string;
  taskId: string;  // Auto-generated (TASK-0001, TASK-0002, etc.)
  vesselVisitExecutionId: ObjectId;
  category: TaskCategory;
  description: string;
  responsibleTeam: string;
  startTime: Date;
  endTime?: Date;
  status: TaskStatus;  // Ongoing | Completed | Cancelled
  suspendCargoOperations: boolean;  // true = blocks cargo ops
  notes?: string;
  createdAt: Date;
  updatedAt?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
}
```

#### 2. Schema
**Location**: `OEM_module_backend/src/Schemas/ComplementaryTaskSchema.ts`

- Mongoose schema with validation
- Indexes for performance (status, suspendCargoOperations, timestamps)
- Virtual `id` field for consistency
- References VesselVisitExecution

#### 3. Service Layer
**Location**: `OEM_module_backend/src/Services/ComplementaryTaskService.ts`

**Methods**:
- `getAllComplementaryTasks()` - Get all tasks
- `getNonDeletedComplementaryTasks()` - Get active tasks
- `getSoftDeletedComplementaryTasks()` - Get deleted tasks
- `getComplementaryTaskById(id)` - Get by ID
- `searchComplementaryTasks(filters)` - Advanced filtering
- `getOngoingTasks()` - Get tasks currently impacting operations
- `createComplementaryTask(data)` - Create new task
- `updateComplementaryTask(id, data)` - Update task
- `completeComplementaryTask(id)` - Mark as completed
- `cancelComplementaryTask(id)` - Cancel task
- `softDeleteComplementaryTask(id)` - Soft delete
- `hardDeleteComplementaryTask(id)` - Permanent delete
- `restoreComplementaryTask(id)` - Restore deleted task

#### 4. REST API Routes
**Location**: `OEM_module_backend/src/ControllerRoutes/ComplementaryTaskRoutes.ts`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/complementary-tasks/all` | Get all tasks (including deleted) |
| GET | `/api/complementary-tasks` | Get non-deleted tasks |
| GET | `/api/complementary-tasks/deleted` | Get soft-deleted tasks |
| GET | `/api/complementary-tasks/search?...` | Search with filters |
| GET | `/api/complementary-tasks/ongoing` | Get ongoing impacting tasks |
| GET | `/api/complementary-tasks/:id` | Get by ID |
| POST | `/api/complementary-tasks` | Create new task |
| PUT | `/api/complementary-tasks/:id` | Update task |
| PUT | `/api/complementary-tasks/:id/complete` | Complete task |
| PUT | `/api/complementary-tasks/:id/cancel` | Cancel task |
| PUT | `/api/complementary-tasks/:id/restore` | Restore deleted task |
| DELETE | `/api/complementary-tasks/soft/:id` | Soft delete |
| DELETE | `/api/complementary-tasks/:id` | Hard delete |

**Authorization**: LogisticsOperator, Administrator roles required

### Frontend (React/TypeScript)

#### 1. API Service
**Location**: `spa/src/services/api/complementaryTaskService.ts`

- Axios-based client for OEM backend
- Type-safe interfaces matching backend
- Error handling with user-friendly messages

#### 2. Page Component
**Location**: `spa/src/pages/ComplementaryTasksPage.tsx`

**Features**:
- ✅ Alert banner for ongoing impacting tasks
- ✅ Advanced filter panel (vessel visit, status, category, date range, impact)
- ✅ Table view with visual highlighting
- ✅ Action buttons (view, edit, complete, cancel, delete)
- ✅ Create/Edit modal form
- ✅ Details modal with full task information
- ✅ Icons for categories
- ✅ Status badges with color coding

#### 3. Styling
**Location**: `spa/src/pages/ComplementaryTasksPage.css`

- Responsive design
- Color-coded badges and alerts
- Highlighted rows for impacting tasks
- Modal overlays
- Form layouts

## 🚀 Usage

### Starting the Backend

```bash
cd OEM_module_backend
npm install
npm run dev  # Runs on http://localhost:5100
```

### Starting the Frontend

```bash
cd spa
npm install
npm run dev  # Runs on http://localhost:5173
```

### Creating a Complementary Task

1. Navigate to **Complementary Tasks** page
2. Click **➕ Create New Task**
3. Fill in the form:
   - Select Vessel Visit Execution
   - Choose Category
   - Enter Responsible Team
   - Add Description
   - Set Start Time
   - Check "Suspend Cargo Operations" if needed
4. Click **Create Task**

### Filtering Tasks

- **Vessel Visit**: Filter by specific vessel visit execution
- **Status**: Ongoing, Completed, or Cancelled
- **Category**: Maintenance, Inspection, Safety, etc.
- **Date Range**: Start and End dates
- **Only Impacting Operations**: Show only tasks suspending cargo

### Managing Task Status

- **Complete**: Marks task as completed, sets end time automatically
- **Cancel**: Cancels the task, sets end time automatically
- **Delete**: Soft deletes (can be restored)

## 📊 Data Flow

```
Frontend (React)
    ↓ HTTP Request
OEM Backend API (Fastify/Node.js)
    ↓ Service Layer
MongoDB (via Mongoose)
    ↓ Response
Service Layer
    ↓ JSON Response
Frontend (React UI Update)
```

## 🔒 Security

- **Authentication**: JWT-based (Auth0)
- **Authorization**: Role-based (LogisticsOperator, Administrator)
- **Input Validation**: Zod schemas on backend
- **CORS**: Configured for cross-origin requests

## 🧪 Testing

### Backend Testing

```bash
cd OEM_module_backend

# Test health check
curl http://localhost:5100/api/health

# Test get all tasks
curl http://localhost:5100/api/complementary-tasks

# Test create task
curl -X POST http://localhost:5100/api/complementary-tasks \
  -H "Content-Type: application/json" \
  -d '{
    "vesselVisitExecutionId": "...",
    "category": "Maintenance",
    "description": "Engine maintenance",
    "responsibleTeam": "Engineering Team",
    "startTime": "2025-12-25T10:00:00Z",
    "suspendCargoOperations": true
  }'
```

### Frontend Testing

1. Open browser to `http://localhost:5173`
2. Login as LogisticsOperator or Administrator
3. Navigate to Complementary Tasks
4. Test CRUD operations
5. Verify filtering works
6. Check that impacting tasks are highlighted

## 📈 Performance Considerations

- **Database Indexes**: 
  - `taskId` (unique)
  - `vesselVisitExecutionId`
  - `status`, `suspendCargoOperations` (compound)
  - `startTime`, `endTime`
- **Pagination**: Can be added for large datasets
- **Caching**: Consider Redis for frequently accessed data

## 🔧 Configuration

### Backend Configuration
**File**: `OEM_module_backend/.env`

```env
PORT=5100
MONGODB_URI=mongodb://localhost:27017/oem_db
NODE_ENV=development
```

### Frontend Configuration
**File**: `spa/src/services/api/complementaryTaskService.ts`

```typescript
const OEM_BASE_URL = 'http://localhost:5100';
```

## 📝 Notes

1. **Task ID Generation**: Auto-incremented with zero-padding (TASK-0001, TASK-0002, etc.)
2. **Soft Delete**: Tasks are marked as deleted, not removed from database
3. **VVE Reference**: Links to existing Vessel Visit Executions
4. **Status Transitions**: 
   - Ongoing → Completed
   - Ongoing → Cancelled
   - (No other transitions allowed)

## 🐛 Known Issues

None at this time.

## 🔮 Future Enhancements

1. **Notifications**: Alert operators when tasks impact operations
2. **Analytics**: Dashboard showing task statistics
3. **Export**: Export tasks to CSV/Excel
4. **Task Templates**: Pre-defined task templates for common activities
5. **Integration**: Link tasks to specific cargo operations affected

## 👥 Roles & Permissions

| Role | Create | Read | Update | Delete | Complete | Cancel |
|------|--------|------|--------|--------|----------|--------|
| LogisticsOperator | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Administrator | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| PortAuthorityOfficer | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Other | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

## 📞 Support

For issues or questions:
- Check application logs: `OEM_module_backend/logs/`
- Review browser console for frontend errors
- Verify MongoDB connection
- Ensure all services are running

---

**Implementation Date**: December 25, 2025  
**Version**: 1.0.0  
**Status**: ✅ Complete
