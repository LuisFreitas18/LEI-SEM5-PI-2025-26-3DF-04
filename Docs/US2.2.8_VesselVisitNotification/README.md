# US 2.2.8 - Vessel Visit Notification

**Epic**: Port Management System - Vessel Visit Management  
**User Story**: As a **Shipping Agent Representative**, I want to **create and submit a Vessel Visit Notification**, so that **I can notify port authorities of an upcoming vessel arrival, providing cargo manifests and resource requirements for efficient berthing planning and operations**.

---

## Table of Contents
1. [Overview](#overview)
2. [Business Context](#business-context)
3. [Architecture](#architecture)
4. [Domain Model](#domain-model)
5. [API Endpoints](#api-endpoints)
6. [Workflows](#workflows)
7. [Database Schema](#database-schema)
8. [Business Rules](#business-rules)
9. [Acceptance Criteria](#acceptance-criteria)
10. [Related User Stories](#related-user-stories)

---

## Overview

This user story enables Shipping Agent Representatives to create vessel visit notifications as part of the berthing planning workflow. The notifications inform Port Authorities about upcoming vessel arrivals and include:
- **Vessel information** (vessel identity, ETA, ETD)
- **Cargo manifests** (loading and unloading cargo details)
- **Staff requests** (dock workers, crane operators, etc.)
- **Resource requirements** (cranes, forklifts, storage areas, etc.)

The notification starts in **"In Progress"** (draft) status, allowing the agent to add/modify details, and transitions to **"Submitted"** status when ready for Port Officer review (handled in US 2.2.7).

---

## Business Context

### Problem
Vessel arrivals require coordination between Shipping Agents, Port Authorities, and operational staff. Without a structured notification system:
- Port staff cannot plan dock availability
- Cargo handling is inefficient
- Resource allocation is delayed
- Staff scheduling is ad-hoc

### Solution
A formal Vessel Visit Notification system that:
1. Standardizes vessel arrival information
2. Captures cargo manifests in structured format
3. Allows agents to request specific staff and resources
4. Creates a clear workflow (Draft → Submitted → Approved/Rejected)
5. Provides audit trail for compliance

### Stakeholders
- **Shipping Agent Representatives**: Create and submit notifications
- **Port Officers**: Review and approve/reject notifications (US 2.2.7)
- **Dock Workers**: Receive work assignments based on approved visits
- **Port Manager**: Oversees berthing capacity and resource allocation

---

## Architecture

### Architectural Pattern
This implementation follows **Hexagonal Architecture** (Ports & Adapters) with **Onion Architecture** layering:

```
┌─────────────────────────────────────────────────┐
│         Frameworks & Drivers (External)         │
│  - ASP.NET Core Hosting                         │
│  - Entity Framework Core                        │
│  - SQL Server Database                          │
└───────────────────────┬─────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────┐
│       Interface Adapters (Infrastructure)       │
│  - VesselVisitRepository <<adapter>>            │
│  - VesselRepository <<adapter>>                 │
│  - ShippingAgentRepository <<adapter>>          │
│  - UnitOfWork <<adapter>>                       │
│  - PortManagementDbContext                      │
└───────────────────────┬─────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────┐
│      Application Business Rules (Services)      │
│  - VesselVisitService                           │
│  - DTOs (CreatingVesselVisitDto, etc.)          │
│  - Ports (Interfaces):                          │
│    * IVesselVisitRepository <<port>>            │
│    * IVesselRepository <<port>>                 │
│    * IShippingAgentRepository <<port>>          │
│    * IUnitOfWork <<port>>                       │
└───────────────────────┬─────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────┐
│    Enterprise Business Rules (Domain Model)     │
│  - VesselVisit <<aggregate root>>               │
│  - CargoManifest <<value object>>               │
│  - CargoItem <<value object>>                   │
│  - VesselVisitId <<value object>>               │
│  - VisitStatusEnum (InProgress, Submitted, ...)  │
└─────────────────────────────────────────────────┘
```

### Key Design Principles
- **Dependency Inversion**: Application layer defines ports, Infrastructure implements adapters
- **Encapsulation**: VesselVisit aggregate enforces all business rules
- **Immutability**: Value Objects (CargoManifest, CargoItem) are immutable
- **Single Responsibility**: Each component has one clear purpose
- **Repository Pattern**: Data access abstracted behind interfaces

---

## Domain Model

### Aggregate Root: VesselVisit

```csharp
public class VesselVisit : Entity<VesselVisitId>, IAggregateRoot
{
    // Identifiers
    public VesselVisitId Id { get; private set; }
    public VesselId VesselId { get; private set; }
    public ShippingAgentRepresentativeId AgentRepresentativeId { get; private set; }
    
    // Visit Details
    public DateTime ETA { get; private set; }
    public DateTime ETD { get; private set; }
    public VisitStatusEnum VisitStatus { get; private set; }
    public string RejectionReason { get; private set; }
    
    // Cargo
    public CargoManifest LoadingCargoManifest { get; private set; }
    public CargoManifest UnloadingCargoManifest { get; private set; }
    
    // Resources (many-to-many)
    public List<StaffId> StaffMembers { get; private set; }
    public List<ResourceCode> Resources { get; private set; }
    
    // Audit
    public DateTime CreatedAt { get; private set; }
    public DateTime? UpdatedAt { get; private set; }
    
    // Factory method
    public VesselVisit(VesselVisitId id, Vessel vessel, 
                       ShippingAgentRepresentative agent,
                       DateTime eta, DateTime etd) { ... }
    
    // Business methods
    public void AddCargoManifest(CargoManifest loading, CargoManifest unloading) { ... }
    public void RequestStaff(StaffId staffId) { ... }
    public void RequestResource(ResourceCode resourceCode) { ... }
    public void Submit() { ... }
    public void ChangeVisitStatus(VisitStatusEnum newStatus, string reason = null) { ... }
    public bool CanBeModified() => VisitStatus == VisitStatusEnum.InProgress;
    
    // Validation
    private void ValidateDates() { ... }
    private void ValidateStatusTransition(VisitStatusEnum newStatus) { ... }
}
```

### Value Objects

#### CargoManifest (Immutable)
```csharp
public class CargoManifest : ValueObject
{
    public IReadOnlyList<CargoItem> CargoItems { get; }
    public decimal TotalWeight { get; }
    
    public CargoManifest(List<CargoItem> items)
    {
        if (items == null || items.Count == 0)
            throw new BusinessRuleValidationException("Cargo manifest must contain at least one item");
        
        CargoItems = items.AsReadOnly();
        TotalWeight = items.Sum(i => i.Weight);
    }
    
    protected override IEnumerable<object> GetEqualityComponents() { ... }
}
```

#### CargoItem (Immutable)
```csharp
public class CargoItem : ValueObject
{
    public string ItemName { get; }
    public int Quantity { get; }
    public decimal Weight { get; }
    public string CargoType { get; }
    
    public CargoItem(string itemName, int quantity, decimal weight, string cargoType) { ... }
}
```

### Enumerations

#### VisitStatusEnum
```csharp
public enum VisitStatusEnum
{
    InProgress = 1,    // Draft - can be modified
    Submitted = 2,     // Awaiting Port Officer review
    Approved = 3,      // Approved by Port Officer (US 2.2.7)
    Rejected = 4       // Rejected by Port Officer (US 2.2.7)
}
```

---

## API Endpoints

### 1. Create Vessel Visit (Initial Draft)
**POST** `/api/vesselvisits`

**Request Body:**
```json
{
  "vesselId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "agentRepresentativeId": "7b12c8e9-3456-4abc-9def-1234567890ab",
  "eta": "2025-01-15T08:00:00Z",
  "etd": "2025-01-16T18:00:00Z"
}
```

**Response:** `201 Created`
```json
{
  "id": "9c8a7b6d-5432-10fe-dcba-0987654321ab",
  "vesselId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "vesselName": "MV Ocean Explorer",
  "agentRepresentativeId": "7b12c8e9-3456-4abc-9def-1234567890ab",
  "eta": "2025-01-15T08:00:00Z",
  "etd": "2025-01-16T18:00:00Z",
  "visitStatus": "InProgress",
  "createdAt": "2025-01-10T14:30:00Z"
}
```

**Validation:**
- Vessel must exist
- Agent must be authorized
- ETA must be in future
- ETA must be < ETD

---

### 2. Add Cargo Manifests
**POST** `/api/vesselvisits/{id}/cargo`

**Request Body:**
```json
{
  "loadingCargo": {
    "cargoItems": [
      {
        "itemName": "Containers - Electronics",
        "quantity": 50,
        "weight": 12500.50,
        "cargoType": "Container"
      }
    ]
  },
  "unloadingCargo": {
    "cargoItems": [
      {
        "itemName": "Bulk Steel",
        "quantity": 100,
        "weight": 25000.00,
        "cargoType": "Bulk"
      }
    ]
  }
}
```

**Response:** `200 OK`

**Validation:**
- Visit must be in "InProgress" status
- At least one cargo item required per manifest
- Positive quantities and weights

---

### 3. Request Staff Assignment
**POST** `/api/vesselvisits/{id}/staff`

**Request Body:**
```json
{
  "staffId": "abc12345-6789-def0-1234-567890abcdef"
}
```

**Response:** `200 OK`

**Validation:**
- Visit must be in "InProgress" status
- Staff member must exist and be available

---

### 4. Request Resources
**POST** `/api/vesselvisits/{id}/resources`

**Request Body:**
```json
{
  "resourceCode": "CRANE-01",
  "quantity": 2
}
```

**Response:** `200 OK`

**Validation:**
- Visit must be in "InProgress" status
- Resource must exist in system

---

### 5. Submit Notification for Review
**PATCH** `/api/vesselvisits/{id}/submit`

**Response:** `200 OK`
```json
{
  "id": "9c8a7b6d-5432-10fe-dcba-0987654321ab",
  "visitStatus": "Submitted",
  "updatedAt": "2025-01-10T15:45:00Z"
}
```

**Validation:**
- Visit must be in "InProgress" status
- Only the creating agent can submit
- Status transitions: InProgress → Submitted

---

### 6. Get Visit Details
**GET** `/api/vesselvisits/{id}`

**Response:** `200 OK`
```json
{
  "id": "9c8a7b6d-5432-10fe-dcba-0987654321ab",
  "vesselName": "MV Ocean Explorer",
  "eta": "2025-01-15T08:00:00Z",
  "etd": "2025-01-16T18:00:00Z",
  "visitStatus": "Submitted",
  "loadingCargo": { ... },
  "unloadingCargo": { ... },
  "staffMembers": ["Staff A", "Staff B"],
  "resources": ["CRANE-01", "FORKLIFT-03"],
  "createdAt": "2025-01-10T14:30:00Z",
  "updatedAt": "2025-01-10T15:45:00Z"
}
```

---

## Workflows

### Workflow 1: Create and Submit Notification

```
Agent Creates Visit
        ↓
[Draft - InProgress]
        ↓
Agent Adds Cargo Manifests (optional, can add multiple times)
        ↓
Agent Requests Staff (optional)
        ↓
Agent Requests Resources (optional)
        ↓
Agent Submits Notification
        ↓
[Submitted] → Awaiting Port Officer Review (US 2.2.7)
```

### Workflow 2: Modify Draft Before Submission

```
[InProgress Visit]
        ↓
Agent Updates Cargo → Update allowed
        ↓
Agent Updates Staff → Update allowed
        ↓
Agent Submits
        ↓
[Submitted] → No further modifications allowed
```

### State Transitions (US 2.2.8 Scope)

```
Initial → InProgress (creation)
InProgress → Submitted (submit action)

Not in scope for US 2.2.8:
Submitted → Approved (US 2.2.7)
Submitted → Rejected (US 2.2.7)
```

---

## Database Schema

### VesselVisits Table
```sql
CREATE TABLE [Logistics].[VesselVisits] (
    [Id] UNIQUEIDENTIFIER PRIMARY KEY,
    [VesselId] UNIQUEIDENTIFIER NOT NULL,
    [AgentRepresentativeId] UNIQUEIDENTIFIER NOT NULL,
    [ETA] DATETIME2 NOT NULL,
    [ETD] DATETIME2 NOT NULL,
    [VisitStatus] INT NOT NULL DEFAULT 1, -- InProgress
    [RejectionReason] NVARCHAR(500) NULL,
    [LoadingCargoManifest] NVARCHAR(MAX) NULL, -- JSON
    [UnloadingCargoManifest] NVARCHAR(MAX) NULL, -- JSON
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    [UpdatedAt] DATETIME2 NULL,
    
    CONSTRAINT [FK_VesselVisits_Vessels] FOREIGN KEY ([VesselId])
        REFERENCES [Logistics].[Vessels]([Id]),
    CONSTRAINT [FK_VesselVisits_Agents] FOREIGN KEY ([AgentRepresentativeId])
        REFERENCES [Logistics].[ShippingAgentRepresentatives]([Id]),
    CONSTRAINT [CK_VesselVisits_ETA_ETD] CHECK ([ETA] < [ETD])
);

CREATE INDEX [IX_VesselVisits_Status] ON [Logistics].[VesselVisits]([VisitStatus]);
CREATE INDEX [IX_VesselVisits_ETA] ON [Logistics].[VesselVisits]([ETA]);
CREATE INDEX [IX_VesselVisits_Agent] ON [Logistics].[VesselVisits]([AgentRepresentativeId]);
```

### CargoManifest Storage (JSON Example)
```json
{
  "cargoItems": [
    {
      "itemName": "Containers - Electronics",
      "quantity": 50,
      "weight": 12500.50,
      "cargoType": "Container"
    },
    {
      "itemName": "Vehicles",
      "quantity": 20,
      "weight": 30000.00,
      "cargoType": "RoRo"
    }
  ],
  "totalWeight": 42500.50
}
```

### Junction Tables

#### Staff_VesselVisits (Many-to-Many)
```sql
CREATE TABLE [Logistics].[Staff_VesselVisits] (
    [VesselVisitId] UNIQUEIDENTIFIER NOT NULL,
    [StaffId] UNIQUEIDENTIFIER NOT NULL,
    [AssignedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    
    PRIMARY KEY ([VesselVisitId], [StaffId]),
    CONSTRAINT [FK_StaffVisits_VesselVisit] FOREIGN KEY ([VesselVisitId])
        REFERENCES [Logistics].[VesselVisits]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_StaffVisits_Staff] FOREIGN KEY ([StaffId])
        REFERENCES [Logistics].[StaffMembers]([Id])
);
```

#### Resource_VesselVisits (Many-to-Many)
```sql
CREATE TABLE [Logistics].[Resource_VesselVisits] (
    [VesselVisitId] UNIQUEIDENTIFIER NOT NULL,
    [ResourceCode] NVARCHAR(50) NOT NULL,
    [Quantity] INT NOT NULL DEFAULT 1,
    [AllocatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
    
    PRIMARY KEY ([VesselVisitId], [ResourceCode]),
    CONSTRAINT [FK_ResourceVisits_VesselVisit] FOREIGN KEY ([VesselVisitId])
        REFERENCES [Logistics].[VesselVisits]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ResourceVisits_Resource] FOREIGN KEY ([ResourceCode])
        REFERENCES [Logistics].[Resources]([Code])
);
```

---

## Business Rules

### BR1: Date Validation
- **ETA (Estimated Time of Arrival)** must be in the future
- **ETD (Estimated Time of Departure)** must be after ETA
- Enforced in: `VesselVisit.ValidateDates()` method
- Database constraint: `CK_VesselVisits_ETA_ETD`

### BR2: Agent Authorization
- Only authorized Shipping Agent Representatives can create visits
- Agent must be linked to a valid Shipping Agent Organization
- Enforced in: `VesselVisitService.CreateVesselVisitAsync()`

### BR3: Vessel Existence
- Referenced vessel must exist in the system
- Enforced in: `VesselVisitService` using `IVesselRepository`

### BR4: Status Transition Rules
- **InProgress → Submitted**: Allowed (submit action)
- **Submitted → InProgress**: Not allowed (immutable after submission)
- **Submitted → Approved/Rejected**: Handled in US 2.2.7
- Enforced in: `VesselVisit.ChangeVisitStatus()` and `ValidateStatusTransition()`

### BR5: Modification Restrictions
- Only visits in **InProgress** status can be modified
- Enforced in: `VesselVisit.CanBeModified()` method
- Checked before: AddCargoManifest, RequestStaff, RequestResource

### BR6: Cargo Manifest Validation
- Cargo manifests must contain at least one cargo item
- Quantities and weights must be positive
- CargoManifest is immutable (Value Object)
- Enforced in: `CargoManifest` constructor

### BR7: Ownership Validation
- Only the creating agent can modify or submit the visit
- Enforced in: `VesselVisitService` methods checking `AgentRepresentativeId`

---

## Acceptance Criteria

### AC1: Create Vessel Visit Notification
**Given** I am an authorized Shipping Agent Representative  
**And** a vessel exists in the system  
**When** I create a vessel visit notification with valid ETA and ETD  
**Then** the visit is created with status "InProgress"  
**And** I receive the visit ID and confirmation  

### AC2: Add Cargo Manifests
**Given** I have a vessel visit in "InProgress" status  
**When** I add loading and/or unloading cargo manifests  
**Then** the cargo details are stored as JSON  
**And** total weight is calculated automatically  

### AC3: Request Staff Assignment
**Given** I have a vessel visit in "InProgress" status  
**When** I request specific staff members  
**Then** the staff IDs are linked to the visit  
**And** the junction table is updated  

### AC4: Request Resources
**Given** I have a vessel visit in "InProgress" status  
**When** I request port resources (cranes, forklifts, etc.)  
**Then** the resource allocations are linked to the visit  

### AC5: Submit Notification for Review
**Given** I have a vessel visit in "InProgress" status  
**And** I am the creating agent  
**When** I submit the notification  
**Then** the status changes to "Submitted"  
**And** I can no longer modify the visit  
**And** Port Officers can see it for review (US 2.2.7)  

### AC6: Validation Errors
**Given** I attempt to create/modify a vessel visit  
**When** validation fails (ETA in past, ETA >= ETD, vessel not found, unauthorized)  
**Then** I receive a clear error message  
**And** the operation is rejected with appropriate HTTP status  

### AC7: View Visit Details
**Given** a vessel visit exists  
**When** I request visit details by ID  
**Then** I receive complete information (vessel, dates, cargo, staff, resources, status)  

---

## Related User Stories

### Upstream Dependencies
- **US 2.1.X - Vessel Management**: Vessels must exist before creating visits
- **US 2.2.X - Shipping Agent Management**: Agents must be registered

### Downstream User Stories
- **US 2.2.7 - Review Vessel Visit Notification**: Port Officers approve/reject submitted visits
- **US 2.2.X - Berthing Planning**: Approved visits are used for dock allocation
- **US 2.2.X - Staff Scheduling**: Requested staff receive work assignments
- **US 2.2.X - Resource Management**: Requested resources are reserved

### Workflow Integration
```
US 2.2.8 (Create/Submit)
        ↓
US 2.2.7 (Review/Approve)
        ↓
US 2.2.X (Berthing Planning)
        ↓
US 2.2.X (Operations Execution)
```

---

## Documentation Structure

This user story is documented using the **C4 Model** (4 levels) and **4+1 Architectural Views**:

### Level 1 (Context)
- `LogicalView/US2.2.8-Context.puml` - System context diagram
- `UseCases/US2.2.8-UseCases.puml` - Use case diagram
- `ProcessView/US2.2.8-SSD.puml` - System sequence diagram

### Level 2 (Containers)
- `LogicalView/US2.2.8-Containers.puml` - Container diagram
- `ProcessView/US2.2.8-Sequence.puml` - Detailed sequence diagram
- `ImplementationView/US2.2.8-Packages.puml` - Package dependencies

### Level 3 (Components)
- `LogicalView/US2.2.8-Components.puml` - Ports & Adapters with Onion layers
- `ProcessView/US2.2.8-CreateSequence.puml` - Create visit sequence
- `ProcessView/US2.2.8-SubmitSequence.puml` - Submit visit sequence
- `ImplementationView/US2.2.8-ImplementationView.puml` - Implementation packages
- `PhysicalView/US2.2.8-PhysicalView.puml` - Deployment architecture

### Level 4 (Code)
- `LogicalView/US2.2.8-Components.puml` - Component relationships
- `ProcessView/US2.2.8-CreateVisit.puml` - Detailed create workflow
- `ProcessView/US2.2.8-SubmitVisit.puml` - Detailed submit workflow
- `ProcessView/US2.2.8-AddCargo.puml` - Detailed cargo manifest workflow
- `ImplementationView/US2.2.8-ClassStructure.puml` - Comprehensive class diagram
- `PhysicalView/US2.2.8-PhysicalView.puml` - Database schema details

---

## Implementation Notes

### Technology Stack
- **Framework**: ASP.NET Core 8.0
- **ORM**: Entity Framework Core 8.x
- **Database**: SQL Server 2019+
- **Serialization**: System.Text.Json (for CargoManifest JSON storage)
- **Validation**: FluentValidation (optional)

### Key Files
```
Controllers/
  └── VesselVisits/
      └── VesselVisitsController.cs

Domain/
  └── VesselVisits/
      ├── VesselVisit.cs (Aggregate Root)
      ├── VesselVisitId.cs (Value Object)
      ├── CargoManifest.cs (Value Object)
      ├── CargoItem.cs (Value Object)
      ├── VisitStatusEnum.cs
      └── IVesselVisitRepository.cs (Port)

Infrastructure/
  └── VesselVisits/
      ├── VesselVisitRepository.cs (Adapter)
      ├── VesselVisitEntityTypeConfiguration.cs
      └── VesselVisitDto.cs

Services/
  └── VesselVisitService.cs
```

### Testing Considerations
- **Unit Tests**: VesselVisit aggregate methods, status transitions, validation
- **Integration Tests**: Repository operations, database constraints
- **System Tests**: Full API workflow (create → add cargo → submit)

---

**Status**: ✅ **Ready for Implementation**  
**Priority**: High  
**Sprint**: Sprint 2  
**Estimated Effort**: 8-13 story points

