# US 2.2.1 - Vessel Type Management Documentation

## User Story
**As a Port Authority Officer, I want to create and update vessel types, so that vessels can be classified consistently and their operational constraints are properly defined.**

## Overview
This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.

---

## Documentation Structure

### Level 1 - Context Level (System Context)
High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### Process View
- **`US221.puml`** - System Sequence Diagram showing main use cases:
  - Create Vessel Type
  - Update Vessel Type
  - Delete Vessel Type (hard delete)
  - Search Vessel Types

**Purpose:** Provides stakeholders with a simple overview of system functionality.

---

### Level 2 - Container Level (System Decomposition)
Detailed view of system containers and their interactions.

#### Process View
- **`US221.puml`** - Detailed sequence diagram showing:
  - HTTP API calls (GET, POST, PUT, DELETE)
  - Database operations (SELECT, INSERT, UPDATE, DELETE)
  - Error handling flows (validation, not found, conflicts)
  - Name uniqueness validation
  - Constraint validation

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

### Level 3 - Component Level (Architecture Views)

#### Logical View - `US2.2.1-VesselTypeComponents.puml`
Component diagram showing the **Onion Architecture** layers:
- **Domain Layer (Core):** VesselType aggregate, OperationalConstraints value object
- **Application Layer:** VesselTypeService orchestrating use cases
- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces
- **Infrastructure Layer:** EF Core, Database context, concrete repositories

**Purpose:** Illustrates the dependency inversion and separation of concerns.

#### Physical View - `US2.2.1-PhysicalView.puml`
Deployment diagram showing:
- Client workstation (Browser, HTTP Client)
- Application server (Kestrel, ASP.NET Core Runtime)
- Database server (SQL Server at 192.168.1.66:1433)
- Communication protocols and ports

**Purpose:** Assists DevOps with deployment and infrastructure setup.

---

### Level 4 - Code Level (Implementation Details)

#### Code View - `VesselTypeAggregate.puml`
Detailed class diagram showing:
- **VesselType Aggregate Root** with all methods and properties
- **Value Objects:** VesselTypeId, OperationalConstraints
- **Related Aggregates:** Vessel (one-to-many), Dock (many-to-many)
- **DTOs:** CreatingVesselTypeDto, VesselTypeDto
- **Relationships:** Inheritance, composition, associations

**Purpose:** Complete reference for developers implementing or maintaining the code.

#### Process View (Detailed Sequences)

1. **`US2.2.1-CreateVesselType.puml`** - POST /api/vesseltypes
   - Name uniqueness validation
   - OperationalConstraints creation and validation
   - Capacity validation (> 0)
   - Constraint values validation (MaxRows, MaxBays, MaxTiers > 0)
   - Aggregate creation with business rules
   - Transaction commit

2. **`US2.2.1-UpdateVesselType.puml`** - PUT /api/vesseltypes/{id}
   - Retrieve existing vessel type
   - Name change validation (uniqueness except current ID)
   - Individual Change methods for each property
   - Constraint revalidation
   - Transaction management

3. **`US2.2.1-GetSearchVesselTypes.puml`** - GET /api/vesseltypes
   - Get all vessel types
   - Get vessel type by ID
   - Search by name and/or description (case-insensitive, partial match)
   - In-memory filtering after loading all records

**Purpose:** Detailed implementation guidance for each API endpoint.

---

## Architecture Principles

### Onion Architecture (Clean Architecture)
- **Domain at the center:** Pure business logic, no dependencies
- **Application layer:** Use case orchestration
- **Infrastructure at the edges:** Database, external services
- **Dependency inversion:** All dependencies point inward

### Domain-Driven Design (DDD)
- **Aggregate Root:** VesselType controls consistency boundaries
- **Value Objects:** Immutable, self-validating (VesselTypeId, OperationalConstraints)
- **Entities:** Identity-based (VesselType extends Entity<VesselTypeId>)
- **Repository Pattern:** Abstracts data access
- **Unit of Work:** Manages transactions

### Business Rules (Acceptance Criteria)

1. **Vessel Type Attributes**
   - Name: required, not empty, unique across system
   - Description: optional
   - Capacity (TEU): required, must be > 0
   - Operational Constraints: required

2. **Operational Constraints**
   - MaxRows: maximum number of rows, must be > 0
   - MaxBays: maximum number of bays, must be > 0
   - MaxTiers: maximum number of tiers, must be > 0
   - All constraints validated on creation and update

3. **Relationships**
   - One-to-many with Vessels (vessel records reference vessel type)
   - Many-to-many with Docks (operational assignment)

4. **Lifecycle Management**
   - Hard delete only (no soft delete)
   - Delete removes vessel type permanently
   - Referenced by vessel records

5. **Search and Filter**
   - By name (partial match, case-insensitive)
   - By description (partial match, case-insensitive)
   - Multiple filters can be combined (AND logic)

---

## API Endpoints

```
GET    /api/vesseltypes              - Get all vessel types or search
GET    /api/vesseltypes/{id}         - Get vessel type by ID
POST   /api/vesseltypes              - Create new vessel type
PUT    /api/vesseltypes/{id}         - Update existing vessel type
DELETE /api/vesseltypes/{id}/hard    - Delete vessel type (hard delete)
```

---

## Related Documentation

- **Domain Model:** See `Docs/domain_model/`
- **Glossary:** See `Docs/glossary.md`
- **Related US:** 
  - US 2.2.2 - Vessel Record Management (uses VesselType)
  - Dock Management (many-to-many relationship)

---

## Technology Stack

- **Backend:** ASP.NET Core (.NET Core)
- **ORM:** Entity Framework Core
- **Database:** SQL Server (192.168.1.66:1433)
- **Architecture:** Onion Architecture + DDD
- **API Style:** RESTful
- **Documentation:** PlantUML diagrams

---

## Viewing Diagrams

All diagrams are in PlantUML format (`.puml` files). To view them:

1. **VS Code:** Install "PlantUML" extension
2. **IntelliJ:** Built-in PlantUML support
3. **Online:** Use [PlantUML Online Editor](http://www.plantuml.com/plantuml/)
4. **Command Line:** Install PlantUML and generate PNG/SVG

---

## Key Differences from US 2.2.12 (Resources)

| Feature | **VesselTypes (2.2.1)** | **Resources (2.2.12)** |
|---------|-------------------------|------------------------|
| **Deletion** | Hard delete | Soft delete (deactivate) |
| **Identity** | GUID (VesselTypeId) | String code (ResourceCode) |
| **Status** | No status field | Active/Inactive/Maintenance |
| **Uniqueness** | Name (string) | Code (alphanumeric, UPPERCASE) |
| **Constraints** | OperationalConstraints (rows/bays/tiers) | ResourceCapacity (varies by type) |
| **Search** | In-memory after loading all | Repository-level search |

---

## Maintenance Notes

- All diagrams reflect the current implementation
- Updates should maintain consistency across all levels
- Follow the same structure for other user stories
- Keep business rules synchronized with code

---

**Last Updated:** October 24, 2025  
**Author:** Architecture Team  
**Version:** 1.0
