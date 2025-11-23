# US 2.2.2 - Vessel Management Documentation

## 📋 User Story

**As a Port Authority Officer, I want to register and update vessel records, so that valid vessels can be referenced in visit notifications and properly classified by vessel type.**

## 🎯 Overview

This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.

---

## 📁 Documentation Structure

### Level 1 - Context Level (System Context)

High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### Process View

- **`US2.2.2.puml`** - System Sequence Diagram showing main use cases:
  - Create Vessel
  - Update Vessel
  - Delete Vessel
  - Search Vessels by IMO Number, Name, Owner

**Purpose:** Provides stakeholders with a simple overview of system functionality.

---

### Level 2 - Container Level (System Decomposition)

Detailed view of system containers and their interactions.

#### Process View

- **`US2.2.2.puml`** - Detailed sequence diagram showing:
  - HTTP API calls (GET, POST, PUT, DELETE)
  - Database operations (SELECT, INSERT, UPDATE, DELETE)
  - Error handling flows (validation, not found, conflicts)
  - IMO Number uniqueness validation
  - VesselType reference validation
  - VesselPersonnel validation (Captain, Crew, SafetyCrew)

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

### Level 3 - Component Level (Architecture Views)

#### Logical View - `US2.2.2-VesselComponents.puml`

Component diagram showing the **Onion Architecture** layers:
- **Domain Layer (Core):** Vessel aggregate, VesselPersonnel value object
- **Application Layer:** VesselService orchestrating use cases
- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces
- **Infrastructure Layer:** EF Core, Database context, concrete repositories

**Purpose:** Illustrates the dependency inversion and separation of concerns.

#### Physical View - `US2.2.2-PhysicalView.puml`

Deployment diagram showing:
- Client workstation (Browser, HTTP Client, React SPA)
- Application server (Kestrel, ASP.NET Core Runtime)
- Database server (SQL Server at 192.168.1.66:1433)
- Communication protocols and ports

**Purpose:** Assists DevOps with deployment and infrastructure setup.

---

### Level 4 - Code Level (Implementation Details)

#### Code View - `VesselAggregate.puml`

Detailed class diagram showing:
- **Vessel Aggregate Root** with all methods and properties
- **Value Objects:** VesselId, VesselPersonnel
- **Related Aggregates:** VesselType (many-to-one), VesselVisit (one-to-many)
- **DTOs:** CreatingVesselDto, VesselDto
- **Relationships:** Inheritance, composition, associations

**Purpose:** Complete reference for developers implementing or maintaining the code.

#### Process View (Detailed Sequences)

1. **`US2.2.2-CreateVessel.puml`** - POST /api/vessels
   - IMO Number uniqueness validation
   - VesselType reference validation
   - VesselPersonnel creation and validation (Captain, Crew, SafetyCrew)
   - Aggregate creation with business rules
   - Transaction commit

2. **`US2.2.2-UpdateVessel.puml`** - PUT /api/vessels/{id}
   - Retrieve existing vessel
   - IMO Number change validation (uniqueness except current ID)
   - Individual Change methods for each property
   - Personnel revalidation
   - Transaction management

3. **`US2.2.2-GetSearchVessels.puml`** - GET /api/vessels
   - Get all vessels
   - Get vessel by ID
   - Search by IMO Number, Name, and/or Owner (case-insensitive, partial match)
   - Repository-level filtering

**Purpose:** Detailed implementation guidance for each API endpoint.

---

## Architecture Principles

### Onion Architecture (Clean Architecture)

- **Domain at the center:** Pure business logic, no dependencies
- **Application layer:** Use case orchestration
- **Infrastructure at the edges:** Database, external services
- **Dependency inversion:** All dependencies point inward

### Domain-Driven Design (DDD)

- **Aggregate Root:** Vessel controls consistency boundaries
- **Value Objects:** Immutable, self-validating (VesselId, VesselPersonnel)
- **Entities:** Identity-based (Vessel extends Entity<VesselId>)
- **Repository Pattern:** Abstracts data access
- **Unit of Work:** Manages transactions

### Business Rules (Acceptance Criteria)

1. **Vessel Attributes**
   - VesselName: required, not empty
   - IMONumber: required, 7 digits, unique across system
   - Owner: required, not empty
   - Captain: required, VesselPersonnel value object
   - Crew: required, list of VesselPersonnel (at least 1)
   - SafetyCrew: optional, list of VesselPersonnel
   - VesselTypeId: required, must reference existing VesselType

2. **VesselPersonnel (Value Object)**
   - Name: required, not empty
   - Email: required, valid email format
   - Phone: required, valid format
   - All personnel validated on creation and update

3. **Relationships**
   - Many-to-one with VesselType (vessel references vessel type)
   - One-to-many with VesselVisits (visit records reference vessel)

4. **Lifecycle Management**
   - Hard delete only (no soft delete)
   - Delete removes vessel permanently
   - Referenced by visit records

5. **Search and Filter**
   - By IMO Number (exact match)
   - By name (partial match, case-insensitive)
   - By owner (partial match, case-insensitive)
   - Multiple filters can be combined (AND logic)

---

## 📝 Diagram Summary by Level

| Level | Vista Lógica | Vista Processos | Vista Implementação | Vista Física | Use Cases |
|-------|-------------|----------------|-------------------|--------------|-----------|
| **1 - Contexto** | ✅ Componentes | ✅ SSD | ❌ | ❌ | ✅ 5 UC |
| **2 - Containers** | ✅ Componentes | ✅ Sequência | ✅ Pacotes | ❌ | - |
| **3 - Componentes** | ✅ Componentes | ✅ Sequência | ✅ Pacotes Classes | ✅ Deployment | - |
| **4 - Código** | ✅ Componentes | ✅ Sequência (3x) | ✅ Class Diagram | ✅ Deploy Details | - |

**Total de Diagramas:** 16 PlantUML files

---

## 🏗️ Architecture Principles

### Onion Architecture (Clean Architecture)

- **Domain Layer:** Core business logic, no external dependencies
- **Application Layer:** Use case orchestration, service layer
- **Infrastructure Layer:** Database, external services, frameworks
- **Presentation Layer:** Controllers, HTTP endpoints, DTOs

### Domain-Driven Design (DDD)

- **Aggregate Root:** Vessel entity with identity (VesselId - GUID)
- **Value Objects:** Immutable objects (VesselPersonnel)
- **Repository Pattern:** Abstraction for data access (IVesselRepository)
- **Unit of Work:** Transaction management across repositories

### Dependency Inversion Principle

- Domain layer defines interfaces (IVesselRepository, IAggregateRoot)
- Infrastructure layer implements interfaces
- Application layer depends on domain abstractions, not concrete implementations

---

## 📊 Business Rules

### Vessel Name
- **Required** field
- **Not empty** validation
- Used for vessel identification and search

### IMO Number
- **Unique** across the system
- **Required** field
- **7 digits** format (validated via regex pattern)
- International Maritime Organization standard identifier
- **Case-sensitive** validation

### Owner
- **Required** field
- **Not empty** validation
- Identifies vessel ownership

### Captain (VesselPersonnel)
- **Required** field
- Must be valid VesselPersonnel value object
- Name: required, not empty
- Email: required, valid email format
- Phone: required, valid phone format

### Crew (List<VesselPersonnel>)
- **Required** field
- Must have **at least 1 crew member**
- Each crew member validated as VesselPersonnel
- All members must have valid name, email, phone

### Safety Crew (List<VesselPersonnel>)
- **Optional** field
- Can be empty list
- If provided, each member validated as VesselPersonnel

### VesselType Reference
- **Required** field (VesselTypeId)
- Must reference an **existing VesselType**
- Foreign key constraint enforced
- Used for vessel classification and operational constraints

### Deletion Rules
- **Hard delete:** Removes vessel permanently
- **Cascade consideration:** Check for dependent VesselVisit records
- **Referential integrity:** Enforced at database level

---

## 🌐 API Endpoints

### Create Vessel
```http
POST /api/vessels
Content-Type: application/json
Authorization: Bearer {token}

{
  "vesselName": "MSC Oscar",
  "imoNumber": "9801882",
  "owner": "Mediterranean Shipping Company",
  "captain": {
    "name": "John Smith",
    "email": "john.smith@msc.com",
    "phone": "+351912345678"
  },
  "crew": [
    {
      "name": "Jane Doe",
      "email": "jane.doe@msc.com",
      "phone": "+351912345679"
    }
  ],
  "safetyCrew": [
    {
      "name": "Safety Officer Name",
      "email": "safety@msc.com",
      "phone": "+351912345680"
    }
  ],
  "vesselTypeId": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
}
```

### Update Vessel
```http
PUT /api/vessels/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "vesselName": "MSC Oscar (Updated)",
  "imoNumber": "9801882",
  "owner": "Mediterranean Shipping Company",
  "captain": {
    "name": "John Smith Jr.",
    "email": "john.smith@msc.com",
    "phone": "+351912345678"
  },
  "crew": [
    {
      "name": "Jane Doe",
      "email": "jane.doe@msc.com",
      "phone": "+351912345679"
    }
  ],
  "safetyCrew": [],
  "vesselTypeId": "3fa85f64-5717-4562-b3fc-2c963f66afa6"
}
```

### Delete Vessel
```http
DELETE /api/vessels/{id}
Authorization: Bearer {token}
```

### Get All Vessels
```http
GET /api/vessels
Authorization: Bearer {token}
```

### Get Vessel by ID
```http
GET /api/vessels/{id}
Authorization: Bearer {token}
```

### Search Vessels
```http
GET /api/vessels?imoNumber=9801882
GET /api/vessels?name=MSC
GET /api/vessels?owner=Mediterranean
GET /api/vessels?name=Oscar&owner=MSC
Authorization: Bearer {token}
```

---

## 🛠️ Technology Stack

- **Framework:** ASP.NET Core 5.0+
- **ORM:** Entity Framework Core
- **Database:** SQL Server (192.168.1.66:1433)
- **Architecture:** Onion Architecture + DDD
- **API Style:** RESTful
- **Frontend Framework:** React (SPA in /spa directory)
- **Authentication:** JWT Bearer Tokens with Auth0
- **Authorization:** Role-based (PortAuthorityOfficer, ShippingAgentRepresentative, Administrator)
- **Documentation:** PlantUML (C4 + 4+1 Views)

---

## 📂 File Structure

```
US2.2.2_VesselManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.2.puml (SSD)
│   └── UseCases/
│       └── US2.2.2-UseCases.puml
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.2.puml (Sequence)
│   └── ImplementationView/
│       └── US2.2.2-Packages.puml
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.2-VesselComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.2-VesselSequence.puml
│   ├── ImplementationView/
│   │   └── US2.2.2-ImplementationView.puml
│   └── PhysicalView/
│       └── US2.2.2-PhysicalView.puml
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.2-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.2-CreateVessel.puml
│   │   ├── US2.2.2-UpdateVessel.puml
│   │   └── US2.2.2-GetSearchVessels.puml
│   ├── ImplementationView/
│   │   └── US2.2.2-ClassStructure.puml
│   ├── CodeView/
│   │   └── VesselAggregate.puml
│   └── PhysicalView/
│       └── US2.2.2-PhysicalView.puml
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

## 🔄 Key Differences from US 2.2.1 (Vessel Type Management)

| Aspect | US 2.2.1 (Vessel Types) | US 2.2.2 (Vessels) |
|--------|------------------------|------------------------|
| **Aggregate Identity** | VesselTypeId (GUID) | VesselId (GUID) |
| **Unique Constraint** | Name (string) | IMO Number (7 digits) |
| **Value Objects** | 2 VOs (VesselTypeId, OperationalConstraints) | 2 VOs (VesselId, VesselPersonnel) |
| **Complexity** | Medium (constraint validations) | High (personnel, references) |
| **Relationships** | One-to-many with Vessels | Many-to-one with VesselType, One-to-many with VesselVisits |
| **Personnel** | No personnel | Captain (required), Crew (required list), SafetyCrew (optional list) |
| **Search Filters** | name, description | imoNumber, name, owner |
| **Deletion** | Hard delete | Hard delete |

---

## 🌐 Frontend Integration (Sprint 2)

### React SPA Features
- **Vessel List View:** Display all vessels with search/filter
- **Vessel Details View:** Show complete vessel information including personnel
- **Create Vessel Form:** Multi-step form with personnel management
- **Update Vessel Form:** Edit all vessel properties including crew
- **Delete Confirmation:** Modal with warning about permanent deletion
- **VesselType Selector:** Dropdown with available vessel types
- **Personnel Management:** Dynamic forms for Captain, Crew, and SafetyCrew

### API Integration
- **Axios HTTP Client:** RESTful API calls
- **JWT Authentication:** Bearer token in request headers
- **Error Handling:** User-friendly error messages
- **Loading States:** Spinners and progress indicators
- **Validation:** Client-side + server-side validation

### Frontend Routes
```
/vessels              - List all vessels
/vessels/create       - Create new vessel
/vessels/:id          - View vessel details
/vessels/:id/edit     - Edit vessel
```

---

## Related Documentation

- **Domain Model:** See `Docs/domain_model/`
- **Glossary:** See `Docs/glossary.md`
- **Related US:** 
  - US 2.2.1 - Vessel Type Management (referenced by vessels)
  - US 2.2.7 - Vessel Visit Review (references vessels)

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
- Update API documentation when endpoints change
- Maintain frontend-backend contract alignment

---

**Last Updated:** November 23, 2025  
**Author:** Architecture Team  
**Version:** 2.0 (Sprint 2 - Excel-compliant structure with Physical Views and Frontend)
