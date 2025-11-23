# Level 3 - Component Level

## US 2.2.2 - Vessel Management

This level shows the internal architecture of the vessel management subsystem, organized according to Onion Architecture principles.

---

## 📋 Contents

### Logical View
- **`LogicalView/US2.2.2-VesselComponents.puml`** - Component Architecture
  - **Domain Layer (Core):**
    - Vessel (Aggregate Root)
    - VesselId (Value Object)
    - VesselPersonnel (Value Object)
    - IVesselRepository (Interface)
  - **Application Layer:**
    - VesselService (Orchestrates use cases)
  - **Interface Adapters:**
    - VesselsController (REST API)
    - VesselDto (Data Transfer Object)
    - CreatingVesselDto (Input DTO)
  - **Infrastructure Layer:**
    - VesselRepository (EF Core implementation)
    - VesselEntityTypeConfiguration (EF mapping)
    - PortManagementDbContext

### Process View
- **`ProcessView/US2.2.2-VesselSequence.puml`** - Complete Lifecycle Sequence
  - Create vessel with validations
  - Update vessel with change tracking
  - Delete vessel with cascade checks
  - Search vessels with filters
  - Error handling and rollback scenarios

### Implementation View
- **`ImplementationView/US2.2.2-ImplementationView.puml`** - Package Details
  - Detailed package structure
  - Class organization by layer
  - Dependency flow (inward only)
  - Framework integration points

### Physical View
- **`PhysicalView/US2.2.2-PhysicalView.puml`** - Deployment Architecture
  - Client workstation components
  - Application server configuration
  - Database server setup
  - Network topology

---

## 🎯 Purpose

This level is designed for **software architects** and **senior developers** who need to understand:
- Internal component structure
- Architectural patterns applied
- Layer responsibilities and boundaries
- Component interactions and dependencies

---

## 🏛️ Onion Architecture Layers

### Domain Layer (Core - Innermost)
**Location:** `Domain/Vessels/VesselRecords/`

**Components:**
- **Vessel.cs** - Aggregate Root
  - Encapsulates vessel business logic
  - Enforces invariants and validation rules
  - Manages VesselPersonnel collections
  - Controls state changes through Change methods
- **VesselId.cs** - Value Object (Identity)
  - Immutable GUID wrapper
  - Type-safe identity
- **VesselPersonnel.cs** - Value Object
  - Immutable personnel data
  - Self-validating (name, email, phone)
- **IVesselRepository.cs** - Repository Interface
  - Domain-defined data access contract
  - No infrastructure dependencies

**Responsibilities:**
- Business rules and validation
- Domain entities and value objects
- Domain service interfaces
- **NO dependencies on outer layers**

---

### Application Layer
**Location:** `Domain/Vessels/VesselRecords/`

**Components:**
- **VesselService.cs** - Application Service
  - Orchestrates use cases
  - Coordinates between domain and infrastructure
  - Manages transactions via UnitOfWork
  - Converts between domain entities and DTOs

**Responsibilities:**
- Use case coordination
- Transaction management
- DTO mapping
- Cross-aggregate operations

---

### Interface Adapters Layer
**Location:** `Controllers/Vessels/` and `Domain/Vessels/VesselRecords/`

**Components:**
- **VesselsController.cs** - REST Controller
  - HTTP endpoint definitions
  - Request/response handling
  - Authorization checks
  - Error response formatting
- **VesselDto.cs** - Output DTO
  - JSON serialization structure
- **CreatingVesselDto.cs** - Input DTO
  - Request payload structure

**Responsibilities:**
- HTTP protocol handling
- Request validation
- Response formatting
- Authentication/Authorization

---

### Infrastructure Layer (Outermost)
**Location:** `Infrastructure/Vessels/VesselRecords/`

**Components:**
- **VesselRepository.cs** - Repository Implementation
  - EF Core data access
  - LINQ queries
  - Implements IVesselRepository
- **VesselEntityTypeConfiguration.cs** - EF Mapping
  - Table and column configuration
  - Relationship mapping
  - Constraints and indexes
- **PortManagementDbContext.cs** - DbContext
  - Database session management
  - Change tracking

**Responsibilities:**
- Database access
- ORM configuration
- External service integration
- Framework-specific code

---

## 🔄 Component Interactions

### Create Vessel Sequence
```
User → VesselsController
    → VesselService.AddAsync()
        → IVesselRepository.ExistsWithIMONumberAsync() [Check uniqueness]
        → new Vessel() [Domain validation]
        → IVesselRepository.AddAsync()
        → IUnitOfWork.CommitAsync()
    ← Return VesselDto
← HTTP 201 Created
```

### Update Vessel Sequence
```
User → VesselsController
    → VesselService.UpdateAsync()
        → IVesselRepository.GetByIdAsync()
        → IVesselRepository.ExistsWithIMONumberExceptIdAsync()
        → vessel.ChangeVesselName()
        → vessel.ChangeIMONumber()
        → vessel.ChangeCaptain()
        → vessel.ChangeCrew()
        → IUnitOfWork.CommitAsync()
    ← Return VesselDto
← HTTP 200 OK
```

---

## 🔐 Business Rules Enforcement

### Domain Layer Validation
- **IMO Number:** 7-digit format validation (regex)
- **Vessel Name:** Not empty
- **Owner:** Not empty
- **Captain:** Valid VesselPersonnel (name, email, phone)
- **Crew:** At least 1 member, all valid
- **SafetyCrew:** Optional, if provided all valid
- **VesselTypeId:** Required reference

### Service Layer Validation
- **IMO Uniqueness:** No duplicate IMO numbers
- **VesselType Existence:** Must reference valid type
- **Update Uniqueness:** IMO unique except for current vessel

### Repository Layer
- **Data Access:** LINQ queries with filtering
- **Eager Loading:** Include VesselType and VesselVisits
- **Transaction Management:** Unit of Work pattern

---

## 📦 Key Design Patterns

| Pattern | Implementation | Purpose |
|---------|---------------|---------|
| **Aggregate** | Vessel as root | Consistency boundary |
| **Value Object** | VesselPersonnel | Immutable, validated data |
| **Repository** | IVesselRepository | Data access abstraction |
| **Unit of Work** | IUnitOfWork | Transaction management |
| **DTO** | VesselDto, CreatingVesselDto | Layer decoupling |
| **Dependency Inversion** | Interfaces in domain | Loose coupling |

---

## 🗄️ Database Schema

### Vessels Table
- **Id** (uniqueidentifier, PK)
- **VesselName** (nvarchar, NOT NULL)
- **IMONumber** (nvarchar(7), UNIQUE, NOT NULL)
- **Owner** (nvarchar, NOT NULL)
- **Captain_Name** (nvarchar, NOT NULL)
- **Captain_Email** (nvarchar, NOT NULL)
- **Captain_Phone** (nvarchar, NOT NULL)
- **Crew** (nvarchar(MAX), JSON, NOT NULL)
- **SafetyCrew** (nvarchar(MAX), JSON)
- **VesselTypeId** (uniqueidentifier, FK, NOT NULL)

### Indexes
- **IX_Vessels_IMONumber** (UNIQUE)
- **IX_Vessels_VesselTypeId** (Foreign Key)

---

## 🧪 Testing Strategy

### Unit Tests
- Domain entity validation rules
- Value object immutability
- Business rule enforcement
- Change method behavior

### Integration Tests
- Repository CRUD operations
- Service layer use cases
- Transaction boundaries
- Uniqueness constraints

### API Tests
- HTTP endpoint responses
- Authentication/Authorization
- Error handling
- DTO serialization

---

**Navigation:**
- **Up:** [Main Documentation](../README.md)
- **Previous:** [Level 2 - Container Level](../Level2/README.md)
- **Next:** [Level 4 - Code Level](../Level4/README.md)
