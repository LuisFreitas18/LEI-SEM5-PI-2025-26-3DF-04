# US 2.2.12 - Resource Management Documentation

## 📋 User Story
**As a Logistics Operator, I want to register and manage physical resources (create, update, deactivate), so that they can be accurately considered during planning and scheduling operations.**

## 🎯 Overview
This documentation follows the **C4 Model** for architecture visualization combined with the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.

---

## 📁 Documentation Structure

### Level 1 - Context Level (System Context)
High-level system interactions showing the Logistics Operator interacting with the Port Management System.

#### 🔄 Process View
- **`Level1/ProcessView/US2212.puml`** - System Sequence Diagram showing:
  - Create Resource
  - Update Resource
  - Deactivate/Reactivate Resource
  - Search Resources

**Purpose:** Provides stakeholders with a simple overview of system functionality.

---

### Level 2 - Container Level (System Decomposition)

#### 🧩 Logical View - `Level2/LogicalView/US2.2.12-Components.puml`
High-level component diagram showing:
- **Web UI** (Browser/Client)
- **Resource API** (REST Controller)
- **Resource Management** (Business Logic)
- **Data Access** (Repository)
- **Database** (SQL Server)

**Purpose:** Shows main system containers and their interactions at a high level.

#### 📦 Implementation View - `Level2/ImplementationView/US2.2.12-Packages.puml`
Package structure overview showing:
- **PortManagement.Controllers** - Presentation layer
- **PortManagement.Domain** - Business logic (Services, Aggregates, Value Objects, DTOs, Interfaces)
- **PortManagement.Infrastructure** - Data access (Repositories, DbContext, UnitOfWork)
- **External Frameworks** - ASP.NET Core MVC, Entity Framework Core

**Purpose:** High-level package organization and main dependencies.

#### 🔄 Process View - `Level2/ProcessView/US2212.puml`
Detailed sequence diagram showing:
- HTTP API calls (GET, POST, PUT, PATCH)
- Database operations (SELECT, INSERT, UPDATE)
- Error handling flows (validation, not found, conflicts)
- Transaction boundaries

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

### Level 3 - Component Level (Architectural Detail)

#### 🧩 Logical View - `Level3/LogicalView/US2.2.12-ResourceComponents.puml`
Component diagram showing the **Onion Architecture** layers (vertical layout):
- **Domain Layer (Core):** Resource aggregate, value objects, business rules
- **Application Layer:** ResourceService orchestrating use cases
- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces
- **Infrastructure Layer:** EF Core, Database context, concrete repositories

**Purpose:** Illustrates the dependency inversion and separation of concerns.

#### 📦 Implementation View - `Level3/ImplementationView/US2.2.12-ImplementationView.puml`
Detailed package diagram showing:
- Package structure with all subpackages
- Class organization across architectural layers
- Framework dependencies (ASP.NET Core, Entity Framework)
- DDD building blocks (Aggregate Root, Value Objects, Entities, Repositories)

**Purpose:** Guides developers on detailed code organization and module dependencies.

#### 🖥️ Physical View - `Level3/PhysicalView/US2.2.12-PhysicalView.puml`
Deployment diagram showing:
- **Client Workstation:** Browser, HTTP Client
- **Application Server:** IIS/Kestrel, ASP.NET Core Runtime
- **Database Server:** SQL Server (192.168.1.66:1433)
- **External Systems:** Planning, Scheduling
- Communication protocols and network ports

**Purpose:** Assists DevOps with deployment and infrastructure setup.

#### 🔄 Process View - `Level3/ProcessView/US2.2.12-ResourceSequence.puml`
General sequence diagram covering the complete resource lifecycle:
- Creation with validations
- Updates with property changes
- Deactivation preserving audit trail
- Reactivation restoring availability
- Search operations

**Purpose:** Shows the flow of operations through architectural layers and state transitions.

---

### Level 4 - Code Level (Implementation Details)

#### 💻 Code View - `Level4/CodeView/ResourceAggregate.puml`
Detailed class diagram showing:
- **Resource Aggregate Root** with all methods and properties
- **Value Objects:** ResourceCode, ResourceDescription, ResourceType, ResourceCapacity, SetupTime
- **Enumerations:** ResourceStatus, MovableResourceType, StaticResourceType
- **Related Aggregates:** Dock, Qualification, VesselVisit
- **DTOs:** CreatingResourceDto, ResourceDto
- **Base Classes:** Entity<T>, IAggregateRoot, IValueObject
- All relationships: Inheritance, composition, associations

**Purpose:** Complete class-level reference for developers implementing or maintaining the domain model.

#### 📦 Implementation View - `Level4/ImplementationView/US2.2.12-ClassStructure.puml`
Complete class structure diagram organized by packages:
- **Controllers package:** ResourcesController with HTTP endpoint methods
- **Domain.Resources package:** 
  - Services (IResourceService, ResourceService)
  - Aggregate (Resource)
  - Value Objects (ResourceCode, ResourceDescription, ResourceType, ResourceCapacity, SetupTime)
  - DTOs (CreatingResourceDto, ResourceDto)
  - Enums (ResourceStatus, MovableResourceType, StaticResourceType)
  - Repository interfaces (IResourceRepository)
- **Infrastructure packages:** 
  - ResourceRepository implementation
  - ResourceEntityTypeConfiguration
  - PortManagementDbContext
  - UnitOfWork
- **Base infrastructure:** Entity<T>, IAggregateRoot, IValueObject
- All dependencies and interface implementations

**Purpose:** Detailed view of code organization, class dependencies, and implementation structure at package level.

#### 🔄 Process View (Detailed Sequences)

1. **`Level4/ProcessView/US2.2.12-CreateResource.puml`** - POST /api/resources
   - Code uniqueness validation
   - Qualification and Dock existence checks
   - Value object creation and validation
   - Resource aggregate instantiation
   - Persistence and transaction commit

2. **`Level4/ProcessView/US2.2.12-UpdateResource.puml`** - PUT /api/resources/{id}
   - Resource retrieval by ID
   - Existing resource validation
   - Property updates (description, capacity, setup time)
   - Dock assignment updates
   - Persistence and transaction commit

3. **`Level4/ProcessView/US2.2.12-DeactivateResource.puml`** - PATCH /api/resources/{id}/deactivate
   - Resource retrieval by ID
   - Status transition to Inactive
   - Audit trail preservation
   - Transaction commit

4. **`Level4/ProcessView/US2.2.12-GetResources.puml`** - GET /api/resources
   - Get all resources
   - Get resource by ID
   - Search with filters (code, type, status)
   - DTO mapping and response

**Purpose:** Shows exact method calls, parameters, and return values for each operation.

---

## 🏗️ Architecture Principles

### Onion Architecture (Clean Architecture)
- **Domain Layer:** Core business logic, no external dependencies
- **Application Layer:** Use case orchestration, service layer
- **Infrastructure Layer:** Database, external services, frameworks
- **Presentation Layer:** Controllers, HTTP endpoints, DTOs

### Domain-Driven Design (DDD)
- **Aggregate Root:** Resource entity with identity (ResourceCode)
- **Value Objects:** Immutable objects (ResourceDescription, ResourceType, ResourceCapacity, SetupTime)
- **Repository Pattern:** Abstraction for data access (IResourceRepository)
- **Unit of Work:** Transaction management across repositories

### Dependency Inversion Principle
- Domain layer defines interfaces (IResourceRepository, IAggregateRoot)
- Infrastructure layer implements interfaces
- Application layer depends on domain abstractions, not concrete implementations

---

## 📊 Business Rules

### Resource Code
- **Unique** across the system
- **Alphanumeric** with allowed special characters: `_`, `-`
- **Maximum length:** 20 characters
- **Normalized** to UPPERCASE
- **Immutable** after creation (identity)

### Resource Types
- **Static Resources:** STS Crane, RTG Crane, RMG Crane, Fixed Crane
  - Require: `CraneContainersPerHour > 0`
- **Movable Resources:** Truck, Mobile Crane, Forklift, Reach Stacker
  - Cranes require: `CraneContainersPerHour > 0`
  - Trucks require: `TruckContainersPerTrip > 0` AND `TruckAverageSpeedPerHour > 0`

### Resource Status
- **Active:** Available for operations
- **Inactive:** Deactivated but preserved in database
- **Maintenance:** Under maintenance, not available

### Deactivation
- **Soft delete:** Resources are never physically deleted
- **Audit trail:** All changes preserved in database
- **Reactivation:** Inactive resources can be reactivated

---

## 🌐 API Endpoints

### Create Resource
```http
POST /api/resources
Content-Type: application/json

{
  "code": "CRANE-001",
  "description": "Mobile Crane - Port Area A",
  "isMovable": true,
  "movableType": "MobileCrane",
  "craneContainersPerHour": 25.0,
  "setupTimeSeconds": 300,
  "assignedDockIds": ["DOCK-01"],
  "requiredQualificationCodes": ["CRANE-OP"]
}
```

### Update Resource
```http
PUT /api/resources/CRANE-001
Content-Type: application/json

{
  "description": "Mobile Crane - Updated Description",
  "craneContainersPerHour": 30.0,
  "setupTimeSeconds": 240,
  "assignedDockIds": ["DOCK-01", "DOCK-02"]
}
```

### Deactivate Resource
```http
PATCH /api/resources/CRANE-001/deactivate
```

### Get All Resources
```http
GET /api/resources
```

### Get Resource by ID
```http
GET /api/resources/CRANE-001
```

### Search Resources
```http
GET /api/resources?code=CRANE&type=MobileCrane&status=Active
```

---

## 🛠️ Technology Stack

- **Framework:** ASP.NET Core 5.0+
- **ORM:** Entity Framework Core
- **Database:** SQL Server (192.168.1.66:1433)
- **Architecture:** Onion Architecture + DDD
- **API Style:** RESTful
- **Documentation:** PlantUML (C4 + 4+1 Views)

---

## 📝 Diagram Legend

### C4 Model Levels
- **Level 1 (Context):** System boundaries and external actors
- **Level 2 (Container):** High-level technical building blocks
- **Level 3 (Component):** Components within containers
- **Level 4 (Code):** Detailed class structure

### 4+1 Views
- **Logical View:** Functional requirements - what the system does
- **Process View:** Dynamic behavior - how it does it
- **Implementation View:** Code organization - packages and modules
- **Physical View:** Deployment - servers and infrastructure
- **Scenarios (+1):** Use cases tying everything together

---

## 🎓 Documentation Purpose by Audience

| Audience | Recommended Levels | Focus |
|----------|-------------------|-------|
| **Business Stakeholders** | Level 1 | Use cases and business value |
| **Solution Architects** | Levels 1-3 | System structure and deployment |
| **Software Architects** | Levels 2-3 | Components and architectural patterns |
| **Developers** | Levels 3-4 | Implementation details and code |
| **DevOps Engineers** | Level 3 (Physical View) | Deployment and infrastructure |
| **QA Engineers** | Levels 1-2 (Process Views) | Test scenarios and flows |

---

## ✅ Compliance

This documentation follows:
- ✅ **C4 Model** (Context, Containers, Components, Code)
- ✅ **4+1 Architectural Views** (Logical, Process, Implementation, Physical, +Scenarios)
- ✅ **Onion Architecture** principles
- ✅ **Domain-Driven Design** patterns
- ✅ **SOLID** principles
- ✅ Professor's Excel guidelines for US 2.2.12

---

**Last Updated:** October 24, 2025  
**Version:** 2.0 (Complete structure with all views)
