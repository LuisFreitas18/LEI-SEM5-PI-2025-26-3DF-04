# US 2.2.11 - Staff Member Management

## User Story
**As a Logistics Operator**, I want to register and manage operating staff members, so that the system can accurately reflect staff availability and ensure that only qualified personnel are assigned to resources during scheduling.

## Functional Requirements
- Register new staff members with operational details (name, email, phone, operational window)
- Assign qualifications to staff members
- Update staff member details (name, contact info, operational window)
- Manage staff availability status (Available, Unavailable, Inactive)
- Search and filter staff members by multiple criteria
- Add/remove individual qualifications from staff members
- Track deactivation audit trail (timestamp and reason)

## Business Rules
1. **Email Uniqueness**: Each staff member must have a unique email address
2. **Operational Window Validation**: Start day/hour must be before end day/hour
3. **Qualification Existence**: All assigned qualifications must exist in the qualification registry
4. **Status Transitions**: Only inactive staff can be reactivated
5. **Qualification Assignment**: A staff member cannot have duplicate qualifications
6. **Audit Trail**: When deactivating a staff member, a reason must be provided

## Technical Architecture

This documentation follows the **C4 Model** (Context, Container, Component, Code) across 4 levels of abstraction.

### Documentation Structure

```
US2.2.11-StaffMemberManagement/
├── Level1/           # Context Level (C1)
│   ├── LogicalView/      
│   │   └── US2.2.11-Context.puml             # System context diagram
│   ├── ProcessView/
│   │   └── US2211-SSD.puml                   # System Sequence Diagram
│   └── UseCases/
│       └── US2211-UseCases.puml              # Use case diagram
│
├── Level2/           # Container Level (C2)
│   ├── LogicalView/
│   │   └── US2.2.11-Containers.puml          # Container diagram
│   ├── ProcessView/
│   │   └── US2211-Sequence.puml              # Container-level sequence
│   └── ImplementationView/
│       └── US2211-Packages.puml              # Package diagram
│
├── Level3/           # Component Level (C3)
│   ├── LogicalView/
│   │   └── US2.2.11-Components.puml          # Component diagram
│   ├── ProcessView/
│   │   └── US2.2.11-Lifecycle.puml           # Component sequence diagram
│   └── ImplementationView/
│       └── US2.2.11-ClassPackages.puml       # Class package diagram
│
└── Level4/           # Code Level (C4)
    ├── LogicalView/
    │   └── US2.2.11-CodeComponents.puml      # Code-level components
    ├── ProcessView/
    │   ├── US2.2.11-POST.puml                # Create staff member
    │   ├── US2.2.11-GET.puml                 # Search staff members
    │   ├── US2.2.11-PUT.puml                 # Update staff member
    │   ├── US2.2.11-PATCH.puml               # Partial update
    │   ├── US2.2.11-AddQualification.puml    # Add qualification
    │   └── US2.2.11-RemoveQualification.puml # Remove qualification
    └── ImplementationView/
        └── US2.2.11-ClassDiagram.puml        # Detailed class diagram
```

## API Endpoints

### Staff Member Operations

#### POST /api/staffmembers
Register a new staff member.
- **Request Body**: `CreatingStaffMemberDto`
- **Response**: `201 Created` with `StaffMemberDto` and Location header
- **Errors**: `400 Bad Request` if email exists or qualifications invalid

#### GET /api/staffmembers
Retrieve all staff members or search with filters.
- **Query Parameters**: 
  - `id` - Filter by staff ID
  - `name` - Filter by short name (partial match)
  - `status` - Filter by status (Available, Unavailable, Inactive)
  - `qualification` - Filter by single qualification
  - `qualifications` - Filter by multiple qualifications (comma-separated)
  - `matchAll` - Boolean: true=AND logic, false=OR logic (default: false)
  - `shortName` - Legacy filter by short name
- **Response**: `200 OK` with array of `StaffMemberDto`

#### GET /api/staffmembers/{id}
Retrieve a specific staff member by ID.
- **Response**: `200 OK` with `StaffMemberDto` or `404 Not Found`

#### PUT /api/staffmembers/{id}
Update an existing staff member's details.
- **Request Body**: `EditingStaffMemberDto`
- **Response**: `200 OK` with updated `StaffMemberDto`
- **Errors**: `400 Bad Request`, `404 Not Found`

#### PATCH /api/staffmembers/{id}
Partially update a staff member (status, qualifications, etc.).
- **Request Body**: `PatchingStaffMemberDto`
- **Response**: `200 OK` with updated `StaffMemberDto`
- **Errors**: `400 Bad Request`, `404 Not Found`

#### POST /api/staffmembers/{id}/qualifications/{code}
Add a single qualification to a staff member.
- **Response**: `200 OK` with updated `StaffMemberDto`
- **Errors**: `400 Bad Request` if qualification not found or already assigned

#### DELETE /api/staffmembers/{id}/qualifications/{code}
Remove a qualification from a staff member.
- **Response**: `200 OK` with updated `StaffMemberDto`
- **Errors**: `400 Bad Request` if qualification not assigned

## Domain Model

### StaffMember Aggregate (Aggregate Root)
The central aggregate that manages all staff member information and enforces business rules.

**Key Properties**:
- `StaffId Id` - Unique identifier (GUID-based)
- `ShortName ShortName` - Display name (VO)
- `StaffEmail Email` - Unique email address (VO)
- `StaffPhone Phone` - Contact phone (VO)
- `OperationalWindow OperationalWindow` - Working days/hours (VO)
- `StaffStatus Status` - Current status (Enum)
- `ICollection<Qualification> Qualifications` - Assigned qualifications
- `AuditRecord AuditRecord` - Deactivation audit info (VO, optional)

**Key Methods**:
- `SetAvailable()` / `SetUnavailable()` - Change availability
- `Deactivate(reason)` - Set to inactive with audit
- `Reactivate()` - Restore from inactive
- `ChangeShortName()` / `ChangeEmail()` / `ChangePhone()` / `ChangeOperationalWindow()` - Update details
- `AddQualification(qual)` - Assign a qualification
- `RemoveQualification(code)` - Unassign a qualification
- `UpdateQualifications(list)` - Replace all qualifications

### Value Objects

#### StaffId
Entity identifier extending `EntityId` base class.

#### ShortName
Staff member's display name with validation rules.

#### StaffEmail
Email address with format validation and uniqueness enforcement.

#### StaffPhone
Phone number with format validation.

#### OperationalWindow
Defines the staff member's working schedule:
- `StartDay` / `EndDay` - Day of week range
- `StartHour` / `EndHour` - Time of day range
- Validates logical consistency (start < end)

#### StaffStatus (Enum)
- `Available` - Ready for assignment
- `Unavailable` - Temporarily unavailable
- `Inactive` - Permanently deactivated

#### AuditRecord
Captures deactivation information:
- `DeactivationDate` - When deactivated
- `Reason` - Why deactivated

## Data Transfer Objects (DTOs)

### CreatingStaffMemberDto
Used when registering a new staff member.
- Contains: name, email, phone, operational window, list of qualification codes

### EditingStaffMemberDto
Used for full updates (PUT).
- Contains: id, name, email, phone, operational window

### PatchingStaffMemberDto
Used for partial updates (PATCH).
- All fields optional except `Id`
- Supports: name, email, phone, operational window, qualifications list, status

### StaffMemberDto
Response DTO with full staff member information.
- Includes all properties plus computed fields (status string, audit info, qualification DTOs, vessel visit IDs)

## Infrastructure

### StaffMemberRepository
Implements `IStaffMemberRepository` using Entity Framework Core.

**Key Methods**:
- `GetByIdAsync(id)` - Retrieve by ID with qualifications
- `ExistsWithEmailAsync(email)` - Check email uniqueness
- `SearchAsync(...)` - Multi-criteria search
- `SearchByMultipleQualificationsAsync(...)` - Advanced qualification filtering

### Database Schema
- **StaffMembers** table with value object columns
- **Staff_Qualifications** join table (many-to-many)
- Email column has unique index
- Soft delete via Status = Inactive

## Testing Considerations

1. **Email Uniqueness**: Verify rejection of duplicate emails
2. **Operational Window**: Test various valid/invalid combinations
3. **Qualification Management**: Test add/remove/update operations
4. **Status Transitions**: Verify all allowed transitions
5. **Search Filters**: Test AND/OR logic with multiple qualifications
6. **Audit Trail**: Verify deactivation tracking

## Dependencies

- **Domain.Qualifications**: For qualification validation
- **Domain.Vessels.VesselVisits**: Navigation property for scheduling
- **Infrastructure.Shared**: Database context, unit of work, base repositories

## Notes

- Staff members are soft-deleted (status = Inactive) rather than hard-deleted
- The system supports both full replacement (PUT) and partial updates (PATCH)
- Qualification assignments are validated against the qualification registry
- Multi-qualification search supports both AND and OR logic for flexibility

---

**Created**: October 24, 2025  
**Sprint**: Sprint 1  
**Team**: 3DF-04
