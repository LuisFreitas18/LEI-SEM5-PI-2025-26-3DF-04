# US 2.2.1 - Vessel Type Management Documentation# US 2.2.1 - Vessel Type Management Documentation



## 📋 User Story## User Story

**As a Port Manager, I want to define and manage vessel types (create, update, delete), so that vessels can be properly classified and validated during registration.****As a Port Authority Officer, I want to create and update vessel types, so that vessels can be classified consistently and their operational constraints are properly defined.**



## 🎯 Overview## Overview

This documentation follows the **C4 Model** combined with the **4+1 Architectural View Model** according to the structure defined in the Excel guidelines.This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.



------



## 📁 Documentation Structure (Excel-Based)## Documentation Structure



### Level 1 - Contexto (System Context)### Level 1 - Context Level (System Context)

High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### 🧩 Vista Lógica: Componentes

- **`Level1/LogicalView/US221-Components.puml`**#### Process View

  - High-level system components- **`US221.puml`** - System Sequence Diagram showing main use cases:

  - Port Manager interaction with Vessel Type Management  - Create Vessel Type

  - Database connection  - Update Vessel Type

  - Delete Vessel Type (hard delete)

#### 🔄 Vista Processos: SSD (System Sequence Diagram)  - Search Vessel Types

- **`Level1/ProcessView/US221.puml`**

  - Create Vessel Type**Purpose:** Provides stakeholders with a simple overview of system functionality.

  - Update Vessel Type

  - Delete Vessel Type---

  - Search Vessel Types

### Level 2 - Container Level (System Decomposition)

#### 📝 Casos de Uso (Use Cases)Detailed view of system containers and their interactions.

- **`Level1/UseCases/US221-UseCases.puml`**

  - UC1: Create Vessel Type#### Process View

  - UC2: Update Vessel Type- **`US221.puml`** - Detailed sequence diagram showing:

  - UC3: Delete Vessel Type  - HTTP API calls (GET, POST, PUT, DELETE)

  - UC4: Search Vessel Types  - Database operations (SELECT, INSERT, UPDATE, DELETE)

  - UC5: View Vessel Type Details  - Error handling flows (validation, not found, conflicts)

  - Name uniqueness validation

#### ❌ Vista de Implementação: **NÃO EXISTE**  - Constraint validation

#### ❌ Vista Física: **NÃO EXISTE**

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

---

### Level 2 - Containers (System Decomposition)

### Level 3 - Component Level (Architecture Views)

#### 🧩 Vista Lógica: Componentes

- **`Level2/LogicalView/US2.2.1-Components.puml`**#### Logical View - `US2.2.1-VesselTypeComponents.puml`

  - Web UI (Browser/Client)Component diagram showing the **Onion Architecture** layers:

  - Vessel Type API (REST Controller)- **Domain Layer (Core):** VesselType aggregate, OperationalConstraints value object

  - Vessel Type Management (Business Logic)- **Application Layer:** VesselTypeService orchestrating use cases

  - Data Access (Repository)- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces

  - Database (SQL Server)- **Infrastructure Layer:** EF Core, Database context, concrete repositories



#### 🔄 Vista Processos: Diagrama de Sequência**Purpose:** Illustrates the dependency inversion and separation of concerns.

- **`Level2/ProcessView/US221.puml`**

  - HTTP API calls (GET, POST, PUT, DELETE)#### Physical View - `US2.2.1-PhysicalView.puml`

  - Database operations (SELECT, INSERT, UPDATE, DELETE)Deployment diagram showing:

  - Error handling flows- Client workstation (Browser, HTTP Client)

  - Transaction boundaries- Application server (Kestrel, ASP.NET Core Runtime)

- Database server (SQL Server at 192.168.1.66:1433)

#### 📦 Vista de Implementação: Pacotes- Communication protocols and ports

- **`Level2/ImplementationView/US2.2.1-Packages.puml`**

  - PortManagement.Controllers**Purpose:** Assists DevOps with deployment and infrastructure setup.

  - PortManagement.Domain

  - PortManagement.Infrastructure---

  - External Frameworks (ASP.NET Core, EF Core)

### Level 4 - Code Level (Implementation Details)

#### ❌ Vista Física: **NÃO EXISTE**

#### Code View - `VesselTypeAggregate.puml`

---Detailed class diagram showing:

- **VesselType Aggregate Root** with all methods and properties

### Level 3 - Componentes (Component Level)- **Value Objects:** VesselTypeId, OperationalConstraints

- **Related Aggregates:** Vessel (one-to-many), Dock (many-to-many)

#### 🧩 Vista Lógica: Componentes- **DTOs:** CreatingVesselTypeDto, VesselTypeDto

- **`Level3/LogicalView/US2.2.1-VesselTypeComponents.puml`**- **Relationships:** Inheritance, composition, associations

  - Onion Architecture layers (vertical layout)

  - Domain Layer (Core): VesselType aggregate, Value Objects**Purpose:** Complete reference for developers implementing or maintaining the code.

  - Application Layer: VesselTypeService

  - Interface Adapters: Controllers, DTOs, Repository interfaces#### Process View (Detailed Sequences)

  - Infrastructure Layer: EF Core, DbContext, Repositories

1. **`US2.2.1-CreateVesselType.puml`** - POST /api/vesseltypes

#### 🔄 Vista Processos: Diagrama de Sequência   - Name uniqueness validation

- **`Level3/ProcessView/US2.2.1-VesselTypeSequence.puml`**   - OperationalConstraints creation and validation

  - Complete vessel type lifecycle   - Capacity validation (> 0)

  - Creation with validations   - Constraint values validation (MaxRows, MaxBays, MaxTiers > 0)

  - Updates with name uniqueness check   - Aggregate creation with business rules

  - Deletion with constraint checks   - Transaction commit

  - Search operations

2. **`US2.2.1-UpdateVesselType.puml`** - PUT /api/vesseltypes/{id}

#### 📦 Vista de Implementação: Pacotes de Classes   - Retrieve existing vessel type

- **`Level3/ImplementationView/US2.2.1-ImplementationView.puml`**   - Name change validation (uniqueness except current ID)

  - Detailed package structure with subpackages   - Individual Change methods for each property

  - Class organization across layers   - Constraint revalidation

  - Framework dependencies   - Transaction management

  - DDD building blocks

3. **`US2.2.1-GetSearchVesselTypes.puml`** - GET /api/vesseltypes

#### 🖥️ Vista Física: **EXISTE**   - Get all vessel types

- **`Level3/PhysicalView/US2.2.1-PhysicalView.puml`**   - Get vessel type by ID

  - Deployment architecture overview   - Search by name and/or description (case-insensitive, partial match)

  - Client, Application Server, Database Server   - In-memory filtering after loading all records

  - Network configuration

**Purpose:** Detailed implementation guidance for each API endpoint.

---

---

### Level 4 - Código (Code Level)

## Architecture Principles

#### 🧩 Vista Lógica: Componentes

- **`Level4/LogicalView/US2.2.1-Components.puml`**### Onion Architecture (Clean Architecture)

  - Domain Layer components (VesselType, Value Objects, Service, Repository interface)- **Domain at the center:** Pure business logic, no dependencies

  - Infrastructure Layer components (Repository implementation, DbContext)- **Application layer:** Use case orchestration

  - Presentation Layer components (Controller)- **Infrastructure at the edges:** Database, external services

  - Component relationships and dependencies- **Dependency inversion:** All dependencies point inward



#### 🔄 Vista Processos: Diagrama de Sequência### Domain-Driven Design (DDD)

- **`Level4/ProcessView/US2.2.1-CreateVesselType.puml`** - POST /api/vesseltypes- **Aggregate Root:** VesselType controls consistency boundaries

- **`Level4/ProcessView/US2.2.1-UpdateVesselType.puml`** - PUT /api/vesseltypes/{id}- **Value Objects:** Immutable, self-validating (VesselTypeId, OperationalConstraints)

- **`Level4/ProcessView/US2.2.1-GetSearchVesselTypes.puml`** - GET /api/vesseltypes- **Entities:** Identity-based (VesselType extends Entity<VesselTypeId>)

- **Repository Pattern:** Abstracts data access

#### 📦 Vista de Implementação: Class Diagram- **Unit of Work:** Manages transactions

- **`Level4/ImplementationView/US2.2.1-ClassStructure.puml`**

  - Complete class structure organized by packages### Business Rules (Acceptance Criteria)

  - Controllers, Services, Repositories, Entities, Value Objects

  - All dependencies and implementations1. **Vessel Type Attributes**

- **`Level4/CodeView/VesselTypeAggregate.puml`** (Alternative - more detailed)   - Name: required, not empty, unique across system

  - Extremely detailed class diagram with all methods and properties   - Description: optional

   - Capacity (TEU): required, must be > 0

#### 🖥️ Vista Física: **EXISTE**   - Operational Constraints: required

- **`Level4/PhysicalView/US2.2.1-PhysicalView.puml`**

  - Detailed deployment architecture2. **Operational Constraints**

  - Component-level deployment details   - MaxRows: maximum number of rows, must be > 0

  - Database schema details   - MaxBays: maximum number of bays, must be > 0

   - MaxTiers: maximum number of tiers, must be > 0

---   - All constraints validated on creation and update



## 📝 Diagram Summary by Level3. **Relationships**

   - One-to-many with Vessels (vessel records reference vessel type)

| Level | Vista Lógica | Vista Processos | Vista Implementação | Vista Física | Use Cases |   - Many-to-many with Docks (operational assignment)

|-------|-------------|----------------|-------------------|--------------|-----------|

| **1 - Contexto** | ✅ Componentes | ✅ SSD | ❌ | ❌ | ✅ 5 UC |4. **Lifecycle Management**

| **2 - Containers** | ✅ Componentes | ✅ Sequência | ✅ Pacotes | ❌ | - |   - Hard delete only (no soft delete)

| **3 - Componentes** | ✅ Componentes | ✅ Sequência | ✅ Pacotes Classes | ✅ Deployment | - |   - Delete removes vessel type permanently

| **4 - Código** | ✅ Componentes | ✅ Sequência (3x) | ✅ Class Diagram | ✅ Deploy Details | - |   - Referenced by vessel records



**Total de Diagramas:** 16 PlantUML files5. **Search and Filter**

   - By name (partial match, case-insensitive)

---   - By description (partial match, case-insensitive)

   - Multiple filters can be combined (AND logic)

## 🏗️ Architecture Principles

---

### Onion Architecture (Clean Architecture)

- **Domain Layer:** Core business logic, no external dependencies## API Endpoints

- **Application Layer:** Use case orchestration, service layer

- **Infrastructure Layer:** Database, external services, frameworks```

- **Presentation Layer:** Controllers, HTTP endpoints, DTOsGET    /api/vesseltypes              - Get all vessel types or search

GET    /api/vesseltypes/{id}         - Get vessel type by ID

### Domain-Driven Design (DDD)POST   /api/vesseltypes              - Create new vessel type

- **Aggregate Root:** VesselType entity with identity (VesselTypeId - GUID)PUT    /api/vesseltypes/{id}         - Update existing vessel type

- **Value Objects:** Immutable objects (OperationalConstraints)DELETE /api/vesseltypes/{id}/hard    - Delete vessel type (hard delete)

- **Repository Pattern:** Abstraction for data access (IVesselTypeRepository)```

- **Unit of Work:** Transaction management across repositories

---

### Dependency Inversion Principle

- Domain layer defines interfaces (IVesselTypeRepository, IAggregateRoot)## Related Documentation

- Infrastructure layer implements interfaces

- Application layer depends on domain abstractions, not concrete implementations- **Domain Model:** See `Docs/domain_model/`

- **Glossary:** See `Docs/glossary.md`

---- **Related US:** 

  - US 2.2.2 - Vessel Record Management (uses VesselType)

## 📊 Business Rules  - Dock Management (many-to-many relationship)



### Vessel Type Name---

- **Unique** across the system

- **Required** field## Technology Stack

- **Case-sensitive** validation

- Used for vessel classification- **Backend:** ASP.NET Core (.NET Core)

- **ORM:** Entity Framework Core

### Operational Constraints- **Database:** SQL Server (192.168.1.66:1433)

- **MinDraft** ≤ **MaxDraft** (minimum and maximum draft in meters)- **Architecture:** Onion Architecture + DDD

- **MinLength** ≤ **MaxLength** (minimum and maximum length in meters)- **API Style:** RESTful

- **MinBeam** ≤ **MaxBeam** (minimum and maximum beam width in meters)- **Documentation:** PlantUML diagrams

- All values must be **positive numbers**

- Constraints define the operational limits for vessels of this type---



### Deletion Rules## Viewing Diagrams

- **Cascade check:** Cannot delete vessel type if vessels exist with this type

- **Soft delete:** Recommended but currently hard deleteAll diagrams are in PlantUML format (`.puml` files). To view them:

- **Referential integrity:** Enforced at database level

1. **VS Code:** Install "PlantUML" extension

---2. **IntelliJ:** Built-in PlantUML support

3. **Online:** Use [PlantUML Online Editor](http://www.plantuml.com/plantuml/)

## 🌐 API Endpoints4. **Command Line:** Install PlantUML and generate PNG/SVG



### Create Vessel Type---

```http

POST /api/vesseltypes## Key Differences from US 2.2.12 (Resources)

Content-Type: application/json

| Feature | **VesselTypes (2.2.1)** | **Resources (2.2.12)** |

{|---------|-------------------------|------------------------|

  "name": "Container Vessel - Large",| **Deletion** | Hard delete | Soft delete (deactivate) |

  "minDraft": 8.0,| **Identity** | GUID (VesselTypeId) | String code (ResourceCode) |

  "maxDraft": 15.0,| **Status** | No status field | Active/Inactive/Maintenance |

  "minLength": 200.0,| **Uniqueness** | Name (string) | Code (alphanumeric, UPPERCASE) |

  "maxLength": 400.0,| **Constraints** | OperationalConstraints (rows/bays/tiers) | ResourceCapacity (varies by type) |

  "minBeam": 30.0,| **Search** | In-memory after loading all | Repository-level search |

  "maxBeam": 60.0

}---

```

## Maintenance Notes

### Update Vessel Type

```http- All diagrams reflect the current implementation

PUT /api/vesseltypes/{id}- Updates should maintain consistency across all levels

Content-Type: application/json- Follow the same structure for other user stories

- Keep business rules synchronized with code

{

  "name": "Container Vessel - Large (Updated)",---

  "minDraft": 9.0,

  "maxDraft": 16.0,**Last Updated:** October 24, 2025  

  "minLength": 220.0,**Author:** Architecture Team  

  "maxLength": 420.0,**Version:** 1.0

  "minBeam": 32.0,
  "maxBeam": 62.0
}
```

### Delete Vessel Type
```http
DELETE /api/vesseltypes/{id}
```

### Get All Vessel Types
```http
GET /api/vesseltypes
```

### Get Vessel Type by ID
```http
GET /api/vesseltypes/{id}
```

### Search Vessel Types
```http
GET /api/vesseltypes?name=Container
```

---

## 🛠️ Technology Stack

- **Framework:** ASP.NET Core 5.0+
- **ORM:** Entity Framework Core
- **Database:** SQL Server (192.168.1.66:1433)
- **Architecture:** Onion Architecture + DDD
- **API Style:** RESTful
- **Frontend FrameWork:** React
- **Documentation:** PlantUML (C4 + 4+1 Views)

---

## 📂 File Structure

```
US2.2.1_VesselTypeManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US221-Components.puml
│   ├── ProcessView/
│   │   └── US221.puml (SSD)
│   └── UseCases/
│       └── US221-UseCases.puml
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.1-Components.puml
│   ├── ProcessView/
│   │   └── US221.puml (Sequence)
│   └── ImplementationView/
│       └── US2.2.1-Packages.puml
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.1-VesselTypeComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.1-VesselTypeSequence.puml
│   ├── ImplementationView/
│   │   └── US2.2.1-ImplementationView.puml
│   └── PhysicalView/
│       └── US2.2.1-PhysicalView.puml
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.1-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.1-CreateVesselType.puml
│   │   ├── US2.2.1-UpdateVesselType.puml
│   │   └── US2.2.1-GetSearchVesselTypes.puml
│   ├── ImplementationView/
│   │   └── US2.2.1-ClassStructure.puml
│   ├── CodeView/
│   │   └── VesselTypeAggregate.puml
│   └── PhysicalView/
│       └── US2.2.1-PhysicalView.puml
│
└── README.md
```

---

## 🎓 Documentation Purpose by Audience

| Audience | Recommended Levels | Focus |
|----------|-------------------|-------|
| **Business Stakeholders** | Level 1 | Use cases and business value |
| **Solution Architects** | Levels 1-3 | System structure and deployment |
| **Software Architects** | Levels 2-3 | Components and architectural patterns |
| **Developers** | Levels 3-4 | Implementation details and code |
| **DevOps Engineers** | Levels 3-4 (Physical Views) | Deployment and infrastructure |
| **QA Engineers** | Levels 1-2 (Process Views) | Test scenarios and flows |

---

## ✅ Compliance

This documentation follows:
- ✅ **C4 Model** (Context, Containers, Components, Code)
- ✅ **4+1 Architectural Views** (Logical, Process, Implementation, Physical, +Scenarios)
- ✅ **Onion Architecture** principles
- ✅ **Domain-Driven Design** patterns
- ✅ **SOLID** principles
- ✅ **Excel Guidelines** - Complete structure as specified

---

## 🔄 Key Differences from US 2.2.12 (Resource Management)

| Aspect | US 2.2.12 (Resources) | US 2.2.1 (Vessel Types) |
|--------|----------------------|------------------------|
| **Aggregate Identity** | ResourceCode (string, normalized) | VesselTypeId (GUID) |
| **Value Objects** | 5 VOs (Code, Description, Type, Capacity, SetupTime) | 2 VOs (VesselTypeId, OperationalConstraints) |
| **Status Management** | Active/Inactive/Maintenance | No status (simple entity) |
| **Deletion** | Soft delete (Deactivate) | Hard delete |
| **Complexity** | High (equipment types, capacity rules) | Medium (constraint validations) |
| **Relationships** | Many (Docks, Qualifications, Visits) | One (Vessels) |
| **Search Filters** | code, description, kind, status | name only |

---

**Last Updated:** November 23, 2025  
**Version:** 2.0 (Excel-compliant structure with Physical Views)
