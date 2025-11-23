# US 2.2.6 - Shipping Agent Representative Management

## User Story
**As a Port Authority Officer, I want to register and manage shipping agent representatives (create, update, deactivate/reactivate), so that authorized individuals can interact with the system on behalf of their shipping agent organization.**

## Overview
This documentation follows the C4 Model and the 4+1 Architectural View Model, mirroring the structure used in US 2.2.1. All views are provided as PlantUML diagrams grouped by abstraction level.

---

## Documentation Structure

### Level 1 - Context Level (System Context)
- `Level1/UseCases/US2.2.6-UseCases.puml` - Use cases: Register Representative, Update Representative, Deactivate Representative, Reactivate Representative, View Representative, List Representatives.
- `Level1/ProcessView/US2.2.6.puml` - System sequence diagram showing the Port Authority Officer interacting with the Port Management System to manage representatives.
- `Level1/LogicalView/US2.2.6-Components.puml` - High-level components involved in the user story (Port Management System, Shipping Agent Organization, Representative, Database).

Purpose: Give stakeholders a quick, business-oriented view of capabilities and actors.

---

### Level 2 - Container Level (System Decomposition)
- `Level2/LogicalView/US2.2.6-Containers.puml` - Container diagram showing SPA/client, ASP.NET Core API, services, and SQL Server.
- `Level2/ProcessView/US2.2.6.puml` - Sequence of HTTP calls flowing through controller -> services -> repositories -> database, including validation and error handling.
- `Level2/ImplementationView/US2.2.6-Packages.puml` - Package breakdown for controllers, services, repositories, DTOs, and infrastructure adapters.

Purpose: Explain how containers collaborate to fulfill the user story and where responsibilities live.

---

### Level 3 - Component Level (Architecture Views)
- `Level3/LogicalView/US2.2.6-Components.puml` - Onion Architecture components: Controller, Service, Repository port/adapter, Aggregate, Value Objects.
- `Level3/ProcessView/US2.2.6-Sequence.puml` - End-to-end flow for register, update, deactivate, and reactivate scenarios.
- `Level3/ImplementationView/US2.2.6-ImplementationView.puml` - Mapping between logical components and concrete code files.
- `Level3/PhysicalView/US2.2.6-PhysicalView.puml` - Deployment view (client, application server, database) plus the main API endpoints and schema touchpoints.

Purpose: Show dependency directions and how the onion layers are realized in this user story.

---

### Level 4 - Code Level (Implementation Details)
- `Level4/LogicalView/US2.2.6-Components.puml` - Detailed component/port diagram highlighting aggregate, service, repository, controller, and value objects.
- Process Views:  
  - `Level4/ProcessView/US2.2.6-CreateRepresentative.puml` - POST flow with organization validation and email/phone uniqueness checks.  
  - `Level4/ProcessView/US2.2.6-DeactivateRepresentative.puml` - Soft delete via Active flag.  
  - `Level4/ProcessView/US2.2.6-ReactivateRepresentative.puml` - Reactivation of an inactive representative.
- `Level4/ImplementationView/US2.2.6-ClassStructure.puml` - Class diagram with controllers, services, repositories, aggregate root, value objects, DTOs, and Unit of Work.
- `Level4/PhysicalView/US2.2.6-PhysicalView.puml` - Deployment details and database schema (ShippingAgentRepresentatives and ShippingAgentOrganizations tables, constraints).

Purpose: Reference for developers implementing or maintaining the code paths for this user story.

---

## Architecture Principles
- Onion Architecture / Clean Architecture: Domain at the center, application services orchestrate use cases, infrastructure at the edges, dependencies point inward.
- Domain-Driven Design: Aggregate Root `ShippingAgentRepresentative`, value objects (`ShippingAgentRepresentativeId`, `RepresentativeName`, `CredentialReference`), repository interfaces, Unit of Work for transactional consistency.
- 4+1 Views with C4: Logical, Process, Implementation, Physical, plus scenarios captured in the sequence diagrams.

---

## Business Rules (Acceptance Criteria)
1. Representative attributes: Name, CitizenId, Nationality, Email, and PhoneNumber are mandatory; validated by `RepresentativeName` and `CredentialReference`.
2. One-organization rule: Every representative belongs to exactly one `ShippingAgentOrganization`; assignment is enforced via `AssignToOrganization` and the POST flow requires `organizationId`.
3. Uniqueness: Email and phone number must be unique across representatives (validated before creation/assignment).
4. Lifecycle: Active flag controls availability; endpoints support deactivate/reactivate (soft delete) without removing data.
5. Vessel visits linkage: Representatives can be referenced by vessel visit notifications; Active status should be respected by consumers when authorizing actions.

---

## API Endpoints
```
GET    /api/ShippingAgentRepresentatives                     - List representatives
GET    /api/ShippingAgentRepresentatives/{id}                - Get representative by ID
POST   /api/ShippingAgentRepresentatives?organizationId={id} - Register and attach to an organization
PUT    /api/ShippingAgentRepresentatives/{id}                - Update name and credentials
PATCH  /api/ShippingAgentRepresentatives/{id}/deactivate     - Deactivate (soft delete)
PATCH  /api/ShippingAgentRepresentatives/{id}/reactivate     - Reactivate
```

---

## Technology Stack
- Backend: ASP.NET Core (.NET 5+)
- ORM: Entity Framework Core
- Database: SQL Server (192.168.1.66:1433)
- Architecture: Onion Architecture + DDD
- API Style: RESTful
- Documentation: PlantUML diagrams

---

## Viewing Diagrams
All diagrams are in PlantUML format (`.puml`):
1. VS Code with the PlantUML extension
2. IntelliJ IDEA with built-in PlantUML support
3. Online at http://www.plantuml.com/plantuml/
4. Command line: PlantUML to render PNG/SVG

---

## Maintenance Notes
- Keep diagrams synchronized with code changes (controllers, services, repositories, DbContext, schema).
- Follow the same structure used in US 2.2.1 when adding or updating views.
- Validate email/phone uniqueness at service level whenever new flows are added.

Last Updated: November 23, 2025  
Version: 1.0 (aligned with US 2.2.1 documentation structure)
