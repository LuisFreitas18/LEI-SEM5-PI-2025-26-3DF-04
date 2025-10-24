# US 2.2.12 - Resource Management Documentation

## User Story
**As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.**

## Overview
This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.

---

## Documentation Structure

### Level 1 - Context Level (System Context)
High-level system interactions showing the Logistics Operator interacting with the Port Management System.

#### Process View
- **`US2212.puml`** - System Sequence Diagram showing main use cases:
  - Create Resource
  - Update Resource
  - Deactivate/Reactivate Resource
  - Search Resources

**Purpose:** Provides stakeholders with a simple overview of system functionality.

---

### Level 2 - Container Level (System Decomposition)
Detailed view of system containers and their interactions with external systems.

#### Process View
- **`US2212.puml`** - Detailed sequence diagram showing:
  - HTTP API calls (GET, POST, PUT, PATCH)
  - Database operations (SELECT, INSERT, UPDATE)
  - Error handling flows (validation, not found, conflicts)
  - Transaction boundaries

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

### Level 3 - Component Level (Architecture Views)

#### Logical View - `US2.2.12-ResourceComponents.puml`
Component diagram showing the **Onion Architecture** layers:
- **Domain Layer (Core):** Resource aggregate, value objects, business rules
- **Application Layer:** ResourceService orchestrating use cases
- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces
- **Infrastructure Layer:** EF Core, Database context, concrete repositories

**Purpose:** Illustrates the dependency inversion and separation of concerns.

#### Implementation View - `US2.2.12-ImplementationView.puml`
Package diagram showing:
- Package structure and dependencies
- Class organization across layers
- Framework dependencies (ASP.NET Core, Entity Framework)
- DDD building blocks (Aggregate Root, Value Objects, Entities)

**Purpose:** Guides developers on code organization and dependencies.

#### Physical View - `US2.2.12-PhysicalView.puml`
Deployment diagram showing:
- Client workstation (Browser, HTTP Client)
- Application server (IIS/Kestrel, ASP.NET Core Runtime)
- Database server (SQL Server)
- External systems (Planning, Scheduling)
- Communication protocols and ports

**Purpose:** Assists DevOps with deployment and infrastructure setup.

#### Process View - `US2.2.12-ResourceSequence.puml`
General sequence diagram covering the complete resource lifecycle:
- Creation with validations
- Updates with property changes
- Deactivation preserving audit trail
- Reactivation restoring availability
- Search operations

**Purpose:** Shows the flow of operations and state transitions.

---

### Level 4 - Code Level (Implementation Details)

#### Code View - `ResourceAggregate.puml`
Detailed class diagram showing:
- **Resource Aggregate Root** with all methods and properties
- **Value Objects:** ResourceCode, ResourceDescription, ResourceType, ResourceCapacity, SetupTime
- **Enumerations:** ResourceStatus, MovableResourceType, StaticResourceType
- **Related Aggregates:** Dock, Qualification, VesselVisit
- **DTOs:** CreatingResourceDto, ResourceDto
- **Relationships:** Inheritance, composition, associations

**Purpose:** Complete reference for developers implementing or maintaining the code.

#### Process View (Detailed Sequences)

1. **`US2.2.12-CreateResource.puml`** - POST /api/resources
   - Code uniqueness validation
   - Qualification and Dock existence checks
   - Value object creation and validation
   - Capacity validation by resource type
   - Aggregate creation with business rules
   - Dock and Qualification assignments
   - Transaction commit

2. **`US2.2.12-UpdateResource.puml`** - PUT /api/resources/{code}
   - Retrieve existing resource
   - Code change validation
   - External reference validation
   - Property updates via aggregate methods
   - Complete replacement of docks and qualifications
   - Transaction management

3. **`US2.2.12-DeactivateResource.puml`** - PATCH operations
   - Deactivate: Sets status to Inactive, preserves all data
   - Activate: Restores status to Active
   - SetMaintenance: Marks resource under maintenance
   - Status transition rules enforcement

4. **`US2.2.12-GetResources.puml`** - GET /api/resources
   - Get all resources
   - Get resource by code
   - Search by code or description
   - Additional repository query methods

**Purpose:** Detailed implementation guidance for each API endpoint.

---

## Architecture Principles

### Onion Architecture (Clean Architecture)
- **Domain at the center:** Pure business logic, no dependencies
- **Application layer:** Use case orchestration
- **Infrastructure at the edges:** Database, external services
- **Dependency inversion:** All dependencies point inward

### Domain-Driven Design (DDD)
- **Aggregate Root:** Resource controls consistency boundaries
- **Value Objects:** Immutable, self-validating (ResourceCode, ResourceDescription, etc.)
- **Entities:** Identity-based (Resource extends Entity<ResourceCode>)
- **Repository Pattern:** Abstracts data access
- **Unit of Work:** Manages transactions

### Business Rules (Acceptance Criteria)

1. **Resource Identification**
   - Unique alphanumeric code (+ underscore, hyphen)
   - Maximum 20 characters
   - Normalized to UPPERCASE
   - Descriptive name required

2. **Resource Types**
   - Static: STS Crane, RTG Crane, RMG Crane, Fixed Crane
   - Movable: Truck, Mobile Crane, Forklift, Reach Stacker

3. **Operational Capacity**
   - Cranes: containers per hour
   - Trucks: containers per trip + average speed per hour
   - Validated based on resource type

4. **Additional Properties**
   - Status: Active, Inactive, Maintenance
   - Setup time in seconds (formatted as HH:MM:SS)
   - Required qualifications (many-to-many)
   - Assigned docks (many-to-many)

5. **Lifecycle Management**
   - Deactivation preserves data (soft delete)
   - Audit trail maintained
   - Historical planning data preserved
   - Reactivation restores availability

6. **Search and Filter**
   - By code (partial match)
   - By description (partial match)
   - By resource type
   - By status

---

## API Endpoints

```
GET    /api/resources              - Get all resources or search
GET    /api/resources/{code}       - Get resource by code
POST   /api/resources              - Create new resource
PUT    /api/resources/{code}       - Update existing resource
PATCH  /api/resources/{code}/deactivate  - Deactivate resource
PATCH  /api/resources/{code}/activate    - Activate resource
```

---

## Related Documentation

- **Domain Model:** See `Docs/domain_model/`
- **Glossary:** See `Docs/glossary.md`
- **Related US:** 
  - US 2.2.13 - Qualification Management
  - Vessel Visit Management
  - Dock Management

---

## Technology Stack

- **Backend:** ASP.NET Core 8.0
- **ORM:** Entity Framework Core
- **Database:** SQL Server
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

## Maintenance Notes

- All diagrams reflect the current implementation
- Updates should maintain consistency across all levels
- Follow the same structure for other user stories
- Keep business rules synchronized with code

---

**Last Updated:** October 23, 2025  
**Author:** Architecture Team  
**Version:** 1.0
