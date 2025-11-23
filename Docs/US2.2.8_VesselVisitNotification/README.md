# US 2.2.8 - Vessel Visit Notification

**Epic**: Port Management System - Vessel Visit Management  
**User Story**: As a **Shipping Agent Representative**, I want to **create and submit a Vessel Visit Notification**, so that **I can notify port authorities of an upcoming vessel arrival, providing cargo manifests and resource requirements for efficient berthing planning and operations**.

**Sprint**: Sprint 2  
**Priority**: High  
**Status**: ✅ Implemented

---

## Table of Contents
1. [Overview](#overview)
2. [Business Context](#business-context)
3. [Architecture](#architecture)
4. [Sprint 2 Features](#sprint-2-features)
5. [Domain Model](#domain-model)
6. [API Endpoints](#api-endpoints)
7. [Workflows](#workflows)
8. [Database Schema](#database-schema)
9. [Business Rules](#business-rules)
10. [Acceptance Criteria](#acceptance-criteria)
11. [Related User Stories](#related-user-stories)
12. [Documentation Structure](#documentation-structure)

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
This implementation follows **Onion Architecture (Clean Architecture)** combined with **Domain-Driven Design (DDD)** principles:

```
┌─────────────────────────────────────────────────────────┐
│              Infrastructure Layer (Outer)               │
│  - Entity Framework Core (ORM)                          │
│  - SQL Server Database (192.168.1.66:1433)              │
│  - VesselVisitRepository, VesselRepository              │
│  - ShippingAgentRepresentativeRepository                │
│  - StaffMemberRepository, ResourceRepository            │
│  - PortManagementDbContext                              │
│  - VesselVisitEntityTypeConfiguration                   │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│            Interface Adapters Layer (API)               │
│  - VesselVisitsController (REST API)                    │
│  - DTOs: CreatingVesselVisitDto, VesselVisitDto         │
│         UpdateVesselVisitDto, ApproveVesselVisitDto     │
│         RejectVesselVisitDto                            │
│  - Auth0 JWT Bearer Authentication                      │
│  - Role-based Authorization (ShippingAgentRepresentative│
│    PortAuthorityOfficer, Administrator)                 │
│  - Exception Handling & Logging                         │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│              Application Layer (Services)               │
│  - VesselVisitService (orchestrates use cases)          │
│  - Interface definitions (Ports):                       │
│    * IVesselVisitRepository, IVesselRepository          │
│    * IDockRepository, IStaffMemberRepository            │
│    * IResourceRepository                                │
│    * IShippingAgentRepresentativeRepository             │
│    * IShippingAgentOrganizationRepository               │
│    * IUnitOfWork (transaction management)               │
└──────────────────────┬──────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────┐
│           Domain Layer (Core - Business Logic)          │
│  AGGREGATES:                                            │
│  - VesselVisit <<aggregate root>> (main entity)         │
│                                                          │
│  VALUE OBJECTS:                                         │
│  - VesselVisitId (identity)                             │
│  - CargoManifest (ContainerISO[], NumberOfContainers,   │
│                   IsDangerousCargo, CargoType)          │
│  - DecisionLog (Timestamp, DecisionStatus, OfficerId)   │
│                                                          │
│  ENUMERATIONS:                                          │
│  - VisitStatusEnum (InProgress, Submitted, Approved,    │
│                     Rejected)                           │
│  - CargoTypeEnum (Container, Bulk, RoRo, etc.)          │
│                                                          │
│  RELATIONSHIPS (Many-to-One):                           │
│  - Vessel (VesselId, Vessel navigation)                 │
│  - Dock (DockId, Dock navigation)                       │
│  - ShippingAgentRepresentative                          │
│                                                          │
│  RELATIONSHIPS (Many-to-Many):                          │
│  - StaffMembers (List<StaffMember>)                     │
│  - Resources (List<Resource>)                           │
│                                                          │
│  BUSINESS RULES:                                        │
│  - ETA must be < ETD                                    │
│  - Status transitions: InProgress → Submitted           │
│  - Only InProgress visits can be modified               │
│  - CargoManifest validation (ISO6346 format)            │
│  - Soft delete support (IsDeleted, DeletedAt)           │
└─────────────────────────────────────────────────────────┘
```

### Key Design Principles
- **Dependency Inversion**: Domain layer has no dependencies; all layers depend inward
- **Aggregate Root**: VesselVisit enforces consistency boundaries (visits, cargo, resources)
- **Value Objects**: CargoManifest and DecisionLog are immutable, self-validating
- **Encapsulation**: All state changes through public methods with business rule validation
- **Repository Pattern**: Data access abstracted behind interfaces (IVesselVisitRepository)
- **Unit of Work**: Transaction management ensures data consistency across repositories
- **Single Responsibility**: Each component has one clear purpose

---

## Sprint 2 Features

### React SPA Integration
The frontend for US 2.2.8 has been implemented as a **Single-Page Application (SPA)** using React (Sprint 2), replacing the server-side rendered views from Sprint 1.

#### Frontend Architecture
```
spa/
├── src/
│   ├── components/
│   │   └── VesselVisits/
│   │       ├── VesselVisitList.tsx          # List all visits (with filters)
│   │       ├── VesselVisitDetails.tsx       # View visit details
│   │       ├── CreateVesselVisit.tsx        # Create new visit (InProgress)
│   │       ├── EditVesselVisit.tsx          # Edit draft visit
│   │       ├── AddCargoManifest.tsx         # Add/edit cargo manifests
│   │       ├── RequestStaff.tsx             # Request staff assignment
│   │       ├── RequestResources.tsx         # Request port resources
│   │       └── SubmitVisit.tsx              # Submit for review
│   ├── services/
│   │   └── api/
│   │       └── vesselVisitService.ts        # Axios HTTP client for API calls
│   ├── hooks/
│   │   └── useAuth.ts                       # Auth0 authentication hook
│   └── types/
│       └── VesselVisit.ts                   # TypeScript interfaces
```

#### Key Frontend Features
- **Responsive UI**: Bootstrap-based design, mobile-friendly
- **Real-time Validation**: Client-side validation before API calls
- **State Management**: React hooks (useState, useEffect) for component state
- **Error Handling**: User-friendly error messages from API responses
- **Loading States**: Visual feedback during API operations
- **Conditional Rendering**: Show/hide features based on user role and visit status

### Auth0 Integration (JWT Bearer Authentication)

#### Authentication Flow
1. **User Login**: Shipping Agent Representative logs in via Auth0
2. **Token Acquisition**: React SPA receives JWT access token from Auth0
3. **API Authorization**: All API calls include `Authorization: Bearer <token>` header
4. **Backend Validation**: ASP.NET Core validates JWT signature, issuer, audience
5. **Role-based Access**: `[Authorize(Roles = "ShippingAgentRepresentative,Administrator")]`

#### Auth0 Configuration
```json
{
  "domain": "your-domain.auth0.com",
  "clientId": "your-client-id",
  "audience": "https://portmanagement.api",
  "scope": "openid profile email read:vesselvisits write:vesselvisits"
}
```

#### Role-Based Authorization
| Endpoint | Roles Allowed |
|----------|---------------|
| POST /api/vesselvisits | ShippingAgentRepresentative, Administrator |
| GET /api/vesselvisits | ShippingAgentRepresentative, PortAuthorityOfficer, Administrator |
| GET /api/vesselvisits/{id} | ShippingAgentRepresentative, PortAuthorityOfficer, Administrator |
| PUT /api/vesselvisits/{id} | ShippingAgentRepresentative, Administrator |
| PATCH /api/vesselvisits/{id}/submit | ShippingAgentRepresentative, Administrator |
| DELETE /api/vesselvisits/{id} | Administrator |

#### Security Features
- **JWT Signature Verification**: Auth0 public keys validate token authenticity
- **Token Expiration**: Tokens expire after 1 hour (configurable)
- **CORS Policy**: Configured for React SPA origin (http://localhost:3000, production domain)
- **HTTPS Only**: Production enforces HTTPS for all API calls
- **Role Claims**: JWT payload includes `roles` claim for authorization checks

### HTTP Client (Axios)
The React SPA uses **Axios** for all HTTP communication with the backend API.

#### API Service Example
```typescript
// spa/src/services/api/vesselVisitService.ts
import axios from 'axios';
import { getAccessToken } from '../auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const vesselVisitService = {
  // Create vessel visit (InProgress status)
  async createVesselVisit(dto: CreatingVesselVisitDto): Promise<VesselVisitDto> {
    const token = await getAccessToken();
    const response = await axios.post(`${API_BASE_URL}/vesselvisits`, dto, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  },

  // Get all visits (with optional filters)
  async getAllVesselVisits(filters?: VesselVisitFilters): Promise<VesselVisitDto[]> {
    const token = await getAccessToken();
    const response = await axios.get(`${API_BASE_URL}/vesselvisits`, {
      headers: { Authorization: `Bearer ${token}` },
      params: filters // vessel, status, representative, eta, etd, includeDeleted
    });
    return response.data;
  },

  // Submit visit for review (InProgress → Submitted)
  async submitVesselVisit(id: string): Promise<VesselVisitDto> {
    const token = await getAccessToken();
    const response = await axios.patch(
      `${API_BASE_URL}/vesselvisits/${id}/submit`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  }
};
```

#### Error Handling
```typescript
try {
  await vesselVisitService.createVesselVisit(dto);
  showSuccess("Vessel visit created successfully!");
} catch (error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      showError("Please log in to continue");
      redirectToLogin();
    } else if (error.response?.status === 403) {
      showError("You don't have permission to perform this action");
    } else if (error.response?.status === 400) {
      showError(error.response.data.message); // Business rule violation
    } else {
      showError("An unexpected error occurred. Please try again.");
    }
  }
}
```

---

## Domain Model

### Aggregate Root: VesselVisit

```csharp
public class VesselVisit : Entity<VesselVisitId>, IAggregateRoot
{
    // ===== PROPERTIES =====
    
    // Core Visit Information
    public string VisitId { get; private set; }                    // Unique business identifier
    public DateTime ETA { get; private set; }                      // Expected Time of Arrival
    public DateTime ETD { get; private set; }                      // Expected Time of Departure
    public VisitStatusEnum VisitStatus { get; private set; }       // InProgress, Submitted, Approved, Rejected
    public string RejectionReason { get; private set; }            // Required if status = Rejected
    
    // Decision Logs (audit trail for status changes)
    public List<DecisionLog> DecisionLogs { get; private set; }
    
    // Cargo Manifests (Value Objects)
    public CargoManifest CargoManifestLoading { get; private set; }      // 0..1 (optional)
    public CargoManifest CargoManifestUnloading { get; private set; }    // 0..1 (optional)
    
    // Navigation: Many-to-One Relationships
    public Vessel Vessel { get; private set; }
    public VesselId VesselId { get; private set; }
    
    public Dock Dock { get; private set; }                                // Assigned during approval (US 2.2.7)
    public DockId DockId { get; private set; }
    
    public ShippingAgentRepresentative ShippingAgentRepresentative { get; private set; }
    public ShippingAgentRepresentativeId ShippingAgentRepresentativeId { get; private set; }
    
    // Navigation: Many-to-Many Relationships
    public List<StaffMember> StaffMembers { get; private set; }    // Requested dock workers, crane operators
    public List<Resource> Resources { get; private set; }          // Requested cranes, forklifts, storage areas
    
    // Audit Fields
    public DateTime CreatedAt { get; private set; }
    
    // Soft Delete Support
    public bool IsDeleted { get; private set; }
    public DateTime? DeletedAt { get; private set; }
    
    
    // ===== CONSTRUCTORS =====
    
    // EF Core constructor
    public VesselVisit() { ... }
    
    // Business constructor (used by VesselVisitService)
    public VesselVisit(string visitId, DateTime eta, DateTime etd, VisitStatusEnum visitStatus,
                       CargoManifest cargoManifestLoading, CargoManifest cargoManifestUnloading,
                       VesselId vesselId, DockId dockId,
                       ShippingAgentRepresentativeId shippingAgentRepresentativeId,
                       string rejectionReason = null)
    {
        // Validation: visitId required, ETA < ETD, valid status enum
        // Validation: if status = Rejected, rejectionReason required
        // Validation: if status = Approved, dockId required
        // Validation: CargoManifest.Validate() called if provided
        
        this.Id = new VesselVisitId(Guid.NewGuid());
        this.VisitId = visitId;
        this.ETA = eta;
        this.ETD = etd;
        this.VisitStatus = visitStatus;
        this.CargoManifestLoading = cargoManifestLoading;
        this.CargoManifestUnloading = cargoManifestUnloading;
        this.VesselId = vesselId;
        this.DockId = dockId;
        this.ShippingAgentRepresentativeId = shippingAgentRepresentativeId;
        this.RejectionReason = rejectionReason;
        this.DecisionLogs = new List<DecisionLog>();
        this.StaffMembers = new List<StaffMember>();
        this.Resources = new List<Resource>();
        this.CreatedAt = DateTime.UtcNow;
        this.IsDeleted = false;
    }
    
    
    // ===== BUSINESS METHODS (Change Methods) =====
    
    // Core Visit Properties
    public void ChangeVisitId(string visitId) { ... }
    public void ChangeETA(DateTime eta) { ... }                    // Must be < ETD
    public void ChangeETD(DateTime etd) { ... }                    // Must be > ETA
    public void ChangeRejectionReason(string rejectionReason) { ... }
    public void ChangeVisitStatus(VisitStatusEnum visitStatus, string rejectionReason) { ... }
    
    // Decision Logs
    public void AddDecisionLog(DecisionLog decisionLog) { ... }
    public void ChangeDecisionLogs(List<DecisionLog> decisionLogs) { ... }
    
    // Cargo Manifests
    public void ChangeCargoManifestLoading(CargoManifest cargoManifestLoading) { ... }
    public void ChangeCargoManifestUnloading(CargoManifest cargoManifestUnloading) { ... }
    
    // Relationships: Assign Aggregates
    public void AssignVessel(Vessel vessel) { ... }
    public void AssignDock(Dock dock) { ... }
    public void AssignShippingAgentRepresentative(ShippingAgentRepresentative representative) { ... }
    
    // Relationships: Manage Staff (Many-to-Many)
    public void AddStaffMember(StaffMember staffMember) { ... }
    public void RemoveStaffMember(StaffMember staffMember) { ... }
    public void ChangeStaffMembers(List<StaffMember> staffMembers) { ... }
    
    // Relationships: Manage Resources (Many-to-Many)
    public void AddResource(Resource resource) { ... }
    public void RemoveResource(Resource resource) { ... }
    public void ChangeResources(List<Resource> resources) { ... }
    
    // Soft Delete
    public void SoftDelete() { ... }                               // Sets IsDeleted = true
    public void Restore() { ... }                                  // Sets IsDeleted = false
}
```

### Value Objects

#### CargoManifest
```csharp
public class CargoManifest
{
    // ISO 6346 Pattern: 4 letters (owner code) + 6 digits (serial) + 1 check digit
    // Example: ABCU1234567
    private static readonly Regex ISO6346_PATTERN = new Regex(@"^[A-Z]{4}[0-9]{6}[0-9]$");
    
    public List<string> ContainerISO { get; private set; }   // List of ISO 6346 container codes
    public int NumberOfContainers { get; private set; }      // Must match ContainerISO.Count
    public bool IsDangerousCargo { get; private set; }       // Hazardous materials flag
    public CargoTypeEnum CargoType { get; private set; }     // Container, Bulk, RoRo, General, etc.
    
    // Constructors
    public CargoManifest() { ContainerISO = new List<string>(); }  // For EF Core
    
    [JsonConstructor]
    public CargoManifest(List<string> containerISO, int numberOfContainers,
                         bool isDangerousCargo, CargoTypeEnum cargoType)
    {
        this.ContainerISO = containerISO;
        this.NumberOfContainers = numberOfContainers;
        this.IsDangerousCargo = isDangerousCargo;
        this.CargoType = cargoType;
    }
    
    // Validation
    public void Validate()
    {
        if (NumberOfContainers <= 0)
            throw new ArgumentException("NumberOfContainers must be > 0");
        
        if (ContainerISO == null || ContainerISO.Count != NumberOfContainers)
            throw new ArgumentException("ContainerISO list must match NumberOfContainers");
        
        foreach (var iso in ContainerISO)
        {
            if (string.IsNullOrWhiteSpace(iso))
                throw new ArgumentException("Container ISO cannot be null or empty");
            
            string formatted = iso.Trim().ToUpper();
            if (!ISO6346_PATTERN.IsMatch(formatted))
                throw new ArgumentException($"Invalid ISO 6346 format: {iso}");
        }
    }
    
    // Change Methods
    public void ChangeContainerISOs(List<string> containerISO) { ... }
    public void ChangeNumberOfContainers(int numberOfContainers) { ... }
    public void ChangeIsDangerousCargo(bool isDangerousCargo) { ... }
    public void ChangeCargoType(CargoTypeEnum cargoType) { ... }
    public void AddContainer(string containerISO) { ... }
    public void RemoveContainer(string containerISO) { ... }
}
```

#### DecisionLog
```csharp
public class DecisionLog
{
    public DateTime Timestamp { get; set; }
    public VisitStatusEnum DecisionStatus { get; set; }   // Submitted, Approved, Rejected
    public string OfficerId { get; set; }                 // Port Officer who made the decision
    
    [JsonConstructor]
    public DecisionLog(DateTime timestamp, VisitStatusEnum decisionStatus, string officerId)
    {
        this.Timestamp = timestamp;
        this.DecisionStatus = decisionStatus;
        this.OfficerId = officerId;
    }
    
    public void Validate()
    {
        if (!Enum.IsDefined(typeof(VisitStatusEnum), DecisionStatus))
            throw new ArgumentException("Invalid DecisionStatus");
        
        if (string.IsNullOrWhiteSpace(OfficerId))
            throw new ArgumentException("OfficerId required");
    }
    
    // Change Methods
    public void ChangeTimestamp(DateTime newTimestamp) { ... }
    public void ChangeDecisionStatus(VisitStatusEnum newStatus) { ... }
    public void ChangeOfficerId(string newOfficerId) { ... }
}
```

### Enumerations

#### VisitStatusEnum
```csharp
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum VisitStatusEnum
{
    [Description("In Progress")]
    InProgress = 1,    // Draft - agent can create/modify visit, add cargo, request staff/resources
    
    [Description("Submitted")]
    Submitted = 2,     // Visit submitted for Port Officer review - no further modifications allowed
    
    [Description("Approved")]
    Approved = 3,      // Approved by Port Officer with dock assignment (US 2.2.7)
    
    [Description("Rejected")]
    Rejected = 4       // Rejected by Port Officer with reason (US 2.2.7)
}

public static class VisitStatusExtensions
{
    public static string GetDescription(this VisitStatusEnum visitStatus) { ... }
    public static bool IsValidVisitStatus(string value) { ... }
    public static VisitStatusEnum FromString(string value) { ... }
}
```

#### CargoTypeEnum
```csharp
[JsonConverter(typeof(JsonStringEnumConverter))]
public enum CargoTypeEnum
{
    [Description("Container")]
    Container = 1,      // Standard shipping containers (ISO 6346)
    
    [Description("Bulk")]
    Bulk = 2,          // Loose cargo (grain, coal, ore)
    
    [Description("RoRo")]
    RoRo = 3,          // Roll-on/Roll-off (vehicles, trailers)
    
    [Description("General")]
    General = 4,       // General cargo (pallets, crates, boxes)
    
    [Description("Liquid")]
    Liquid = 5,        // Liquid bulk (oil, chemicals)
    
    [Description("Refrigerated")]
    Refrigerated = 6   // Temperature-controlled cargo
}

public static class CargoTypeExtensions
{
    public static bool IsValidCargoType(string value) { ... }
    public static CargoTypeEnum FromString(string value) { ... }
}
```

---

## API Endpoints

### 1. Create Vessel Visit (Initial Draft)
**POST** `/api/vesselvisits`  
**Authorization**: `ShippingAgentRepresentative, Administrator`

**Request Body:**
```json
{
  "visitId": "VISIT-2025-001",
  "vesselId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "shippingAgentRepresentativeId": "7b12c8e9-3456-4abc-9def-1234567890ab",
  "eta": "2025-01-15T08:00:00Z",
  "etd": "2025-01-16T18:00:00Z",
  "cargoManifestLoading": {
    "containerISO": ["ABCU1234567", "MSCU9876543"],
    "numberOfContainers": 2,
    "isDangerousCargo": false,
    "cargoType": "Container"
  },
  "cargoManifestUnloading": {
    "containerISO": ["HLXU5555555"],
    "numberOfContainers": 1,
    "isDangerousCargo": false,
    "cargoType": "Container"
  },
  "staffMemberIds": ["abc12345-6789-def0-1234-567890abcdef"],
  "resourceIds": ["def12345-6789-abc0-1234-567890fedcba"]
}
```

**Response:** `201 Created`
```json
{
  "id": "9c8a7b6d-5432-10fe-dcba-0987654321ab",
  "visitId": "VISIT-2025-001",
  "eta": "2025-01-15T08:00:00Z",
  "etd": "2025-01-16T18:00:00Z",
  "visitStatus": "InProgress",
  "vessel": { "id": "...", "name": "MV Ocean Explorer", ... },
  "shippingAgentRepresentative": { "id": "...", "name": "...", ... },
  "cargoManifestLoading": { ... },
  "cargoManifestUnloading": { ... },
  "staffMembers": [ { "id": "...", "name": "...", ... } ],
  "resources": [ { "id": "...", "name": "...", ... } ],
  "createdAt": "2025-01-10T14:30:00Z"
}
```

**Validation:**
- VisitId required, unique
- Vessel must exist (VesselId)
- ShippingAgentRepresentative must exist
- ETA must be < ETD
- CargoManifest: ContainerISO list must match numberOfContainers
- CargoManifest: ISO 6346 format validation (4 letters + 6 digits + 1 check digit)
- Staff and Resource IDs must exist in system

---

### 2. Update Vessel Visit (InProgress only)
**PUT** `/api/vesselvisits/{id}`  
**Authorization**: `ShippingAgentRepresentative, Administrator`

**Request Body:**
```json
{
  "visitId": "VISIT-2025-001",
  "eta": "2025-01-15T09:00:00Z",
  "etd": "2025-01-16T19:00:00Z",
  "cargoManifestLoading": { ... },
  "cargoManifestUnloading": { ... },
  "vesselId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "staffMemberIds": ["abc12345-6789-def0-1234-567890abcdef"],
  "resourceIds": ["def12345-6789-abc0-1234-567890fedcba"],
  "shippingAgentRepresentativeId": "7b12c8e9-3456-4abc-9def-1234567890ab"
}
```

**Response:** `200 OK`

**Validation:**
- Visit must be in "InProgress" status
- All validations from Create apply

---

### 3. Approve Visit (Port Officer - US 2.2.7)
**POST** `/api/vesselvisits/{id}/approve`  
**Authorization**: `PortAuthorityOfficer, Administrator`

**Request Body:**
```json
{
  "dockId": "dock-01-guid",
  "officerId": "officer-guid"
}
```

**Response:** `200 OK`

**Business Rules:**
- Visit must be in "Submitted" status
- Dock must be assigned
- Dock must have capacity and availability
- Status transition: Submitted → Approved
- DecisionLog created with timestamp and officerId

---

### 4. Reject Visit (Port Officer - US 2.2.7)
**POST** `/api/vesselvisits/{id}/reject`  
**Authorization**: `PortAuthorityOfficer, Administrator`

**Request Body:**
```json
{
  "rejectionReason": "Insufficient dock capacity for vessel size",
  "officerId": "officer-guid"
}
```

**Response:** `200 OK`

**Business Rules:**
- Visit must be in "Submitted" status
- RejectionReason required
- Status transition: Submitted → Rejected
- DecisionLog created

---

### 5. Get All Vessel Visits (with Filters)
**GET** `/api/vesselvisits`  
**Authorization**: `ShippingAgentRepresentative, PortAuthorityOfficer, Administrator`

**Query Parameters:**
- `vessel` (string): Filter by Vessel ID
- `status` (string): Filter by VisitStatusEnum (InProgress, Submitted, Approved, Rejected)
- `representative` (string): Filter by ShippingAgentRepresentativeId
- `eta` (DateTime): Filter by ETA
- `etd` (DateTime): Filter by ETD
- `includeDeleted` (bool): Include soft-deleted visits
- `onlyDeleted` (bool): Show only soft-deleted visits

**Response:** `200 OK`
```json
[
  {
    "id": "...",
    "visitId": "VISIT-2025-001",
    "eta": "2025-01-15T08:00:00Z",
    "etd": "2025-01-16T18:00:00Z",
    "visitStatus": "Submitted",
    "vessel": { ... },
    "shippingAgentRepresentative": { ... },
    "cargoManifestLoading": { ... },
    "cargoManifestUnloading": { ... },
    "staffMembers": [ ... ],
    "resources": [ ... ]
  },
  ...
]
```

---

### 6. Get Vessel Visit by ID
**GET** `/api/vesselvisits/{id}`  
**Authorization**: `ShippingAgentRepresentative, PortAuthorityOfficer, Administrator`

**Response:** `200 OK` (see structure above)

---

### 7. Get Visits from My Organization
**GET** `/api/vesselvisits/myorganization`  
**Authorization**: `ShippingAgentRepresentative, Administrator`

**Query Parameters:** (same as Get All)

**Response:** `200 OK`

**Business Logic:**
- Retrieves visits created by any representative from the logged-in agent's organization
- Uses JWT token to identify ShippingAgentRepresentativeId
- Filters by ShippingAgentOrganization

---

### 8. Soft Delete Vessel Visit
**DELETE** `/api/vesselvisits/{id}`  
**Authorization**: `Administrator`

**Response:** `200 OK`

**Business Rules:**
- Sets IsDeleted = true, DeletedAt = UtcNow
- Soft-deleted visits excluded from normal queries (unless includeDeleted=true)

---

### 9. Hard Delete Vessel Visit
**DELETE** `/api/vesselvisits/{id}/hard`  
**Authorization**: `Administrator`

**Response:** `200 OK`

**Business Rules:**
- Permanently removes vessel visit from database
- Cascade deletes join table records (staff, resources)

---

### 10. Restore Soft-Deleted Visit
**POST** `/api/vesselvisits/{id}/restore`  
**Authorization**: `Administrator`

**Response:** `200 OK`

**Business Rules:**
- Sets IsDeleted = false, DeletedAt = null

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

