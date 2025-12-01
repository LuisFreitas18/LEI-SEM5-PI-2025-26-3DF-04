# OEM Module - Operations & Execution Management

## Overview
The Operations & Execution Management (OEM) module manages execution data of port activities, bridging the gap between operations planning and actual execution.

## Architecture
- **Independent Backend Service**: Separate ASP.NET Core Web API
- **DDD/Clean Architecture**: Domain-driven design with clear separation of concerns
- **REST API**: Full CRUD operations for all business concepts
- **PostgreSQL**: Schema `oem` in shared database
- **Auth0 Integration**: JWT-based authentication with RBAC

## Project Structure

```
OEM/
├── Domain/                     # Business logic layer
│   ├── OperationPlans/        # Planned cargo operations
│   ├── VesselVisitExecutions/ # Actual execution records
│   ├── Incidents/             # Unexpected events
│   ├── ComplementaryTasks/    # Non-cargo activities
│   └── Shared/                # Base classes, exceptions
│
├── Application/               # Application services
│
├── Infrastructure/            # Data access layer
│   ├── OemDbContext.cs
│   └── Repositories/
│
├── Controllers/               # REST API endpoints
│
├── Integration/               # Communication with MDR module
│   └── MdrApiClient.cs
│
├── Program.cs                 # Application entry point
└── appsettings.json          # Configuration
```

## Key Concepts

### 1. Operation Plans
- Stores scheduling results from Planning & Scheduling component
- Represents PLANNED cargo operations for vessel visits
- Status: Draft → Approved → InExecution → Completed/Cancelled

### 2. Vessel Visit Executions (VVE)
- Records ACTUAL vessel arrivals, departures
- Tracks real execution of cargo operations
- Compares planned vs actual times

### 3. Incidents
- Manages unexpected events/disruptions
- Types: Delay, Equipment Failure, Weather, Safety, etc.
- Impact tracking on operations

### 4. Complementary Tasks
- Non-cargo activities (inspections, maintenance, cleaning)
- Categories: Safety, Environmental, Administrative, etc.

## Inter-Module Communication

**OEM → MDR (REST API)**:
- Validate VesselVisit exists before creating OperationPlan
- Fetch Resource information
- Retrieve Dock details

**No Direct Database Access**: All communication via REST APIs

## API Endpoints (Planned)

### Operation Plans
- `GET /api/operation-plans` - List all plans
- `GET /api/operation-plans/{id}` - Get by ID
- `POST /api/operation-plans` - Create new plan
- `PUT /api/operation-plans/{id}` - Update plan
- `DELETE /api/operation-plans/{id}` - Delete plan
- `PATCH /api/operation-plans/{id}/approve` - Approve plan

### Vessel Visit Executions
- `GET /api/vessel-visit-executions` - List all VVEs
- `GET /api/vessel-visit-executions/{id}` - Get by ID
- `POST /api/vessel-visit-executions` - Start execution
- `PATCH /api/vessel-visit-executions/{id}/complete` - Complete execution

### Incidents
- `GET /api/incidents` - List all incidents
- `POST /api/incidents` - Report incident
- `PATCH /api/incidents/{id}/resolve` - Resolve incident

### Complementary Tasks
- `GET /api/complementary-tasks` - List tasks
- `POST /api/complementary-tasks` - Create task

## Authentication & Authorization

### Roles
- **LogisticsOperator**: CRUD Operation Plans, VVE
- **PortAuthority**: Read-only access, reports
- **Administrator**: Full access including incidents

### Example Claims
```json
{
  "https://port-management.com/roles": ["LogisticsOperator"],
  "sub": "auth0|12345",
  "name": "John Doe"
}
```

## Running the Module

```bash
cd OEM
dotnet restore
dotnet run
```

API will be available at: `http://localhost:5100` (configure port in launchSettings.json)

Swagger UI: `http://localhost:5100/swagger`

## Database Migrations

```bash
dotnet ef migrations add InitialCreate --context OemDbContext
dotnet ef database update --context OemDbContext
```

## Configuration

### appsettings.json
- **ConnectionStrings:OEMDatabase**: PostgreSQL connection (schema `oem`)
- **Auth0:Domain**: Auth0 tenant
- **Auth0:Audience**: API identifier
- **MdrApiBaseUrl**: Base URL for MDR module API

## Development Status

✅ Project structure created
✅ Base domain model (OperationPlan, PlannedOperation)
⏳ Complete domain entities (VVE, Incidents, Tasks)
⏳ Infrastructure layer (EF Core, repositories)
⏳ Application services
⏳ REST API controllers
⏳ MDR API client integration
⏳ Unit tests

## Next Steps

1. Complete domain model for VVE, Incidents, ComplementaryTasks
2. Implement EF Core DbContext and configurations
3. Create repositories and Unit of Work
4. Implement application services
5. Add REST API controllers
6. Setup database migrations
7. Implement MDR API client
8. Add comprehensive unit tests
9. Integration testing with MDR module
10. Swagger documentation refinement
