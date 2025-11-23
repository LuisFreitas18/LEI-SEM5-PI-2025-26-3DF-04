# US 2.2.5 - Shipping Agent Organization Management Documentation

## 📋 User Story

**As a Port Authority Officer, I want to create and manage shipping agent organizations with their representatives, so that authorized agents can operate within the port digital system and manage vessel visits.**

## 🎯 Overview

This documentation follows the **C4 Model** for architecture visualization and the **4+1 Architectural View Model** to provide comprehensive documentation across multiple abstraction levels.

---

## 📁 Documentation Structure

### Level 1 - Context Level (System Context)

High-level system interactions showing the Port Authority Officer interacting with the Port Management System.

#### Process View

- **`US2.2.5.puml`** - System Sequence Diagram showing main use cases:
  - Create Shipping Agent Organization
  - Update Organization
  - Delete Organization
  - Add Representative to Organization
  - Search Organizations

**Purpose:** Provides stakeholders with a simple overview of system functionality.

---

### Level 2 - Container Level (System Decomposition)

Detailed view of system containers and their interactions.

#### Process View

- **`US2.2.5.puml`** - Detailed sequence diagram showing:
  - HTTP API calls (GET, POST, PUT, DELETE)
  - Database operations (SELECT, INSERT, UPDATE, DELETE)
  - Error handling flows (validation, not found, conflicts)
  - TaxNumber uniqueness validation
  - Representative email/phone uniqueness validation
  - At least one representative requirement

**Purpose:** Shows how the system components communicate and handle different scenarios.

---

### Level 3 - Component Level (Architecture Views)

#### Logical View - `US2.2.5-ShippingAgentOrganizationComponents.puml`

Component diagram showing the **Onion Architecture** layers:
- **Domain Layer (Core):** ShippingAgentOrganization aggregate, ShippingAgentRepresentative entity, Value Objects (OrganizationId, RepresentativeId, RepresentativeName, CredentialReference)
- **Application Layer:** ShippingAgentOrganizationService orchestrating use cases
- **Interface Adapters Layer:** Controllers, DTOs, Repository interfaces
- **Infrastructure Layer:** EF Core, Database context, concrete repositories

**Purpose:** Illustrates the dependency inversion and separation of concerns.

#### Physical View - `US2.2.5-PhysicalView.puml`

Deployment diagram showing:
- Client workstation (Browser, HTTP Client)
- Application server (Kestrel, ASP.NET Core Runtime)
- Database server (SQL Server at 192.168.1.66:1433)
- Communication protocols and ports

**Purpose:** Assists DevOps with deployment and infrastructure setup.

---

### Level 4 - Code Level (Implementation Details)

#### Code View - `ShippingAgentOrganizationAggregate.puml`

Detailed class diagram showing:
- **ShippingAgentOrganization Aggregate Root** with all methods and properties
- **ShippingAgentRepresentative Entity** (owned by organization)
- **Value Objects:** OrganizationId, RepresentativeId, RepresentativeName, CredentialReference
- **DTOs:** CreatingShippingAgentOrganizationDto, ShippingAgentOrganizationDto, CreatingShippingAgentRepresentativeDto, ShippingAgentRepresentativeDto
- **Relationships:** One-to-many with Representatives, Representatives participate in VesselVisits

**Purpose:** Complete reference for developers implementing or maintaining the code.

#### Process View (Detailed Sequences)

1. **`US2.2.5-CreateOrganization.puml`** - POST /api/shippingagentorganizations
   - TaxNumber uniqueness validation
   - At least one representative validation
   - Representative email uniqueness validation (across system)
   - Representative phone uniqueness validation (across system)
   - Representative creation with CredentialReference
   - Organization creation with representatives list
   - Representative assignment to organization (one-org rule)
   - Transaction commit

2. **`US2.2.5-UpdateOrganization.puml`** - PUT /api/shippingagentorganizations/{id}
   - Retrieve existing organization
   - Individual Change methods for properties
   - Update legal name, alternative name, address
   - Representatives managed separately (add/remove operations)
   - Transaction management

3. **`US2.2.5-GetSearchOrganizations.puml`** - GET /api/shippingagentorganizations
   - Get all organizations with representatives (eager loading)
   - Get organization by ID with representatives
   - Search by legalName, alternativeName, taxNumber (case-insensitive, partial match)
   - Repository-level filtering (efficient queries)

**Purpose:** Detailed implementation guidance for each API endpoint.

---

## Architecture Principles

### Onion Architecture (Clean Architecture)

- **Domain at the center:** Pure business logic, no dependencies
- **Application layer:** Use case orchestration
- **Infrastructure at the edges:** Database, external services
- **Dependency inversion:** All dependencies point inward

### Domain-Driven Design (DDD)

- **Aggregate Root:** ShippingAgentOrganization controls consistency boundaries
- **Entity:** ShippingAgentRepresentative (has identity, belongs to organization)
- **Value Objects:** Immutable, self-validating (RepresentativeName, CredentialReference, OrganizationId, RepresentativeId)
- **Repository Pattern:** Abstracts data access
- **Unit of Work:** Manages transactions

### Business Rules (Acceptance Criteria)

1. **Organization Attributes**
   - LegalName: required, not empty, max 200 chars
   - AlternativeName: required, not empty, max 200 chars
   - Address: required, not empty, max 300 chars
   - TaxNumber: required, unique across system, max 50 chars

2. **Representatives**
   - At least one representative required at organization creation
   - Each representative has:
     * Name: required (RepresentativeName value object)
     * CitizenId: required (part of CredentialReference)
     * Nationality: required (part of CredentialReference)
     * Email: required, unique across all representatives, valid format
     * PhoneNumber: required, unique across all representatives
   - Representative belongs to exactly one organization
   - Representative can be active or inactive

3. **Representative Uniqueness**
   - Email must be unique across all representatives in the system
   - PhoneNumber must be unique across all representatives in the system
   - Enforced at service layer before creation

4. **Organization-Representative Relationship**
   - One-to-many: Organization has many Representatives
   - Cascade delete: Deleting organization removes all its representatives
   - Representatives cannot be orphaned (must belong to one organization)
   - Representatives cannot belong to multiple organizations

5. **Lifecycle Management**
   - Hard delete for organizations (removes organization and all representatives)
   - Representatives have Active/Inactive status
   - Can add representatives to existing organization
   - Can remove representatives from organization

6. **Search and Filter**
   - By legalName (partial match, case-insensitive)
   - By alternativeName (partial match, case-insensitive)
   - By taxNumber (partial match, case-insensitive)
   - Multiple filters can be combined (AND logic)
   - Repository-level filtering (efficient)

---

## API Endpoints

```
GET    /api/shippingagentorganizations              - Get all organizations or search
GET    /api/shippingagentorganizations/{id}         - Get organization by ID with representatives
POST   /api/shippingagentorganizations              - Create new organization with representatives
PUT    /api/shippingagentorganizations/{id}         - Update existing organization
DELETE /api/shippingagentorganizations/{id}         - Delete organization (hard delete, cascades)
POST   /api/shippingagentorganizations/{id}/representatives - Add representative to organization
```

### Example: Create Organization

```http
POST /api/shippingagentorganizations
Content-Type: application/json

{
  "legalName": "ABC Shipping Co., Ltd.",
  "alternativeName": "ABC Shipping",
  "address": "123 Harbor Street, Porto, Portugal",
  "taxNumber": "PT123456789",
  "representatives": [
    {
      "name": "John Smith",
      "citizenId": "12345678",
      "nationality": "Portuguese",
      "email": "john.smith@abcshipping.com",
      "phoneNumber": "+351912345678"
    }
  ]
}
```

### Example: Search Organizations

```http
GET /api/shippingagentorganizations?legalName=ABC&taxNumber=PT123
```

---

## Related Documentation

- **Domain Model:** See `Docs/domain_model/`
- **Glossary:** See `Docs/glossary.md`
- **Related US:** 
  - US 2.2.6 - Shipping Agent Representative Management (manages individual representatives)
  - US 2.2.7 - Vessel Visit Review (representatives request vessel visits)

---

## Technology Stack

- **Backend:** ASP.NET Core (.NET Core)
- **ORM:** Entity Framework Core
- **Database:** SQL Server (192.168.1.66:1433)
- **Architecture:** Onion Architecture + DDD
- **API Style:** RESTful
- **Frontend:** React SPA (Sprint 2)
- **Authentication:** Auth0 with JWT Bearer tokens
- **Documentation:** PlantUML diagrams

---

## 📂 File Structure

```
US2.2.5_ShippingAgentOrganizationManagement/
├── Level1/
│   ├── LogicalView/
│   │   └── US2.2.5-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.5.puml (SSD)
│   ├── UseCases/
│   │   └── US2.2.5-UseCases.puml
│   └── README.md
│
├── Level2/
│   ├── LogicalView/
│   │   └── US2.2.5-Components.puml
│   ├── ProcessView/
│   │   └── US2.2.5.puml (Sequence)
│   ├── ImplementationView/
│   │   └── US2.2.5-Packages.puml
│   └── README.md
│
├── Level3/
│   ├── LogicalView/
│   │   └── US2.2.5-ShippingAgentOrganizationComponents.puml
│   ├── ProcessView/
│   │   └── US2.2.5-ShippingAgentOrganizationSequence.puml
│   ├── ImplementationView/
│   │   └── US2.2.5-ImplementationView.puml
│   ├── PhysicalView/
│   │   └── US2.2.5-PhysicalView.puml
│   └── README.md
│
├── Level4/
│   ├── LogicalView/
│   │   └── US2.2.5-Components.puml
│   ├── ProcessView/
│   │   ├── US2.2.5-CreateOrganization.puml
│   │   ├── US2.2.5-UpdateOrganization.puml
│   │   └── US2.2.5-GetSearchOrganizations.puml
│   ├── ImplementationView/
│   │   └── US2.2.5-ClassStructure.puml
│   ├── CodeView/
│   │   └── ShippingAgentOrganizationAggregate.puml
│   ├── PhysicalView/
│   │   └── US2.2.5-PhysicalView.puml
│   └── README.md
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
- ✅ **Sprint 2 Features** (React SPA, Auth0)

---

## 🔄 Key Characteristics

| Aspect | ShippingAgentOrganizations |
|--------|---------------------------|
| **Aggregate Identity** | ShippingAgentOrganizationId (GUID) |
| **Value Objects** | 4 VOs (OrganizationId, RepresentativeId, RepresentativeName, CredentialReference) |
| **Entity Within Aggregate** | ShippingAgentRepresentative (owned entity) |
| **Uniqueness Constraints** | TaxNumber (organization), Email (representative), PhoneNumber (representative) |
| **Business Rule** | At least one representative required |
| **Deletion** | Hard delete with cascade to representatives |
| **Relationships** | One-to-many with Representatives; Representatives participate in VesselVisits |
| **Search Filters** | legalName, alternativeName, taxNumber (all partial, case-insensitive) |

---

**Last Updated:** November 23, 2025  
**Version:** 1.0  
**Author:** Architecture Team
