# US 2.2.11 - Staff Member Management# US 2.2.11 - Staff Member Management



**Epic**: Port Management System - Resource & Staff Management  ## User Story

**User Story**: As a **Logistics Operator**, I want to **register and manage operating staff members**, so that **the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling**.**As a Logistics Operator**, I want to register and manage operating staff members, so that the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.



---## Functional Requirements

- Register new staff members with operational details (name, email, phone, operational window)

## Table of Contents- Assign qualifications to staff members

1. [Overview](#overview)- Update staff member details (name, contact info, operational window)

2. [Business Context](#business-context)- Manage staff availability status (Available, Unavailable, Inactive)

3. [Architecture](#architecture)- Search and filter staff members by multiple criteria

4. [Domain Model](#domain-model)- Add/remove individual qualifications from staff members

5. [API Endpoints](#api-endpoints)- Track deactivation audit trail (timestamp and reason)

6. [Workflows](#workflows)

7. [Database Schema](#database-schema)## Business Rules

8. [Business Rules](#business-rules)1. **Email Uniqueness**: Each staff member must have a unique email address

9. [Acceptance Criteria](#acceptance-criteria)2. **Operational Window Validation**: Start day/hour must be before end day/hour

10. [Related User Stories](#related-user-stories)3. **Qualification Existence**: All assigned qualifications must exist in the qualification registry

4. **Status Transitions**: Only inactive staff can be reactivated

---5. **Qualification Assignment**: A staff member cannot have duplicate qualifications

6. **Audit Trail**: When deactivating a staff member, a reason must be provided

## Overview

## Technical Architecture

This user story enables Logistics Operators to manage the port's operating staff members, including:

- **Staff registration** (name, email, phone, operational window)This documentation follows the **C4 Model** (Context, Container, Component, Code) across 4 levels of abstraction.

- **Qualification management** (assign/remove qualifications)

- **Availability status** (Available, Unavailable, Inactive)### Documentation Structure

- **Advanced search** (by name, status, qualifications)

- **Audit trail** (deactivation tracking)```

US2.2.11-StaffMemberManagement/

Staff members represent the human resources available for port operations (dock workers, crane operators, supervisors, etc.). Proper staff management ensures efficient resource allocation and compliance with operational requirements.├── Level1/           # Context Level (C1)

│   ├── LogicalView/      

---│   │   └── US2.2.11-Context.puml             # System context diagram

│   ├── ProcessView/

## Business Context│   │   └── US2211-SSD.puml                   # System Sequence Diagram

│   └── UseCases/

### Problem│       └── US2211-UseCases.puml              # Use case diagram

Port operations require skilled personnel for various tasks (cargo handling, crane operation, vessel berthing). Without a centralized staff management system:│

- Staff availability is unknown or outdated├── Level2/           # Container Level (C2)

- Qualification tracking is manual and error-prone│   ├── LogicalView/

- Assignment of unqualified personnel creates safety risks│   │   └── US2.2.11-Containers.puml          # Container diagram

- Operational windows are not respected│   ├── ProcessView/

- No audit trail for staff changes│   │   └── US2211-Sequence.puml              # Container-level sequence

│   └── ImplementationView/

### Solution│       └── US2211-Packages.puml              # Package diagram

A comprehensive Staff Member Management system that:│

1. Maintains a registry of all operating staff with contact details├── Level3/           # Component Level (C3)

2. Tracks qualifications to ensure only qualified staff are assigned│   ├── LogicalView/

3. Manages availability status in real-time│   │   └── US2.2.11-Components.puml          # Component diagram

4. Defines operational windows (working days and hours)│   ├── ProcessView/

5. Provides advanced search by multiple criteria│   │   └── US2.2.11-Lifecycle.puml           # Component sequence diagram

6. Creates audit trail for deactivations│   └── ImplementationView/

│       └── US2.2.11-ClassPackages.puml       # Class package diagram

### Stakeholders│

- **Logistics Operators**: Register and manage staff members└── Level4/           # Code Level (C4)

- **Port Managers**: Oversee staff allocation and availability    ├── LogicalView/

- **Scheduling System**: Uses staff data for vessel visit assignments    │   └── US2.2.11-CodeComponents.puml      # Code-level components

- **Compliance Officers**: Monitor qualification requirements and audit trail    ├── ProcessView/

    │   ├── US2.2.11-POST.puml                # Create staff member

---    │   ├── US2.2.11-GET.puml                 # Search staff members

    │   ├── US2.2.11-PUT.puml                 # Update staff member

## Architecture    │   ├── US2.2.11-PATCH.puml               # Partial update

    │   ├── US2.2.11-AddQualification.puml    # Add qualification

### Architectural Pattern    │   └── US2.2.11-RemoveQualification.puml # Remove qualification

This implementation follows **Hexagonal Architecture** (Ports & Adapters) with **Onion Architecture** layering:    └── ImplementationView/

        └── US2.2.11-ClassDiagram.puml        # Detailed class diagram

``````

┌─────────────────────────────────────────────────┐

│         Frameworks & Drivers (External)         │## API Endpoints

│  - ASP.NET Core Hosting                         │

│  - Entity Framework Core                        │### Staff Member Operations

│  - SQL Server Database                          │

└───────────────────────┬─────────────────────────┘#### POST /api/staffmembers

                        │Register a new staff member.

┌───────────────────────▼─────────────────────────┐- **Request Body**: `CreatingStaffMemberDto`

│       Interface Adapters (Infrastructure)       │- **Response**: `201 Created` with `StaffMemberDto` and Location header

│  - StaffMemberRepository <<adapter>>            │- **Errors**: `400 Bad Request` if email exists or qualifications invalid

│  - QualificationRepository <<adapter>>          │

│  - UnitOfWork <<adapter>>                       │#### GET /api/staffmembers

│  - PortManagementDbContext                      │Retrieve all staff members or search with filters.

└───────────────────────┬─────────────────────────┘- **Query Parameters**: 

                        │  - `id` - Filter by staff ID

┌───────────────────────▼─────────────────────────┐  - `name` - Filter by short name (partial match)

│      Application Business Rules (Services)      │  - `status` - Filter by status (Available, Unavailable, Inactive)

│  - StaffMemberService                           │  - `qualification` - Filter by single qualification

│  - DTOs (CreatingStaffMemberDto, etc.)          │  - `qualifications` - Filter by multiple qualifications (comma-separated)

│  - Ports (Interfaces):                          │  - `matchAll` - Boolean: true=AND logic, false=OR logic (default: false)

│    * IStaffMemberRepository <<port>>            │  - `shortName` - Legacy filter by short name

│    * IQualificationRepository <<port>>          │- **Response**: `200 OK` with array of `StaffMemberDto`

│    * IUnitOfWork <<port>>                       │

└───────────────────────┬─────────────────────────┘#### GET /api/staffmembers/{id}

                        │Retrieve a specific staff member by ID.

┌───────────────────────▼─────────────────────────┐- **Response**: `200 OK` with `StaffMemberDto` or `404 Not Found`

│    Enterprise Business Rules (Domain Model)     │

│  - StaffMember <<aggregate root>>               │#### PUT /api/staffmembers/{id}

│  - ShortName <<value object>>                   │Update an existing staff member's details.

│  - StaffEmail <<value object>>                  │- **Request Body**: `EditingStaffMemberDto`

│  - StaffPhone <<value object>>                  │- **Response**: `200 OK` with updated `StaffMemberDto`

│  - OperationalWindow <<value object>>           │- **Errors**: `400 Bad Request`, `404 Not Found`

│  - AuditRecord <<value object>>                 │

│  - StaffStatus (Available, Unavailable, ...)    │#### PATCH /api/staffmembers/{id}

└─────────────────────────────────────────────────┘Partially update a staff member (status, qualifications, etc.).

```- **Request Body**: `PatchingStaffMemberDto`

- **Response**: `200 OK` with updated `StaffMemberDto`

### Key Design Principles- **Errors**: `400 Bad Request`, `404 Not Found`

- **Dependency Inversion**: Application layer defines ports, Infrastructure implements adapters

- **Encapsulation**: StaffMember aggregate enforces all business rules#### POST /api/staffmembers/{id}/qualifications/{code}

- **Immutability**: Value Objects (Email, Phone, OperationalWindow) are immutableAdd a single qualification to a staff member.

- **Single Responsibility**: Each component has one clear purpose- **Response**: `200 OK` with updated `StaffMemberDto`

- **Repository Pattern**: Data access abstracted behind interfaces- **Errors**: `400 Bad Request` if qualification not found or already assigned



---#### DELETE /api/staffmembers/{id}/qualifications/{code}

Remove a qualification from a staff member.

## Domain Model- **Response**: `200 OK` with updated `StaffMemberDto`

- **Errors**: `400 Bad Request` if qualification not assigned

### Aggregate Root: StaffMember

## Domain Model

```csharp

public class StaffMember : Entity<StaffId>, IAggregateRoot### StaffMember Aggregate (Aggregate Root)

{The central aggregate that manages all staff member information and enforces business rules.

    // Identifiers

    public StaffId Id { get; private set; }**Key Properties**:

    - `StaffId Id` - Unique identifier (GUID-based)

    // Personal Information- `ShortName ShortName` - Display name (VO)

    public ShortName ShortName { get; private set; }- `StaffEmail Email` - Unique email address (VO)

    public StaffEmail Email { get; private set; }- `StaffPhone Phone` - Contact phone (VO)

    public StaffPhone Phone { get; private set; }- `OperationalWindow OperationalWindow` - Working days/hours (VO)

    - `StaffStatus Status` - Current status (Enum)

    // Operational Details- `ICollection<Qualification> Qualifications` - Assigned qualifications

    public OperationalWindow OperationalWindow { get; private set; }- `AuditRecord AuditRecord` - Deactivation audit info (VO, optional)

    public StaffStatus Status { get; private set; }

    **Key Methods**:

    // Qualifications (many-to-many)- `SetAvailable()` / `SetUnavailable()` - Change availability

    public ICollection<Qualification> Qualifications { get; private set; }- `Deactivate(reason)` - Set to inactive with audit

    - `Reactivate()` - Restore from inactive

    // Audit- `ChangeShortName()` / `ChangeEmail()` / `ChangePhone()` / `ChangeOperationalWindow()` - Update details

    public AuditRecord AuditRecord { get; private set; }- `AddQualification(qual)` - Assign a qualification

    - `RemoveQualification(code)` - Unassign a qualification

    // Factory method- `UpdateQualifications(list)` - Replace all qualifications

    public StaffMember(StaffId id, ShortName shortName, StaffEmail email,

                       StaffPhone phone, OperationalWindow window,### Value Objects

                       List<Qualification> qualifications) { ... }

    #### StaffId

    // Business methods - Status ManagementEntity identifier extending `EntityId` base class.

    public void SetAvailable() { ... }

    public void SetUnavailable() { ... }#### ShortName

    public void Deactivate(string reason) { ... }Staff member's display name with validation rules.

    public void Reactivate() { ... }

    #### StaffEmail

    // Business methods - Update DetailsEmail address with format validation and uniqueness enforcement.

    public void ChangeShortName(ShortName newName) { ... }

    public void ChangeEmail(StaffEmail newEmail) { ... }#### StaffPhone

    public void ChangePhone(StaffPhone newPhone) { ... }Phone number with format validation.

    public void ChangeOperationalWindow(OperationalWindow newWindow) { ... }

    #### OperationalWindow

    // Business methods - Qualification ManagementDefines the staff member's working schedule:

    public void AddQualification(Qualification qualification) { ... }- `StartDay` / `EndDay` - Day of week range

    public void RemoveQualification(QualificationCode code) { ... }- `StartHour` / `EndHour` - Time of day range

    public void UpdateQualifications(List<Qualification> newQualifications) { ... }- Validates logical consistency (start < end)

    

    // Validation#### StaffStatus (Enum)

    private void ValidateQualifications() { ... }- `Available` - Ready for assignment

    private void ValidateStatusTransition(StaffStatus newStatus) { ... }- `Unavailable` - Temporarily unavailable

}- `Inactive` - Permanently deactivated

```

#### AuditRecord

### Value ObjectsCaptures deactivation information:

- `DeactivationDate` - When deactivated

#### StaffId (Entity Identifier)- `Reason` - Why deactivated

```csharp

public class StaffId : EntityId## Data Transfer Objects (DTOs)

{

    public StaffId(Guid value) : base(value) { }### CreatingStaffMemberDto

    public StaffId(string value) : base(value) { }Used when registering a new staff member.

}- Contains: name, email, phone, operational window, list of qualification codes

```

### EditingStaffMemberDto

#### ShortNameUsed for full updates (PUT).

```csharp- Contains: id, name, email, phone, operational window

public class ShortName : ValueObject

{### PatchingStaffMemberDto

    public string Name { get; }Used for partial updates (PATCH).

    - All fields optional except `Id`

    public ShortName(string name)- Supports: name, email, phone, operational window, qualifications list, status

    {

        if (string.IsNullOrWhiteSpace(name))### StaffMemberDto

            throw new BusinessRuleValidationException("Short name cannot be empty");Response DTO with full staff member information.

        if (name.Length > 100)- Includes all properties plus computed fields (status string, audit info, qualification DTOs, vessel visit IDs)

            throw new BusinessRuleValidationException("Short name cannot exceed 100 characters");

        ## Infrastructure

        Name = name.Trim();

    }### StaffMemberRepository

    Implements `IStaffMemberRepository` using Entity Framework Core.

    protected override IEnumerable<object> GetEqualityComponents() { ... }

}**Key Methods**:

```- `GetByIdAsync(id)` - Retrieve by ID with qualifications

- `ExistsWithEmailAsync(email)` - Check email uniqueness

#### StaffEmail (Unique Constraint)- `SearchAsync(...)` - Multi-criteria search

```csharp- `SearchByMultipleQualificationsAsync(...)` - Advanced qualification filtering

public class StaffEmail : ValueObject

{### Database Schema

    public string Email { get; }- **StaffMembers** table with value object columns

    - **Staff_Qualifications** join table (many-to-many)

    public StaffEmail(string email)- Email column has unique index

    {- Soft delete via Status = Inactive

        if (string.IsNullOrWhiteSpace(email))

            throw new BusinessRuleValidationException("Email cannot be empty");## Testing Considerations

        if (!IsValidEmailFormat(email))

            throw new BusinessRuleValidationException("Invalid email format");1. **Email Uniqueness**: Verify rejection of duplicate emails

        2. **Operational Window**: Test various valid/invalid combinations

        Email = email.ToLowerInvariant().Trim();3. **Qualification Management**: Test add/remove/update operations

    }4. **Status Transitions**: Verify all allowed transitions

    5. **Search Filters**: Test AND/OR logic with multiple qualifications

    private bool IsValidEmailFormat(string email) { ... }6. **Audit Trail**: Verify deactivation tracking

    protected override IEnumerable<object> GetEqualityComponents() { ... }

}## Dependencies

```

- **Domain.Qualifications**: For qualification validation

#### StaffPhone- **Domain.Vessels.VesselVisits**: Navigation property for scheduling

```csharp- **Infrastructure.Shared**: Database context, unit of work, base repositories

public class StaffPhone : ValueObject

{## Notes

    public string Phone { get; }

    - Staff members are soft-deleted (status = Inactive) rather than hard-deleted

    public StaffPhone(string phone)- The system supports both full replacement (PUT) and partial updates (PATCH)

    {- Qualification assignments are validated against the qualification registry

        if (string.IsNullOrWhiteSpace(phone))- Multi-qualification search supports both AND and OR logic for flexibility

            throw new BusinessRuleValidationException("Phone cannot be empty");

        ---

        Phone = phone.Trim();

    }**Created**: October 24, 2025  

    **Sprint**: Sprint 1  

    protected override IEnumerable<object> GetEqualityComponents() { ... }**Team**: 3DF-04

}
```

#### OperationalWindow
```csharp
public class OperationalWindow : ValueObject
{
    public DayOfWeek StartDay { get; }
    public DayOfWeek EndDay { get; }
    public TimeSpan StartHour { get; }
    public TimeSpan EndHour { get; }
    
    public OperationalWindow(DayOfWeek startDay, DayOfWeek endDay,
                             TimeSpan startHour, TimeSpan endHour)
    {
        if (!IsValidWindow(startDay, endDay, startHour, endHour))
            throw new BusinessRuleValidationException("Invalid operational window");
        
        StartDay = startDay;
        EndDay = endDay;
        StartHour = startHour;
        EndHour = endHour;
    }
    
    private bool IsValidWindow(...) { ... }
    protected override IEnumerable<object> GetEqualityComponents() { ... }
}
```

#### AuditRecord (Deactivation Tracking)
```csharp
public class AuditRecord : ValueObject
{
    public DateTime DeactivationDate { get; }
    public string Reason { get; }
    
    public AuditRecord(DateTime deactivationDate, string reason)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw new BusinessRuleValidationException("Deactivation reason is required");
        
        DeactivationDate = deactivationDate;
        Reason = reason;
    }
    
    protected override IEnumerable<object> GetEqualityComponents() { ... }
}
```

### Enumerations

#### StaffStatus
```csharp
public enum StaffStatus
{
    Available = 1,      // Ready for assignment
    Unavailable = 2,    // Temporarily unavailable
    Inactive = 3        // Permanently deactivated
}
```

---

## API Endpoints

### 1. Register New Staff Member
**POST** `/api/staffmembers`

**Request Body:**
```json
{
  "shortName": "John Doe",
  "email": "john.doe@port.com",
  "phone": "+351 912345678",
  "operationalWindow": {
    "startDay": 1,
    "endDay": 5,
    "startHour": "08:00:00",
    "endHour": "17:00:00"
  },
  "qualificationCodes": ["CRANE_OP", "FORKLIFT"]
}
```

**Response:** `201 Created`
```json
{
  "id": "abc12345-6789-def0-1234-567890abcdef",
  "shortName": "John Doe",
  "email": "john.doe@port.com",
  "phone": "+351 912345678",
  "operationalWindow": {
    "startDay": "Monday",
    "endDay": "Friday",
    "startHour": "08:00:00",
    "endHour": "17:00:00"
  },
  "status": "Available",
  "qualifications": [
    {"code": "CRANE_OP", "name": "Crane Operator"},
    {"code": "FORKLIFT", "name": "Forklift Driver"}
  ]
}
```

**Validation:**
- Email must be unique
- All qualifications must exist
- Operational window must be valid (start < end)

---

### 2. Get All Staff Members (with Filters)
**GET** `/api/staffmembers`

**Query Parameters:**
- `id` - Filter by staff ID
- `name` - Filter by name (partial match)
- `status` - Filter by status (Available, Unavailable, Inactive)
- `qualification` - Filter by single qualification
- `qualifications` - Filter by multiple qualifications (comma-separated)
- `matchAll` - Boolean: true=AND logic, false=OR logic

**Example:** `/api/staffmembers?status=Available&qualifications=CRANE_OP,FORKLIFT&matchAll=true`

**Response:** `200 OK`
```json
[
  {
    "id": "abc12345-6789-def0-1234-567890abcdef",
    "shortName": "John Doe",
    "email": "john.doe@port.com",
    "status": "Available",
    "qualifications": [...]
  }
]
```

---

### 3. Get Staff Member by ID
**GET** `/api/staffmembers/{id}`

**Response:** `200 OK` or `404 Not Found`
```json
{
  "id": "abc12345-6789-def0-1234-567890abcdef",
  "shortName": "John Doe",
  "email": "john.doe@port.com",
  "phone": "+351 912345678",
  "operationalWindow": {...},
  "status": "Available",
  "qualifications": [...],
  "vesselVisitIds": ["visit1", "visit2"]
}
```

---

### 4. Update Staff Member (Full Update)
**PUT** `/api/staffmembers/{id}`

**Request Body:**
```json
{
  "id": "abc12345-6789-def0-1234-567890abcdef",
  "shortName": "John Doe Updated",
  "email": "john.new@port.com",
  "phone": "+351 999999999",
  "operationalWindow": {
    "startDay": 1,
    "endDay": 6,
    "startHour": "07:00:00",
    "endHour": "19:00:00"
  }
}
```

**Response:** `200 OK` with updated `StaffMemberDto`

**Validation:**
- Staff must exist
- New email must be unique (if changed)
- Operational window must be valid

---

### 5. Partial Update (Status, Qualifications)
**PATCH** `/api/staffmembers/{id}`

**Request Body (all fields optional except id):**
```json
{
  "id": "abc12345-6789-def0-1234-567890abcdef",
  "status": "Unavailable",
  "qualificationCodes": ["CRANE_OP", "FORKLIFT", "SUPERVISOR"]
}
```

**Response:** `200 OK` with updated `StaffMemberDto`

---

### 6. Add Single Qualification
**POST** `/api/staffmembers/{id}/qualifications/{code}`

**Response:** `200 OK` with updated `StaffMemberDto`

**Validation:**
- Qualification must exist
- Staff cannot already have this qualification

---

### 7. Remove Single Qualification
**DELETE** `/api/staffmembers/{id}/qualifications/{code}`

**Response:** `200 OK` with updated `StaffMemberDto`

**Validation:**
- Staff must have this qualification

---

### 8. Deactivate Staff Member
**PATCH** `/api/staffmembers/{id}`

**Request Body:**
```json
{
  "id": "abc12345-6789-def0-1234-567890abcdef",
  "status": "Inactive",
  "deactivationReason": "Retired from service"
}
```

**Response:** `200 OK`

**Validation:**
- Deactivation reason is required when setting status to Inactive

---

## Workflows

### Workflow 1: Register New Staff Member

```
Operator Creates Staff
        ↓
[System validates email uniqueness]
        ↓
[System validates qualifications exist]
        ↓
[System validates operational window]
        ↓
Staff Created with Status: Available
        ↓
Qualifications assigned (many-to-many)
```

### Workflow 2: Update Staff Information

```
[Available Staff]
        ↓
Operator Updates Details (name, email, phone, window)
        ↓
[System validates new email uniqueness]
        ↓
[System validates new operational window]
        ↓
Staff Updated
```

### Workflow 3: Manage Qualifications

```
[Staff Member Exists]
        ↓
Operator Adds Qualification → Validation → Junction table updated
        ↓
Operator Removes Qualification → Validation → Junction table updated
        ↓
Operator Replaces All Qualifications → Validation → All updated
```

### Workflow 4: Deactivate Staff

```
[Available or Unavailable Staff]
        ↓
Operator Deactivates with Reason
        ↓
Status → Inactive
        ↓
AuditRecord created (timestamp + reason)
        ↓
Cannot be assigned to new vessel visits
```

### State Transitions

```
Initial → Available (creation)
Available ↔ Unavailable (temporary changes)
Available/Unavailable → Inactive (deactivation with reason)
Inactive → Available (reactivation)
```

---

## Database Schema

### StaffMembers Table
```sql
CREATE TABLE [Logistics].[StaffMembers] (
    [Id] UNIQUEIDENTIFIER PRIMARY KEY,
    [ShortName] NVARCHAR(100) NOT NULL,
    [Email] NVARCHAR(100) NOT NULL,
    [Phone] NVARCHAR(20) NOT NULL,
    [OperationalWindow_StartDay] INT NOT NULL,
    [OperationalWindow_EndDay] INT NOT NULL,
    [OperationalWindow_StartHour] TIME NOT NULL,
    [OperationalWindow_EndHour] TIME NOT NULL,
    [Status] INT NOT NULL DEFAULT 1, -- Available
    [AuditRecord_DeactivationDate] DATETIME2 NULL,
    [AuditRecord_Reason] NVARCHAR(500) NULL,
    
    CONSTRAINT [UQ_StaffMembers_Email] UNIQUE ([Email]),
    CONSTRAINT [CK_StaffMembers_OperationalWindow] CHECK (
        ([OperationalWindow_StartDay] <= [OperationalWindow_EndDay]) OR
        (([OperationalWindow_StartDay] = [OperationalWindow_EndDay]) AND 
         ([OperationalWindow_StartHour] < [OperationalWindow_EndHour]))
    )
);

CREATE INDEX [IX_StaffMembers_Status] ON [Logistics].[StaffMembers]([Status]);
CREATE INDEX [IX_StaffMembers_Email] ON [Logistics].[StaffMembers]([Email]);
```

### Junction Table: Staff_Qualifications (Many-to-Many)
```sql
CREATE TABLE [Logistics].[Staff_Qualifications] (
    [StaffId] UNIQUEIDENTIFIER NOT NULL,
    [QualificationCode] NVARCHAR(50) NOT NULL,
    
    PRIMARY KEY ([StaffId], [QualificationCode]),
    CONSTRAINT [FK_StaffQualifications_Staff] FOREIGN KEY ([StaffId])
        REFERENCES [Logistics].[StaffMembers]([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_StaffQualifications_Qualification] FOREIGN KEY ([QualificationCode])
        REFERENCES [Logistics].[Qualifications]([Code])
);
```

### Junction Table: Staff_VesselVisits (Many-to-Many)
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

---

## Business Rules

### BR1: Email Uniqueness
- Each staff member must have a unique email address
- Enforced in: Database unique constraint + Service layer validation
- Error: `400 Bad Request` if email already exists

### BR2: Operational Window Validation
- Start day/hour must be before end day/hour
- Valid examples:
  - Monday 08:00 → Friday 17:00 ✅
  - Monday 08:00 → Monday 20:00 ✅
  - Friday 08:00 → Monday 17:00 ❌ (invalid)
- Enforced in: `OperationalWindow` value object constructor
- Database constraint: `CK_StaffMembers_OperationalWindow`

### BR3: Qualification Existence
- All assigned qualifications must exist in the qualification registry
- Enforced in: Service layer using `IQualificationRepository`
- Error: `400 Bad Request` if qualification not found

### BR4: Status Transitions
- **Available ↔ Unavailable**: Always allowed
- **Available/Unavailable → Inactive**: Requires deactivation reason
- **Inactive → Available**: Reactivation allowed
- Enforced in: `StaffMember.ValidateStatusTransition()` method

### BR5: Qualification Assignment
- A staff member cannot have duplicate qualifications
- Enforced in: `StaffMember.AddQualification()` method
- Error: `400 Bad Request` if qualification already assigned

### BR6: Audit Trail
- When deactivating a staff member, a reason must be provided
- AuditRecord is created with timestamp and reason
- Enforced in: `StaffMember.Deactivate(reason)` method
- Error: `400 Bad Request` if reason is empty

### BR7: Inactive Staff Restrictions
- Inactive staff cannot be assigned to new vessel visits
- Existing assignments remain (historical data)
- Enforced in: Vessel visit assignment logic (other US)

---

## Acceptance Criteria

### AC1: Register Staff Member
**Given** I am a Logistics Operator  
**And** I provide valid staff details (name, unique email, phone, operational window)  
**And** I select existing qualifications  
**When** I register the staff member  
**Then** the staff is created with status "Available"  
**And** qualifications are assigned  
**And** I receive the staff ID and confirmation  

### AC2: Email Uniqueness Validation
**Given** a staff member exists with email "john@port.com"  
**When** I attempt to register another staff member with the same email  
**Then** the operation is rejected  
**And** I receive error "Email already exists"  

### AC3: Operational Window Validation
**Given** I provide an invalid operational window (start >= end)  
**When** I attempt to register or update a staff member  
**Then** the operation is rejected  
**And** I receive error "Invalid operational window"  

### AC4: Add Qualification
**Given** a staff member exists without qualification "CRANE_OP"  
**And** qualification "CRANE_OP" exists in the system  
**When** I add the qualification to the staff member  
**Then** the qualification is assigned  
**And** the junction table is updated  

### AC5: Remove Qualification
**Given** a staff member has qualification "FORKLIFT"  
**When** I remove the qualification  
**Then** the qualification is unassigned  
**And** the junction table is updated  

### AC6: Update Staff Details
**Given** a staff member exists  
**When** I update name, phone, or operational window  
**Then** the details are updated  
**And** I receive the updated staff information  

### AC7: Deactivate Staff with Audit
**Given** a staff member with status "Available"  
**When** I deactivate with reason "Retired"  
**Then** status changes to "Inactive"  
**And** AuditRecord is created with timestamp and reason  
**And** staff cannot be assigned to new visits  

### AC8: Advanced Search
**Given** multiple staff members exist  
**When** I search by multiple qualifications with AND logic  
**Then** I receive only staff members with ALL specified qualifications  
**When** I search with OR logic  
**Then** I receive staff members with ANY of the specified qualifications  

### AC9: Reactivate Inactive Staff
**Given** a staff member with status "Inactive"  
**When** I reactivate the staff member  
**Then** status changes to "Available"  
**And** staff can be assigned to vessel visits  

---

## Related User Stories

### Upstream Dependencies
- **US 2.2.13 - Qualification Management**: Qualifications must exist before assigning to staff

### Downstream User Stories
- **US 2.2.8 - Vessel Visit Notification**: Shipping agents request staff for vessel visits
- **US 2.2.X - Staff Scheduling**: System assigns qualified staff to approved vessel visits
- **US 2.2.X - Resource Allocation**: Staff members operate port resources (cranes, forklifts)

### Workflow Integration
```
US 2.2.13 (Qualifications)
        ↓
US 2.2.11 (Staff Registration + Qualification Assignment)
        ↓
US 2.2.8 (Request Staff for Vessel Visit)
        ↓
US 2.2.X (Schedule Qualified Staff)
        ↓
US 2.2.X (Execute Operations)
```

---

## Documentation Structure

This user story is documented using the **C4 Model** (4 levels of abstraction):

**Total: 16 PlantUML diagrams** (following US2.2.1 structure exactly)

### Level 1 - Context (3 diagrams)
- `LogicalView/US2211-Components.puml` - System-level components
- `ProcessView/US2211.puml` - System sequence diagram
- `UseCases/US2211-UseCases.puml` - Use case diagram

### Level 2 - Container (3 diagrams)
- `ImplementationView/US2.2.11-Packages.puml` - Package organization
- `LogicalView/US2.2.11-Components.puml` - Container components
- `ProcessView/US2211.puml` - Container-level sequence

### Level 3 - Components (4 diagrams)
- `ImplementationView/US2.2.11-ImplementationView.puml` - Implementation details
- `LogicalView/US2.2.11-StaffMemberComponents.puml` - Staff member components
- `PhysicalView/US2.2.11-PhysicalView.puml` - Deployment diagram
- `ProcessView/US2.2.11-StaffMemberSequence.puml` - Component sequence

### Level 4 - Code (6 diagrams)
- `ImplementationView/US2.2.11-ClassStructure.puml` - Class diagrams
- `LogicalView/US2.2.11-Components.puml` - Code-level components
- `PhysicalView/US2.2.11-PhysicalView.puml` - Physical deployment
- `ProcessView/US2.2.11-CreateStaffMember.puml` - Create operation
- `ProcessView/US2.2.11-GetSearchStaffMembers.puml` - Search operation
- `ProcessView/US2.2.11-UpdateStaffMember.puml` - Update operation

---

## Implementation Notes

### Technology Stack
- **Framework**: ASP.NET Core 8.0
- **ORM**: Entity Framework Core 8.x
- **Database**: SQL Server 2019+
- **Validation**: FluentValidation (optional)

### Key Files
```
Controllers/
  └── StaffMembers/
      └── StaffMembersController.cs

Domain/
  └── StaffMembers/
      ├── StaffMember.cs (Aggregate Root)
      ├── StaffId.cs (Value Object)
      ├── ShortName.cs (Value Object)
      ├── StaffEmail.cs (Value Object)
      ├── StaffPhone.cs (Value Object)
      ├── OperationalWindow.cs (Value Object)
      ├── AuditRecord.cs (Value Object)
      ├── StaffStatus.cs (Enum)
      └── IStaffMemberRepository.cs (Port)

Infrastructure/
  └── StaffMembers/
      ├── StaffMemberRepository.cs (Adapter)
      ├── StaffMemberEntityTypeConfiguration.cs
      └── StaffMemberDto.cs

Services/
  └── StaffMemberService.cs
```

### Testing Considerations
- **Unit Tests**: StaffMember aggregate methods, status transitions, validation
- **Integration Tests**: Repository operations, database constraints, email uniqueness
- **System Tests**: Full API workflow (register → assign qualifications → update → deactivate)

---

**Status**: ✅ **Ready for Implementation**  
**Priority**: High  
**Sprint**: Sprint 1  
**Estimated Effort**: 8-13 story points
