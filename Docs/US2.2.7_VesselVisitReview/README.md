# US 2.2.7 - Vessel Visit Review & Approval

## Overview
This User Story implements the review and approval workflow for Vessel Visit Notifications in the Port Management System, allowing Port Authority Officers to approve or reject pending visit requests to maintain control over docking schedules.

## User Story
**As a** Port Authority Officer  
**I want to** review pending Vessel Visit Notifications and approve or reject them  
**So that** docking schedules remain under port control

## Documentation Structure

This documentation follows the **C4 Model** combined with the **4+1 Architectural Views** approach, implementing **Hexagonal Architecture (Ports & Adapters)** and **Onion Architecture** principles.

### Architectural Principles

#### Ports & Adapters (Hexagonal Architecture)
- **Ports**: Interfaces defined in the domain/application layer (e.g., `IVesselVisitRepository`, `IDockRepository`, `IUnitOfWork`)
- **Adapters**: Concrete implementations in the infrastructure layer (e.g., `VesselVisitRepository`, `DockRepository`)
- **Dependency Rule**: Dependencies point inward - infrastructure depends on domain, never the reverse

#### Onion Architecture Layers
1. **Domain Layer** (Core): Entities (VesselVisit), Value Objects (DecisionLog), Domain Logic
2. **Application Layer**: Services (VesselVisitService), Use Cases, Application Logic
3. **Interface Adapters Layer**: Controllers, DTOs, Repository Implementations
4. **Frameworks & Drivers Layer**: Database, Web Framework, External Services

### Level 1 - System Context
**Perspective:** High-level system overview

- **Logical View:**
  - `LogicalView/US2.2.7-Context.puml` - System context diagram showing Vessel Visit Review within Port Management System
  
- **Process View:**
  - `ProcessView/US2.2.7-SSD.puml` - System Sequence Diagram (SSD) showing officer interactions
  
- **Use Cases:**
  - `UseCases/US2.2.7-UseCases.puml` - Use case diagram: List, Review, Approve, Reject, Filter, View History

### Level 2 - Container Level
**Perspective:** System decomposition into containers (applications/services)

- **Logical View:**
  - `LogicalView/US2.2.7-Containers.puml` - Container diagram showing Web UI, API, Business Logic, Data Access, and Database
  
- **Process View:**
  - `ProcessView/US2.2.7-Sequence.puml` - Detailed sequence diagram with approval/rejection flows
  
- **Implementation View:**
  - `ImplementationView/US2.2.7-Packages.puml` - Package dependencies (Controllers, Domain, Infrastructure)
  
- **Physical View:**
  - `PhysicalView/US2.2.7-PhysicalView.puml` - 3-tier deployment architecture (Client, Application Server, Database Server)

### Level 3 - Component Level
**Perspective:** Internal structure of containers

- **Logical View:**
  - `LogicalView/US2.2.7-Components.puml` - Onion Architecture with Ports & Adapters pattern
  - `LogicalView/N3-VL-VesselVisitDomain.puml` - Domain model with aggregate relationships
  
- **Process View:**
  - `ProcessView/US2.2.7-ApproveSequence.puml` - Approve visit sequence (simplified)
  - `ProcessView/US2.2.7-RejectSequence.puml` - Reject visit sequence (simplified)
  
- **Implementation View:**
  - `ImplementationView/US2.2.7-ImplementationView.puml` - Implementation packages and dependencies
  
- **Physical View:**
  - `PhysicalView/US2.2.7-PhysicalView.puml` - Deployment with runtime components and database schema

### Level 4 - Code Level
**Perspective:** Class and code structure details

- **Logical View:**
  - `LogicalView/US2.2.7-Components.puml` - Component relationships at code level
  
- **Implementation View:**
  - `ImplementationView/US2.2.7-ClassStructure.puml` - Detailed class diagram with Ports & Adapters
  
- **Process View:**
  - `ProcessView/US2.2.7-GetPendingVisits.puml` - Get pending visits detailed sequence
  - `ProcessView/US2.2.7-ApproveVisit.puml` - Approve visit detailed sequence
  - `ProcessView/US2.2.7-RejectVisit.puml` - Reject visit detailed sequence
  
- **Physical View:**
  - `PhysicalView/US2.2.7-PhysicalView.puml` - Detailed deployment with database schema details

## Domain Model

### Aggregate Root
- **VesselVisit** (Aggregate Root)
  - Identity: `VesselVisitId` (GUID)
  - Properties:
    - `VisitId` (string): Unique visit identifier
    - `ETA` (DateTime): Expected Time of Arrival
    - `ETD` (DateTime): Expected Time of Departure
    - `VisitStatus` (VisitStatusEnum): Current status
    - `RejectionReason` (string): Reason if rejected
    - `DecisionLogs` (IEnumerable<DecisionLog>): Audit trail
  - Methods:
    - `ChangeVisitStatus(status, reason)`: Transition status with validation
    - `AddDecisionLog(decisionLog)`: Record officer decision
    - `AssignDock(dock)`: Assign dock on approval

### Value Objects

#### DecisionLog
- **Properties**:
  - `Timestamp` (DateTime): When decision was made
  - `DecisionStatus` (VisitStatusEnum): Approved or Rejected
  - `OfficerId` (string): Who made the decision
- **Characteristics**: Immutable, provides audit trail

#### VisitStatusEnum
- **Values**:
  - `InProgress` (1): Being created by shipping agent
  - `Submitted` (2): Awaiting port authority review
  - `Approved` (3): Accepted by port authority
  - `Rejected` (4): Denied by port authority

### Repository Interfaces (Ports)

#### IVesselVisitRepository (Port - Interface in Domain/Application Layer)
- `GetAllAsync()` - Retrieve all vessel visits
- `GetByIdAsync(id)` - Get visit by ID
- `GetByStatusAsync(status)` - Filter visits by status (e.g., Submitted)
- `AddAsync(vesselVisit)` - Create new visit
- `UpdateAsync(vesselVisit)` - Update existing visit

#### IDockRepository (Port - Interface in Domain/Application Layer)
- `GetByIdAsync(id)` - Get dock by ID
- `IsAvailableAsync(dockId, eta, etd)` - Check dock availability

### Repository Implementations (Adapters)

#### VesselVisitRepository (Adapter - Implementation in Infrastructure Layer)
- Implements `IVesselVisitRepository` port
- Uses Entity Framework Core for data access
- Depends on `PortManagementDbContext`
- Specific query: `GetByStatusAsync(VisitStatusEnum.Submitted)` for pending visits

#### DockRepository (Adapter - Implementation in Infrastructure Layer)
- Implements `IDockRepository` port
- Validates dock availability for time slots

### Service

- **VesselVisitService**
  - Orchestrates review and approval workflow
  - Enforces business rules (see below)
  - Manages transactions via Unit of Work
  - Maps between domain objects and DTOs
  - **Key Methods (US 2.2.7)**:
    - `GetPendingAsync()` - Retrieve visits with status "Submitted"
    - `ApproveVisitAsync(visitId, dockId, officerId)` - Approve visit
    - `RejectVisitAsync(visitId, reason, officerId)` - Reject visit

### DTOs

- **VesselVisitDto**
  - Complete visit information for display
  
- **ApprovalDto**
  - `DockId` (string): Assigned dock
  - `OfficerId` (string): Approving officer
  
- **RejectionDto**
  - `Reason` (string): Rejection justification
  - `OfficerId` (string): Rejecting officer

## Business Rules (US 2.2.7 Specific)

### Status Transition Rules
1. **Only Submitted visits can be approved or rejected**
   - Validation: `if (visit.VisitStatus != VisitStatusEnum.Submitted) throw exception`
   
2. **Approval requires dock assignment**
   - Validation: `if (status == Approved && dockId == null) throw exception`
   
3. **Rejection requires reason**
   - Validation: `if (status == Rejected && string.IsNullOrWhiteSpace(reason)) throw exception`

### Decision Logging
4. **Every approval/rejection creates a DecisionLog**
   - Contains: timestamp, decision status, officer ID
   - Immutable audit record

### Authorization
5. **Only Port Authority Officers can approve/reject**
   - Enforced via authentication middleware

## API Endpoints (US 2.2.7)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/vesselvisits?status=Submitted` | List pending visits | - | 200 OK (array) |
| GET | `/api/vesselvisits/{id}` | Get visit details | - | 200 OK / 404 |
| PUT | `/api/vesselvisits/{id}/approve` | Approve visit | `{dockId, officerId}` | 200 OK / 400 / 404 |
| PUT | `/api/vesselvisits/{id}/reject` | Reject visit | `{reason, officerId}` | 200 OK / 400 / 404 |

## Technology Stack

- **Framework**: ASP.NET Core 8.0
- **ORM**: Entity Framework Core
- **Database**: SQL Server (Logistics schema)
- **Architecture**: Hexagonal Architecture (Ports & Adapters) + Onion Architecture (DDD)
- **Patterns**: Repository (Port), Adapter, Unit of Work, Aggregate Root, Value Object

## Key Architectural Decisions

### Dependency Inversion
- Domain layer defines **ports** (interfaces): `IVesselVisitRepository`, `IDockRepository`, `IUnitOfWork`
- Infrastructure layer implements **adapters**: `VesselVisitRepository`, `DockRepository`, `UnitOfWork`
- Application services depend on ports, not concrete implementations
- Enables testability and flexibility

### Layer Separation
```
┌─────────────────────────────────────────┐
│   Frameworks & Drivers (External)      │  ← Database, Web Server
├─────────────────────────────────────────┤
│   Interface Adapters (Implements)      │  ← Controllers, Repositories (Adapters)
├─────────────────────────────────────────┤
│   Application (Business Logic)         │  ← Services, Ports (Interfaces)
├─────────────────────────────────────────┤
│   Domain (Core)                         │  ← Entities, Value Objects
└─────────────────────────────────────────┘
        ↑ Dependencies point inward ↑
```

### Ports vs Adapters
- **Port** (`IVesselVisitRepository`): Interface defined by application needs
- **Adapter** (`VesselVisitRepository`): Implementation that adapts infrastructure to port
- Application layer is independent of infrastructure details

### DecisionLog as Value Object
- Immutable audit trail
- Cannot be modified after creation
- Ensures compliance and traceability

## Database Schema

### VesselVisits Table
```sql
CREATE TABLE VesselVisits (
    Id uniqueidentifier PRIMARY KEY,
    VisitId nvarchar(50) NOT NULL,
    ETA datetime2 NOT NULL,
    ETD datetime2 NOT NULL,
    VisitStatus int NOT NULL, -- 1=InProgress, 2=Submitted, 3=Approved, 4=Rejected
    RejectionReason nvarchar(500) NULL,
    DecisionLogs nvarchar(MAX) NULL, -- JSON array
    VesselId uniqueidentifier NOT NULL,
    DockId uniqueidentifier NULL, -- Required for Approved, NULL for others
    ShippingAgentRepresentativeId uniqueidentifier NOT NULL,
    CONSTRAINT FK_VesselVisits_Vessels FOREIGN KEY (VesselId) REFERENCES Vessels(Id),
    CONSTRAINT FK_VesselVisits_Docks FOREIGN KEY (DockId) REFERENCES Docks(Id),
    CONSTRAINT FK_VesselVisits_ShippingAgentRepresentatives 
        FOREIGN KEY (ShippingAgentRepresentativeId) 
        REFERENCES ShippingAgentRepresentatives(Id)
);

CREATE INDEX IX_VesselVisits_VisitStatus ON VesselVisits(VisitStatus);
CREATE INDEX IX_VesselVisits_ETA ON VesselVisits(ETA);
```

### DecisionLogs Structure (JSON)
```json
[
  {
    "timestamp": "2025-10-24T14:30:00Z",
    "decisionStatus": 3,
    "officerId": "PAO-12345"
  }
]
```

## Workflow

### Approve Visit Workflow
1. Officer requests pending visits (status = Submitted)
2. Officer selects a visit to review
3. Officer views complete visit details
4. Officer selects dock and confirms approval
5. System validates:
   - Visit exists
   - Visit status is Submitted
   - Dock exists and is available
6. System updates:
   - Change status to Approved
   - Assign dock
   - Create DecisionLog entry
7. System commits transaction
8. System returns confirmation

### Reject Visit Workflow
1. Officer requests pending visits (status = Submitted)
2. Officer selects a visit to review
3. Officer enters rejection reason
4. System validates:
   - Visit exists
   - Visit status is Submitted
   - Rejection reason is provided
5. System updates:
   - Change status to Rejected
   - Store rejection reason
   - Create DecisionLog entry
6. System commits transaction
7. System returns confirmation

## Acceptance Criteria

- ✅ Port Authority Officers can list all pending visit notifications (status = Submitted)
- ✅ Officers can view complete details of any visit
- ✅ Officers can approve a visit by assigning a dock
- ✅ Officers can reject a visit by providing a reason
- ✅ All approvals/rejections are logged with timestamp and officer ID
- ✅ Only visits in "Submitted" status can be approved or rejected
- ✅ Approved visits must have an assigned dock
- ✅ Rejected visits must have a rejection reason
- ✅ Decision history is maintained for audit purposes

## References

- US 2.2.13 (Qualification Management) - Similar Ports & Adapters structure
- C4 Model: https://c4model.com/
- 4+1 Architectural Views (Kruchten)
- Domain-Driven Design (Evans)
- Hexagonal Architecture (Ports & Adapters) - Alistair Cockburn
